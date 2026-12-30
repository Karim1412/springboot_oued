"""Test de démonstration sur une installation locale, sans dépendance Python. Crée des données d'exercice."""
import json
import time
import uuid
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:8080/'
AUTH = 'auth-service/auth/'
INC = 'incident-service/incidents'
SOS = 'rescue-service/sos'
TEAMS = 'rescue-service/teams'
NOTICES = 'notification-service/notifications'
REPORTS = 'incident-service/reports'
SIM = 'monitoring-service/simulate/'
STATION = 'station-service/stations'
PRED = 'prediction-service/forecasts'
SITE = 'MEL'


def api(path, token='', method='GET', data=None, status=200):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    rq = Request(BASE + path, None if data is None else json.dumps(data).encode(), headers, method=method)
    try:
        with urlopen(rq, timeout=10) as response:
            code, body = response.status, response.read()
    except HTTPError as error:
        code, body = error.code, error.read()
    if code != status:
        raise AssertionError(f'{method} {path} expected {status}, received {code} {body[:120]!r}')
    if code >= 400:
        return
    return json.loads(body) if body else None


def wait(read, predicate, limit=25):
    for _ in range(limit * 4):
        result = read()
        if predicate(result):
            return result
        time.sleep(.25)
    raise AssertionError('Délai dépassé pour ' + str(predicate))


def session(user):
    accounts = dict(line.split('=', 1) for line in (ROOT/'data/COMPTES.txt').read_text().splitlines())
    email = user + '@oued.tn'
    return api(AUTH+'login', '', 'POST', dict(email=email, password=accounts[email]))['token']


def run():
    admin, officer, passenger = map(session, ('admin', 'protection', 'voyageur'))
    api(STATION, status=401)
    api(AUTH + 'users', passenger, status=403)
    api('station-service/internal/stations/HAM', admin, status=403)
    api(SIM + 'HAM/FLOOD', passenger, 'POST', status=403)
    name = 'test-' + uuid.uuid4().hex[:10] + '@example.org'
    data = dict(name='Exercice', email=name, password=uuid.uuid4().hex)
    new = api(AUTH+'register', '', 'POST', data, 201)
    assert new['user']['role'] == 'TRAVELER'
    traveler = new['token']
    print('OK  Inscription, JWT et accès interdits')
    assert len(api('ops/state', admin)['routes']) >= 7
    sites = api(STATION, admin)
    assert len(sites) >= 5
    api(SOS, traveler, 'POST', dict(code='XX', people=1, note=''), 404)
    print('OK  Découverte, routes dynamiques et refus Feign')

    def crossing():
        return next((s for s in api(INC, officer) if s['code']==SITE), None)

    def simulate(action, level):
        sample = api(SIM+SITE+'/'+action, admin, 'POST')
        result = wait(crossing, lambda s: s and s['sample']==sample['id'] and s['risk']==level)
        assert any(p['sample']==sample['id'] for p in api(PRED, officer))
        return result

    def decision(s, closed, status=200):
        return api(INC+'/'+SITE, officer, 'PUT', dict(version=s['version'], closed=closed, reason='Exercice pédagogique'),status)

    critical = simulate('FLOOD', 'CRITICAL')
    closed = critical if critical['closed'] else decision(critical, True)
    decision(closed, False, 409)
    print('OK  Mesure, analyse, alerte, fermeture et protection contre la réouverture')
    report = api(REPORTS, traveler, 'POST',dict(code=SITE,kind='WATER',note='Route submergée dans la simulation'))
    assert sum(r['id']==report['id'] for r in api(REPORTS, officer)) == 1
    assert all(r['id']!=report['id'] for r in api(REPORTS, passenger))
    api(REPORTS+'/'+str(report['id']), officer, 'PUT',dict(accepted=True))
    assert api(REPORTS, traveler)[0]['state']=='VERIFIED'
    call = dict(code=SITE,people=3,note='Exercice uniquement',lat=35.82,lon=10.57)
    case = api(SOS, traveler, 'POST',call)
    api(SOS, traveler,'POST',call,409)
    assert sum(s['id']==case['id'] for s in api(SOS, officer)) == 1
    key = SOS+'/'+str(case['id'])
    api(key, passenger,'PUT',dict(state='CANCELLED'),403)
    for identity in [passenger, admin]:
        assert all(x['id']!=case['id'] for x in api(SOS,identity))
    free = next(t for t in api(TEAMS,officer) if not t['busy'])
    api(key,officer,'PUT',dict(state='RESOLVED'),409)
    for state in ('EN_ROUTE','ON_SITE','RESOLVED'):
        result = api(key,officer,'PUT',dict(state=state,team=free['id']))
        assert result['state']==state
        team = next(t for t in api(TEAMS,officer) if t['id']==free['id'])
        assert team['busy']==(state!='RESOLVED')
    print('OK  Signalement, confidentialité du SOS, transitions et libération de l’équipe')
    notices = wait(lambda:api(NOTICES,traveler), lambda rows:any(r['kind']=='RESOLVED' for r in rows))
    api(NOTICES+'/read',traveler,'PUT',[x['id'] for x in notices])
    assert any(x['seen'] and x['kind']=='RESOLVED' for x in api(NOTICES,traveler))
    quiet = simulate('CLEAR','NORMAL')
    assert quiet['closed'] and not decision(quiet,False)['closed']
    print('OK  Notifications enregistrées, lecture et réouverture manuelle')


if __name__ == '__main__':
    run()
