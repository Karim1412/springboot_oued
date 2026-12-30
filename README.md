# Oued Sentinel

Oued Sentinel permet de suivre une crue et de coordonner les secours autour de cinq stations du gouvernorat de Sousse. Un voyageur peut signaler une route inondée ou demander de l’aide. La Protection civile vérifie les signalements, décide des fermetures et affecte les équipes.

**Pourquoi la carte affiche-t-elle parfois « Normal » et « Passage fermé » en même temps ?** Le niveau d’eau est revenu sous le seuil de vigilance, mais un agent doit encore vérifier la chaussée et autoriser la réouverture.

> **Simulation locale.** Les stations sont fictives. Aucun SOS ne parvient aux secours réels. N’utilisez pas la carte pour décider si une route est praticable.

## Démarrage dans IntelliJ IDEA

Installez un **JDK 21** et démarrez **Docker Desktop** avec les conteneurs Linux et **Docker Compose v2**. Au premier lancement, prévoyez une connexion Internet pour Maven, les dépendances Java et RabbitMQ. Le projet inclut le wrapper Maven et l’interface compilée.

1. Clonez le dépôt ou extrayez l’archive, par exemple dans `C:\Projets\Oued-Sentinel`.
2. Dans IntelliJ, choisissez **File → Open** et ouvrez le [pom.xml de la racine](pom.xml) comme projet Maven. Sélectionnez le JDK 21 pour le projet, l’importateur et le lanceur Maven.
3. Ouvrez **Terminal** avec **Alt + F12**. Vérifiez que le dossier courant contient `pom.xml`, `compose.yaml` et `START_OUED.bat`.
4. Pour le premier lancement, exécutez la commande de la première ligne du tableau.

| Action | Windows PowerShell | macOS ou Linux |
|---|---|---|
| Premier lancement ou après modification | `java tools/Oued.java` | `sh start-oued.sh` |
| Relance avec les JAR déjà compilés | `java tools/Oued.java --no-build` | `sh start-oued.sh --no-build` |
| Arrêt de RabbitMQ | `java tools/Oued.java --stop-broker` | `sh start-oued.sh --stop-broker` |

Le [lanceur](tools/Oued.java) prépare les comptes et démarre RabbitMQ dans Docker. Il compile et teste les modules, lance les dix applications Java sur la machine, puis vérifie les sept routes de la passerelle.

Attendez **OUED SENTINEL READY**, puis ouvrez <http://127.0.0.1:8080/>. Gardez le terminal ouvert pendant l’exercice. Pour arrêter les applications Java, appuyez sur **Entrée** dans ce terminal. Vous pouvez ensuite arrêter RabbitMQ. Les données sont conservées.

## Connexion et droits d’accès

Ouvrez `data/COMPTES.txt`, créé au premier lancement. Sur la ligne du compte choisi, l’adresse figure avant le signe `=` et le mot de passe après. Le serveur ouvre automatiquement l’espace associé au compte.

| Compte | Espace | Actions principales |
|---|---|---|
| `admin@oued.tn` | Centre de veille | Gérer les stations, régler les seuils, lancer les simulations, attribuer les rôles et consulter les routes actives. |
| `protection@oued.tn` | Centre d’intervention | Vérifier les signalements, fermer ou rouvrir un passage, affecter les équipes et suivre les SOS. |
| `voyageur@oued.tn` | Mes passages | Consulter la carte, signaler un danger, envoyer un SOS et suivre ses propres demandes. |

L’inscription crée un compte voyageur. Le domaine `@oued.tn` est réservé aux comptes de démonstration. Un administrateur peut accorder le rôle Protection civile à un utilisateur inscrit.

## Exercice à Oued Hamdoun

Ouvrez l’application dans trois onglets neufs, un par compte. Les sessions sont propres à chaque onglet. Dupliquer un onglet connecté peut recopier la session existante.

Sur une installation neuve, **Oued Hamdoun** (`HAM`) affiche **124 cm**. Les seuils de vigilance, d’alerte et de risque critique sont fixés à 100, 150 et 200 cm.

1. **Administrateur.** Dans **Simuler une crue**, choisissez Oued Hamdoun, puis **Crue soudaine** et **Lancer la simulation**. À **218 cm**, la station passe en rouge et les utilisateurs reçoivent une alerte.
2. **Voyageur.** Choisissez **Signaler un danger** à Oued Hamdoun, puis **Eau sur la chaussée**. Décrivez la situation et cliquez sur **Transmettre**.
3. **Protection civile.** Dans **Signalements**, confirmez l’observation. Ouvrez la **Fiche station** d’Oued Hamdoun, cliquez sur **Fermer le passage** et publiez un motif sans données personnelles. Tous les utilisateurs voient la décision.
4. **Voyageur.** Ouvrez **SOS d’urgence**, sélectionnez la même station et indiquez trois personnes. Laissez la position GPS vide et cliquez sur **Envoyer le SOS simulé**. Seuls le demandeur et la Protection civile voient le dossier.
5. **Protection civile.** Dans **Interventions**, choisissez **Affecter une unité**, puis une équipe disponible. Cliquez sur **Confirmer l’arrivée**, puis sur **Clôturer**. Le voyageur reçoit les mises à jour dans **Notifications**. La clôture libère l’équipe.
6. **Administrateur puis Protection civile.** Lancez **Décrue**. Avec les seuils d’origine, la hauteur revient à **62 cm**. Vérifiez que le passage reste fermé. Dans la fiche de la station, l’agent peut maintenant choisir **Rouvrir** et publier le motif.

Pour rejouer la crue pas à pas, choisissez **Montée progressive**. Le simulateur envoie sept relevés en 30 secondes. Ouvrez la vue **3D** et faites glisser la scène pour observer la montée de l’eau sous le pont.

## Architecture

Le projet utilise Java 21, Spring Boot 4.2.0 et Spring Cloud 2026.0.0. L’interface est disponible en français, en anglais et en arabe. La passerelle sert les fichiers du client web, y compris la scène 3D réalisée avec Three.js.

| Application | Port | Fonction |
|---|---:|---|
| `config-server` | 8888 | Centralise les [paramètres des services](config-server/src/main/resources/repository/). |
| `discovery-server` | 8761 | Répertorie les instances dans [Eureka](http://127.0.0.1:8761/). |
| `gateway` | 8080 | Vérifie les JWT et construit les routes à partir des services déclarés avec `publicApi=true` dans Eureka. |
| `auth-service` | 8081 | Gère les comptes, les rôles, le hachage BCrypt et la signature des JWT. |
| `station-service` | 8082 | Conserve les stations, leurs coordonnées et leurs seuils. |
| `monitoring-service` | 8083 | Enregistre les relevés et exécute les simulations. |
| `prediction-service` | 8084 | Classe le risque et estime la pluie moyenne des 30 prochaines minutes en simulation. |
| `incident-service` | 8085 | Gère les signalements et les décisions de fermeture ou de réouverture. |
| `rescue-service` | 8086 | Suit les SOS et réserve les équipes disponibles. |
| `notification-service` | 8087 | Enregistre les notifications et leur état de lecture par utilisateur. |

### Comment les services communiquent

**Vérification immédiate avec OpenFeign.** À la réception de `POST /rescue-service/sos`, le contrôleur valide le DTO `Call` et extrait l’identité du voyageur du JWT. Avant de créer le dossier, `rescue-service` interroge `station-service` par son nom Eureka. Un code de station inconnu entraîne une réponse HTTP 404.

**Diffusion des mesures avec RabbitMQ.** Le service de surveillance enregistre le relevé et le message à publier dans la même transaction. Le calcul du risque et l’envoi des notifications peuvent ainsi se poursuivre indépendamment de la saisie.

| Événement publié sur `oued.events` | Producteur | Consommateur |
|---|---|---|
| `sample.recorded.v1` | `monitoring-service` | `prediction-service` |
| `risk.assessed.v1` | `prediction-service` | `incident-service` |
| `notice.created.v1` | `incident-service` ou `rescue-service` | `notification-service` |

Le service de notification utilise l’UUID du message pour éviter les doublons. Il conserve les alertes après déconnexion et enregistre la lecture séparément pour chaque destinataire.

**Accès aux données.** Les sept services applicatifs possèdent chacun une base H2 sur disque. Flyway applique les migrations au démarrage. La passerelle et les services vérifient le JWT, valable une heure. Le service de secours contrôle aussi qui peut consulter chaque dossier.

La [documentation des API](docs/API.md) détaille les requêtes, les réponses et les files RabbitMQ. Le [diagramme de classes](docs/classes.svg) présente les relations entre les entités.

## Tests

Pour compiler et tester les modules sans lancer les services, arrêtez les applications Java, puis exécutez `.\mvnw.cmd -B clean verify` sous Windows ou `sh mvnw -B clean verify` sous macOS et Linux.

Les scripts suivants utilisent Python 3.10 ou supérieur et sa bibliothèque standard. Remplacez `python` par `python3` si nécessaire.

| Commande | Conditions et résultat attendu |
|---|---|
| `python tests/test_bridge.py` | Hors ligne. Vérifie les règles de validation des relevés Markaz. |
| `python tests/scenario.py` | Application démarrée. Vérifie les accès, les alertes, la fermeture d’Oued Melah, le traitement d’un SOS et la réouverture. |
| `python tests/dispatch_race.py` | Application démarrée. Deux demandes sollicitent la même unité. Une seule aboutit, l’autre reçoit HTTP 409. |

Les deux derniers scripts créent des données locales. Exécutez-les dans l’ordre sur une installation d’exercice avec une équipe disponible.

## Dépannage

| Symptôme | Vérification |
|---|---|
| Le panneau Maven est vide. | Faites un clic droit sur le `pom.xml` racine et choisissez **Add as Maven Project**. |
| Java ne compile pas le projet. | Vérifiez `java -version` et `javac -version` dans le terminal. `JAVA_HOME` doit désigner le dossier du JDK 21, sans `bin`. |
| Un port est occupé. | Arrêtez le processus qui écoute sur le port indiqué. RabbitMQ utilise les ports locaux 27673 et 27674. |
| Un service s’arrête. | Recherchez la première erreur dans `logs/<nom-du-service>.log`. Si la compilation échoue, repérez la première ligne `[ERROR]` de Maven. |
| La carte affiche « En attente ». | L’onglet actif actualise les données toutes les trois secondes. Si l’état persiste, consultez **Système** avec le compte administrateur, puis vérifiez RabbitMQ. |

Pour diagnostiquer RabbitMQ après l’initialisation, exécutez ces commandes à la racine du projet.

```sh
docker compose --env-file .env.oued ps -a
docker compose --env-file .env.oued logs --tail 80 permissions rabbit
```

Le conteneur `permissions` prépare le volume puis s’arrête normalement avec le code 0. Le conteneur `rabbit` doit rester actif. La [console RabbitMQ](http://127.0.0.1:27674/) utilise `RABBIT_USER` et `RABBIT_PASSWORD` définis dans `.env.oued`.

## Maintenance

**Mise à jour.** Arrêtez les services et sauvegardez ensemble `.env.oued` et `data/`. Conservez-les à la racine lors du remplacement du code, puis redémarrez sans `--no-build`. Gardez ces fichiers et le dossier `logs/` hors du dépôt Git.

**Interface web.** Modifiez les fichiers dans [web/src](web/src/). Avec Node.js 22 ou supérieur, lancez `npm ci` puis `npm run build` depuis `web/`. Revenez à la racine et relancez le projet avec compilation pour intégrer les nouveaux fichiers à la passerelle.

**RabbitMQ externe.** L’option `--init` prépare uniquement la configuration et les comptes. Pour utiliser un serveur RabbitMQ existant, définissez `RABBIT_HOST`, `RABBIT_PORT`, `RABBIT_USER` et `RABBIT_PASSWORD`, puis lancez le projet avec `--external`. Le compte doit pouvoir gérer les échanges et les files du vhost `/`.

**Station Markaz facultative.** Créez une station de laboratoire de code `LAB`. Avec le serveur Markaz v3 accessible sur `http://127.0.0.1:8765/api/status`, lancez `python tools/markaz_bridge.py LAB --once`. Le [relais](tools/markaz_bridge.py) transmet la hauteur d’eau des trames LoRa récentes, hors mode test. Retirez `--once` pour interroger le serveur toutes les 15 secondes.
