# Commandes pour lancer chaque test (une par une)

Toutes les commandes se tapent dans **cmd** (Invite de commandes), depuis le dossier du projet :

```bat
cd C:\Users\AXELL\Desktop\Assistant-IA-de-gestion-des-e-mails-et-de-prise-de-rendez-vous
```

Ouvrir **deux terminaux** :

- **Terminal 1** : démarre l'environnement de test et reste ouvert.
- **Terminal 2** : lance les tests un par un.

---

## Étape 0 — Terminal 1 : démarrer l'environnement de test

```bat
node quality\stack.js
```

Attendre ces lignes (environ 25 s) :

```
MongoDB : démarré (ou « déjà actif »)
Backend de test : http://localhost:5050
Frontend de test : http://localhost:4173
Ctrl+C pour arrêter.
```

> Base de test isolée `ai_cabinet_qa`, vidée et réinitialisée à chaque démarrage. La base de travail
> n'est jamais modifiée. Laisser ce terminal ouvert jusqu'à la fin ; **Ctrl+C** pour tout arrêter.

---

## Terminal 2 : les tests, couche par couche

Après chaque test, revenir à la racine avec `cd ..` si on est entré dans un sous-dossier.

### 1. Tests unitaires — §6.1 Aptitude fonctionnelle, §6.7 Maintenabilité (node:test)

```bat
cd backend
node --test tests\business_rules.test.js tests\smart_booking_flow.test.js tests\central_email_scenarios.test.js
cd ..
```

Montre les règles métier RM-01 à RM-08 (double réservation, planning, workflow des statuts,
mot de passe, JWT, e-mail clair ou ambigu).

### 2. Tests d'intégration API ↔ MongoDB — §6.1, §6.5

```bat
cd backend
node --test tests\db_integration.test.js
cd ..
```

Montre : déplacement de RDV, cloisonnement entre praticiens, inscription sans escalade de rôle.

### 3. Tests de fiabilité — §6.5 Fiabilité

```bat
cd backend
node --test tests\reliability.test.js
cd ..
```

Montre :

- 10 réservations simultanées du même créneau : une seule réussit ;
- une requête rejouée ne crée pas de doublon (idempotence) ;
- panne MongoDB puis reprise, sans perte de données.

### 4. Couverture de code — §6.7 Maintenabilité

```bat
cd backend
npm run test:coverage
cd ..
```

Tableau de couverture par fichier. Seuils exigés : lignes 70 %, branches 60 %, fonctions 60 %.

### 5. Tests du service IA Python — §6.1, §6.7 (pytest)

```bat
cd ai-service
.\.venv\Scripts\python.exe -m pytest -v --cov=main --cov-report=term
cd ..
```

### 6. Tests API (contrat HTTP) — §6.1, §6.3 (Postman / Newman)

```bat
cd quality
npx newman run api\medilaw.postman_collection.json -r cli,htmlextra --reporter-htmlextra-export reports\newman.html
start reports\newman.html
cd ..
```

Tableau final : 46 requêtes, 101 assertions. `start` ouvre le rapport HTML dans le navigateur.
La collection `quality\api\medilaw.postman_collection.json` s'importe aussi dans Postman.

### 7. Tests E2E multi-navigateurs — §6.1, §6.3 Compatibilité, §6.4 Facilité d'utilisation (Playwright)

```bat
cd quality
npx playwright test
npx playwright show-report reports\e2e-html
cd ..
```

Parcours réels sur **Chromium**, **Firefox** et **mobile (Pixel 7)**, plus un audit d'accessibilité
WCAG avec axe-core.

Pour **voir les navigateurs s'ouvrir** (pratique pour une capture ou la soutenance) :

```bat
cd quality
npx playwright test --headed --project=chromium
cd ..
```

Un seul test, par exemple le parcours patient :

```bat
cd quality
npx playwright test e2e\patient-booking.spec.js --headed --project=firefox
cd ..
```

### 8. Tests de performance — §6.2 Efficacité de performance (autocannon)

```bat
cd quality
node perf\load-test.js
cd ..
```

20 utilisateurs simultanés, 15 s par scénario (environ 2 min). Affiche req/s, p50 et p97,5 pour
chaque scénario. Seuil : p97,5 < 500 ms.

### 9. Sécurité dynamique (DAST) — §6.6 Sécurité (sondes OWASP Top 10)

```bat
cd quality
node dast\security-probe.js
cd ..
```

17 contrôles : injections NoSQL, IDOR, jetons falsifiés, en-têtes de sécurité, CORS, escalade de rôle.

### 10. Analyse statique (SAST) JavaScript — §6.6, §6.7 (ESLint + règles sécurité)

```bat
npx --prefix quality eslint -c quality\eslint.config.js backend\src frontend\src
```

Dernière ligne attendue : `0 errors`. Les avertissements sont la dette de complexité (fonctions > 20).

### 11. Analyse statique (SAST) Python — §6.6 (Bandit)

```bat
.\ai-service\.venv\Scripts\python.exe -m bandit -r ai-service\main.py -ll
```

### 12. Analyse des dépendances (SCA) — §6.6 (npm audit, pip-audit)

```bat
cd backend
npm audit --omit=dev
cd ..\frontend
npm audit --omit=dev
cd ..
.\ai-service\.venv\Scripts\python.exe -m pip_audit -r ai-service\requirements.txt
```

Attendu : `found 0 vulnerabilities` ×2 et `No known vulnerabilities found`.

### 13. Duplication de code — §6.7 Maintenabilité (jscpd)

```bat
npx --prefix quality jscpd backend\src frontend\src ai-service\main.py --min-lines 8 --min-tokens 70 --threshold 10 --reporters console
```

Tableau final : pourcentage de lignes dupliquées (seuil 10 %).

### 14. Portabilité — §6.8 et OWASP ZAP (DAST)

Ces deux tests nécessitent **Docker Desktop**, qui n'est pas installé sur ce poste. Conformément à la
règle d'or du cahier des charges, ils sont documentés « non exécutés » et ne sont pas simulés.

Procédure, une fois Docker installé :

```bat
set JWT_SECRET=une-cle-secrete-de-32-caracteres-minimum
set INTERNAL_API_KEY=une-cle-interne-de-test
docker compose config -q
docker compose build
docker compose up -d
curl http://localhost:5000/health
docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:5050/api/public/doctors
```

La portabilité sans Docker est démontrée par `tests-qualite.bat`, qui installe tout (`npm ci`, environnement
Python, navigateurs) et lance les tests sur une machine neuve.

---

## Tout lancer d'un coup (récapitulatif)

Fermer d'abord le terminal 1 (Ctrl+C), car la commande démarre son propre environnement :

```bat
tests-qualite.bat
type quality\reports\summary.md
```

Le tableau final est le résumé ISO 25010 : une ligne par couche, avec le résultat mesuré.

## Où trouver les rapports (pour les captures)

| Rapport | Fichier |
|---|---|
| Résumé ISO 25010 | `quality\reports\summary.md` |
| Newman (HTML) | `quality\reports\newman.html` |
| Playwright (HTML) | `quality\reports\e2e-html\index.html` |
| Accessibilité | `quality\reports\axe-accueil.json`, `axe-praticien.json` |
| Performance | `quality\reports\perf-results.json` |
| DAST | `quality\reports\dast-probe.json` |
| Duplication (HTML) | `quality\reports\jscpd\html\index.html` |
| Couverture backend (LCOV) | `quality\reports\backend-lcov.info` |
