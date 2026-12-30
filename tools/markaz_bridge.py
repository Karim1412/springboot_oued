"""Lecture facultative du serveur Markaz v3 local. Aucun accès aux capteurs depuis le navigateur."""
import argparse
from getpass import getpass
import json
import math
import time
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError

GATEWAY = 'http://127.0.0.1:8080/'
STATUS = 'http://127.0.0.1:8765/api/status'


def reading(status, code):
    data = status.get('data') or {}
    link = data.get('link') or {}
    config = status.get('config') or {}
    if not (status.get('live') is True and data.get('schema_version') == 3
            and data.get('station_id') == 'markaz' and link.get('fresh') is True
            and link.get('transport') == 'LoRa' and config.get('test_mode') is False
            and data.get('test_fixture') is False):
        raise ValueError('Hors ligne, format inconnu ou séquence de test')
    # Markaz a déjà converti la distance en hauteur selon son repère d'installation.
    # Ni la plaque de pluie ni le microphone ne donnent directement des mm/h.
    depth = (data.get('water') or {}).get('level_cm')
    if type(depth) not in (int, float) or not math.isfinite(depth) or not 0 <= depth <= 1200:
        raise ValueError('Hauteur indisponible ou hors plage')
    return (data['boot_id'], data['report_seq']), dict(
        code=code, source='MARKAZ', level=depth, rain=None)


def exchange(url, body=None, token=None):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    req = Request(url, data=json.dumps(body).encode() if body else None, headers=headers)
    with urlopen(req, timeout=6) as response:
        return json.load(response)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('code', help='Code de station dédié aux relevés Markaz')
    cli.add_argument('--once', action='store_true', help='Lire une seule fois')
    args = cli.parse_args()
    credentials = dict(email='admin@oued.tn', password=getpass('Mot de passe administrateur local : '))
    token = exchange(GATEWAY+'auth-service/auth/login', credentials)['token']
    del credentials
    last = None
    while True:
        try:
            key, sample = reading(exchange(STATUS), args.code.upper())
            if key != last:
                result = exchange(GATEWAY+'monitoring-service/samples', sample, token)
                print('Mesure', result['id'], result['code'], result['level'], 'cm')
                last = key
        except HTTPError as error:
            raise SystemExit('Réponse HTTP '+str(error.code)+'. Vérifiez les identifiants et la station.')
        except (KeyError, URLError, ValueError, TimeoutError) as error:
            if args.once:
                raise SystemExit(str(error))
            print('Mesure ignorée', error)
        if args.once:
            break
        time.sleep(15)


if __name__ == '__main__':
    main()
