# Contrats de la passerelle

Les chemins sont relatifs à `http://127.0.0.1:8080`. Les requêtes et les réponses utilisent JSON. À l’exception de l’inscription et de la connexion, les opérations ci-dessous exigent `Authorization: Bearer <jeton>`. Le rôle du titulaire détermine les données visibles. Les paramètres entre accolades sont à remplacer. Les tests du dossier `tests` constituent des exemples exécutables.

## Identités, référentiel et mesures

| Méthode et chemin | Corps ou résultat | Autorisation |
|---|---|---|
| POST `/auth-service/auth/register` | `name, email, password`, réponse 201 avec `token` et `user` | Public, voyageur uniquement |
| POST `/auth-service/auth/login` | `email, password`, réponse 200 avec `token` et `user` | Public |
| GET `/auth-service/auth/me` | Nom, courriel et rôle du jeton | Tous |
| GET `/auth-service/auth/users` | Comptes sans mot de passe ni empreinte | Administration |
| PUT `/auth-service/auth/users/{id}` | `role` parmi TRAVELER et PROTECTION, comptes réservés immuables | Administration |
| GET `/station-service/stations` | Stations avec seuils en cm et version | Tous |
| POST `/station-service/stations` | `code, name, town, lat, lon`, code de 3 à 6 majuscules | Administration |
| PUT `/station-service/stations/{code}/limits` | `watchCm, alertCm, criticalCm, version` strictement croissants pour les trois seuils | Administration |
| GET `/monitoring-service/samples?code=HAM` | 36 derniers relevés par station, filtre facultatif | Tous |
| POST `/monitoring-service/samples` | `code, level, rain, source`, source DRILL ou MARKAZ | Administration |
| POST `/monitoring-service/simulate/{code}/{scenario}` | Aucun corps. FLOOD, PROGRESSIVE, ALERT, WATCH ou CLEAR | Administration |
| GET `/monitoring-service/exercises` | Séquences progressives en cours | Administration |
| DELETE `/monitoring-service/exercises/{code}` | Arrête les prochains pas de simulation | Administration |
| GET `/prediction-service/forecasts` | Dernier classement et moyenne simulée si disponible | Tous |
| GET `/ops/state` | Routes, services et 60 derniers appels sans corps ni jeton | Administration |

Les coordonnées des stations sont limitées au périmètre schématique, 35,755 à 35,915 et 10,45 à 10,64. Une hauteur se situe entre 0 et 1 200 cm. La pluie simulée est comprise entre 0 et 500 mm/h. Pour MARKAZ, `rain` reste nul.

## Signalements, décisions et interventions

| Méthode et chemin | Corps ou résultat | Autorisation |
|---|---|---|
| GET `/incident-service/incidents` | Un état courant par station ayant reçu une analyse | Tous |
| PUT `/incident-service/incidents/{code}` | `closed, reason, version`, motif public obligatoire | Protection |
| GET `/incident-service/reports` | Signalements personnels ou file de supervision | Auteur ou Protection |
| POST `/incident-service/reports` | `code, kind, note`, type WATER, DAMAGE, BLOCKED ou OTHER | Voyageur |
| PUT `/incident-service/reports/{id}` | `accepted` booléen, une seule décision | Protection |
| POST `/rescue-service/sos` | `code, people, note` et éventuellement `lat, lon` ensemble | Voyageur |
| GET `/rescue-service/sos` | Demandes personnelles ou vue opérationnelle de toutes les demandes actives | Auteur ou Protection |
| PUT `/rescue-service/sos/{id}` | `state` et `team` numérique lors de l’affectation | Protection, annulation par le propriétaire |
| GET `/rescue-service/teams` | Base et disponibilité | Protection |
| GET `/notification-service/notifications` | 100 dernières notifications visibles avec état `seen` | Tous |
| PUT `/notification-service/notifications/read` | Tableau JSON des UUID à marquer comme lus | Destinataire |

Exemple de signal de détresse et d’affectation. Dans l’exercice, aucune coordonnée n’est requise.

```json
{"code":"HAM","people":3,"note":"Véhicule immobilisé près du pont."}
```

```json
{"state":"EN_ROUTE","team":1}
```

La demande débute à REQUESTED. Son auteur peut l’annuler à ce stade (CANCELLED). La Protection civile suit l’ordre EN_ROUTE, ON_SITE puis RESOLVED. Une réservation concurrente retourne 409. Les requêtes invalides produisent généralement 400, les identifiants absents ou non valides 401, les actions interdites 403 et une station inconnue 404.

## Échanges internes

`StationClient` résout `station-service` via Eureka puis envoie un JWT technique valable une minute. Les chemins `/internal/stations` et `/internal/stations/{code}` ne passent pas par les routes publiques. La logique des seuils est appliquée aux mesures à venir. Une séquence progressive conserve les paramètres du début de l’exercice.

| Clé publiée sur oued.events | File durable | Producteur | Consommateur |
|---|---|---|---|
| `sample.recorded.v1` | oued.predict | Monitoring | Prediction |
| `risk.assessed.v1` | oued.incidents | Prediction | Incident |
| `notice.created.v1` | oued.inbox | Incident ou Rescue | Notification |

La remise est au moins une fois. Les transactions enregistrent les publications dans l’outbox locale. Un message rejeté après les essais du consommateur rejoint `oued.failed` via `oued.dead`. La déduplication s’appuie sur le numéro de mesure ou sur l’UUID AMQP. L’interface interroge les API toutes les trois secondes lorsque l’onglet est visible. Un affichage temporaire « En attente » peut donc précéder la stabilisation d’une mesure.
