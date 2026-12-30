"""Exercice local. Deux opérateurs sollicitent la même unité au même instant."""
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
import uuid
from scenario import api, session, AUTH, TEAMS, SOS

def main():
    officer = session('protection')
    unit = next(t for t in api(TEAMS, officer) if not t['busy'])
    records = []
    for code in ('MAS', 'KBI'):
        account = dict(email=uuid.uuid4().hex+'@example.org', name='Essai collectif',
                       password=uuid.uuid4().hex)
        token = api(AUTH+'register', '', 'POST', account, 201)['token']
        opened = api(SOS, token, 'POST', dict(code=code, people=2, note='Exercice de concurrence'))
        records.append((token, SOS+'/'+str(opened['id'])))
    gate = Barrier(2)

    def compete(record):
        gate.wait(timeout=6)
        try:
            api(record[1], officer, 'PUT', dict(team=unit['id'], state='EN_ROUTE'))
            return 200
        except AssertionError as error:
            if 'received 409 ' in str(error):
                return 409
            raise

    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(compete, records))
    assert sorted(results) == [200, 409], results
    for status, (token, path) in zip(results, records):
        if status == 409:
            api(path, token, 'PUT', dict(state='CANCELLED'))
        else:
            for phase in ('ON_SITE', 'RESOLVED'):
                api(path, officer, 'PUT', dict(state=phase))
    assert not next(t for t in api(TEAMS, officer) if t['id']==unit['id'])['busy']
    print('OK  Une seule affectation, un conflit 409, unité libérée')


if __name__ == '__main__':
    main()
