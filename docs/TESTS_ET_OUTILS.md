# Tests réalisés et outils utilisés

Projet **MediLawAI** : assistant IA de prise de rendez-vous par e-mail pour cabinets médicaux.
Ce document liste chaque couche de test du cahier des charges (§7), l'outil choisi, ce qu'il vérifie,
les fichiers de test, la commande d'exécution et le résultat réellement obtenu.

Environnement d'exécution : Windows 11, Node.js 24.13.1, Python 3.12.10, MongoDB 8.0.9.
Résultats mesurés le **27/11/2026** sur ce poste ; les journaux bruts sont dans `quality\reports\`.

---

## 1. Vue d'ensemble

| # | Couche de test (§7) | Outil(s) et version | Caractéristique ISO 25010 | Résultat |
|---|---|---|---|---|
| 1 | Tests unitaires | node:test (Node.js 24) | 6.1 Aptitude fonctionnelle, 6.7 Maintenabilité | ✅ réussis (inclus dans les 67 tests backend) |
| 2 | Tests d'intégration | node:test + MongoDB 8.0 | 6.1, 6.5 Fiabilité | ✅ 5/5 |
| 3 | Tests de fiabilité | node:test + MongoDB (scénarios de panne) | 6.5 Fiabilité | ✅ 5/5 |
| 4 | Couverture de code | node:test `--experimental-test-coverage`, pytest-cov 7.1 | 6.7 Maintenabilité | ✅ backend 75,9 % des lignes, IA 76 % |
| 5 | Tests du service IA | pytest 9.2 + FastAPI TestClient (httpx 0.29) | 6.1, 6.7 | ✅ 17/17 |
| 6 | Tests API (contrat) | Postman / Newman 6.2.3 (+ htmlextra 1.23) | 6.1, 6.3 Compatibilité | ✅ 46 requêtes, 101/101 assertions |
| 7 | Tests fonctionnels / E2E | Playwright 1.65 | 6.1, 6.4 Facilité d'utilisation | ✅ 25 réussis, 2 ignorés volontairement |
| 8 | Tests de compatibilité | Playwright : Chromium, Firefox, mobile Pixel 7 | 6.3 Compatibilité | ✅ mêmes parcours verts sur les 3 environnements |
| 9 | Accessibilité | axe-core 4.14 (`@axe-core/playwright`) | 6.4 Facilité d'utilisation | ✅ 0 violation WCAG critique |
| 10 | Tests de performance | autocannon 8.0 | 6.2 Efficacité de performance | ✅ pire p97,5 = 277 ms (seuil 500 ms) |
| 11 | Analyse statique (SAST) JS/TS | ESLint 9.39 + eslint-plugin-security 3.0 + typescript-eslint 8.74 | 6.6 Sécurité, 6.7 | ✅ 0 erreur, 28 avertissements (complexité) |
| 12 | Analyse statique (SAST) Python | Bandit 1.9.4 | 6.6 Sécurité | ✅ 0 problème moyen ou élevé |
| 13 | Analyse des dépendances (SCA) | npm audit (npm 11.2) + pip-audit 2.10 | 6.6 Sécurité | ✅ 0 vulnérabilité |
| 14 | Analyse dynamique (DAST) | Sondes OWASP Top 10 (script Node.js) | 6.6 Sécurité | ✅ 17/17 contrôles conformes |
| 15 | Analyse dynamique (DAST) | OWASP ZAP baseline (Docker) | 6.6 Sécurité | ⚪ non exécuté : Docker absent (procédure fournie) |
| 16 | Duplication / dette technique | jscpd 4.3 + règles de complexité ESLint | 6.7 Maintenabilité | ✅ 0,6 % de lignes dupliquées (seuil 10 %) |
| 17 | Tests de portabilité | Script d'installation `tests-qualite.bat` ; Docker Compose | 6.8 Portabilité | ✅ installation par script ; ⚪ Docker non exécuté |

**Lancement** : `menu-tests.bat` (menu interactif, un test à la fois avec son explication) ou
`tests-qualite.bat` (toutes les couches, résumé dans `quality\reports\summary.md`).

---

## 2. Détail de chaque couche

### 2.1 Tests unitaires — node:test

**Outil** : `node:test`, le runner de tests intégré à Node.js (équivalent de Jest, sans dépendance).
**Objectif** : valider la logique métier isolée, sans base de données ni serveur.

| Fichier | Ce qui est testé |
|---|---|
| `backend/tests/business_rules.test.js` (16 tests) | RM-01 pas de double réservation (tampon 5 min) ; RM-02 horaires, pause, dimanche, congés, dates passées, délai d'1 h ; RM-03 workflow des statuts ; RM-05 hachage bcrypt, JWT falsifié, `alg=none`, JWT expiré |
| `backend/tests/smart_booking_flow.test.js` | extraction date/heure, décision de réservation, routage praticien sans faux positif, conversation complète par e-mail, urgence vitale, anti-boucle, construction MIME Gmail |
| `backend/tests/central_email_scenarios.test.js` | les 4 scénarios d'e-mails : patient inscrit ou non, praticien identifié ou inconnu, demande de clarification, multilingue (FR/AR/EN), reprise de conversation |
| `backend/tests/multi_doctor.test.js` | chiffrement AES-256-GCM des jetons OAuth, routage multi-praticiens |
| `backend/tests/api.test.js` | `/health`, `/metrics` Prometheus, rappels n8n |
| `backend/tests/security_redos.test.js` | analyse des e-mails résistante au ReDoS : 100 000 caractères traités en moins de 300 ms |

**Commande** : `cd backend` puis `node --test tests\business_rules.test.js tests\smart_booking_flow.test.js tests\central_email_scenarios.test.js`

### 2.2 Tests d'intégration — node:test + MongoDB

**Outil** : node:test avec une vraie base MongoDB (`ai_cabinet_test`, vidée avant et après).
**Objectif** : valider les interactions API ↔ base de données.

Fichier `backend/tests/db_integration.test.js` (5 tests) :
- déplacement d'un rendez-vous par e-mail : le nouveau est confirmé, l'ancien annulé ;
- déplacement en deux temps (créneau occupé, puis choix) : un seul rendez-vous actif ;
- cloisonnement : chaque praticien ne voit que ses patients, l'administrateur voit tout ;
- praticien sans fiche : ne voit aucun patient ;
- inscription publique : impossible de devenir SUPER_ADMIN, mot de passe court refusé.

**Commande** : `cd backend` puis `node --test tests\db_integration.test.js`

### 2.3 Tests de fiabilité — node:test + MongoDB

**Outil** : scénarios node:test dédiés (tests de chaos ciblés).
**Objectif** : cohérence après échec, concurrence, répétition.

Fichier `backend/tests/reliability.test.js` (5 tests) :

| Scénario | Résultat attendu |
|---|---|
| 10 réservations simultanées du même créneau | 1 seule acceptée (201), 9 refusées (409), 1 seul rendez-vous en base |
| Même requête rejouée 3 fois (clé d'idempotence) | 1 seul rendez-vous créé |
| Annulation rejouée | pas d'erreur, créneau libéré puis réservable |
| JSON malformé | erreur 400, le serveur continue de répondre |
| Panne de MongoDB pendant le service | erreur propre 503, aucun crash, reprise sans redémarrage ni perte de données |

**Commande** : `cd backend` puis `node --test tests\reliability.test.js`

### 2.4 Couverture de code

**Outils** : couverture native de Node.js (`--experimental-test-coverage`) ; `pytest-cov` pour Python.
**Seuils imposés** : lignes ≥ 70 %, branches ≥ 60 %, fonctions ≥ 60 %. La commande échoue en dessous.

| Composant | Lignes | Branches | Fonctions |
|---|---|---|---|
| Backend (modules testés) | 75,9 % | 69,8 % | 69,9 % |
| Service IA (`main.py`) | 76 % | — | — |

**Commandes** : `cd backend` puis `npm run test:coverage` ; `cd ai-service` puis `.\.venv\Scripts\python.exe -m pytest --cov=main --cov-report=term`

### 2.5 Tests du service IA — pytest

**Outils** : pytest + FastAPI TestClient.

| Fichier | Ce qui est testé |
|---|---|
| `ai-service/test_ai_service.py` (9 tests) | détection d'injection de prompt ; classification urgence, rendez-vous, tarif, administratif, spam ; extraction date/heure/téléphone ; recherche RAG ; F1-score > 90 % |
| `ai-service/test_api_contract.py` (8 tests) | contrat HTTP : `/health`, `/api/ai/classify` (structure, erreur 422), `/analyze-email`, `/generate-reply`, RAG, métriques |

**Commande** : `cd ai-service` puis `.\.venv\Scripts\python.exe -m pytest -v`

### 2.6 Tests API — Postman / Newman

**Outils** : collection Postman `quality/api/medilaw.postman_collection.json`, exécutée en ligne de
commande par Newman ; rapport HTML avec newman-reporter-htmlextra. La collection s'importe aussi dans Postman.
**Objectif** : valider le contrat d'interface (codes HTTP, structure des réponses).

46 requêtes et 101 assertions, réparties en 5 dossiers :

1. **Santé** : `/health` (service et base UP), en-têtes de sécurité HTTP.
2. **Authentification** : mauvais mot de passe (401), champs manquants (400), injection NoSQL refusée, connexion des 3 rôles, inscription sans escalade de rôle, e-mail déjà utilisé (400), mot de passe trop court (400), jeton absent ou falsifié (401).
3. **Contrôle d'accès** : un praticien n'a pas accès à l'administration (403), un patient n'a pas accès aux contacts (403), un patient ne voit que ses propres rendez-vous, routes internes n8n protégées par clé.
4. **Réservation publique et workflow** : annuaire sans e-mails exposés, disponibilités, réservation valide (201), double réservation (409), dimanche (409), consultation et annulation par jeton, créneau libéré de nouveau réservable.
5. **Gestion interne** : création de rendez-vous par le praticien, cloisonnement entre praticiens, transition de statut interdite (409), recherche de patients, journal d'audit.

**Commande** : `cd quality` puis `npx newman run api\medilaw.postman_collection.json -r cli,htmlextra --reporter-htmlextra-export reports\newman.html`

### 2.7 Tests fonctionnels / E2E — Playwright

**Outil** : Playwright pilote un vrai navigateur et simule un utilisateur (clics, saisie, navigation).

| Fichier | Parcours testé |
|---|---|
| `quality/e2e/auth.spec.js` | page d'accueil sans erreur ; mauvais mot de passe sans session ; session invalide refermée proprement |
| `quality/e2e/praticien.spec.js` | navigation dans les 10 espaces du praticien ; tableau de bord ; recherche de patients |
| `quality/e2e/admin.spec.js` | le super-admin accède à l'administration ; un praticien ne voit pas l'entrée Super Admin |
| `quality/e2e/patient-booking.spec.js` | **parcours complet du patient sans compte** : choix du médecin → créneau → coordonnées → confirmation → « Mes rendez-vous » → annulation |
| `quality/e2e/accessibility.spec.js` | audit axe-core WCAG 2.1 A/AA ; navigation au clavier (touche Tab) |
| `quality/e2e/responsive.spec.js` | affichage mobile sans défilement horizontal |

Les 2 tests « ignorés » sont les audits d'accessibilité, exécutés une seule fois (sur Chromium) et non sur chaque navigateur.

**Commandes** : `cd quality` puis `npx playwright test` (rapport : `npx playwright show-report reports\e2e-html`) ;
navigateur visible pour la soutenance : `npx playwright test --headed --project=chromium`

### 2.8 Tests de compatibilité — Playwright multi-navigateurs

Les mêmes parcours E2E sont exécutés sur **3 environnements** (`quality/playwright.config.js`) :

| Projet | Moteur | Appareil |
|---|---|---|
| `chromium` | Blink (Chrome, Edge) | ordinateur |
| `firefox` | Gecko (Firefox) | ordinateur |
| `mobile-chromium` | Blink | Pixel 7, écran tactile |

La compatibilité avec des systèmes tiers est aussi vérifiée : API REST consommée par n8n (routes internes),
Gmail et Google Calendar, et fonctionnement dégradé correct quand le service IA est absent.

### 2.9 Accessibilité — axe-core

**Outil** : axe-core, le moteur d'audit d'accessibilité utilisé par Lighthouse.
**Règles** : WCAG 2.0 et 2.1, niveaux A et AA.
**Critère** : 0 violation « critique ». La campagne en a révélé une (bouton de fermeture sans nom accessible), qui a été corrigée.
Restent 2 règles de niveau « serious » (contraste de certains textes gris), documentées comme amélioration.

### 2.10 Tests de performance — autocannon

**Outil** : autocannon, générateur de charge HTTP (équivalent de k6 ou JMeter pour Node.js).
**Charge** : 20 connexions simultanées pendant 15 s par scénario.
**Exigence** : p97,5 < 500 ms, soit 97,5 % des requêtes servies en moins de 500 ms, sans aucune erreur.

| Scénario | Débit | p50 | p97,5 | Seuil |
|---|---|---|---|---|
| GET /health | ≈ 6 000 req/s | 2 ms | 9 ms | 500 ms |
| Liste publique des praticiens | ≈ 700 req/s | 27 ms | 39 ms | 500 ms |
| Disponibilités d'un praticien | ≈ 380 req/s | 50 ms | 81 ms | 500 ms |
| Rendez-vous (authentifié) | ≈ 615 req/s | 31 ms | 41 ms | 500 ms |
| E-mails (authentifié) | ≈ 608 req/s | 31 ms | 42 ms | 500 ms |
| Patients (authentifié) | ≈ 491 req/s | 39 ms | 49 ms | 500 ms |
| Connexion (hachage bcrypt) | ≈ 82 req/s | 238 ms | 343 ms | 2 000 ms |

La connexion a un seuil propre, car bcrypt est volontairement coûteux contre la force brute. Le test
avait d'abord révélé un p97,5 de 2,2 s, corrigé en déplaçant le hachage dans un pool de threads.

**Commande** : `cd quality` puis `node perf\load-test.js`

### 2.11 Analyse statique (SAST) — ESLint + eslint-plugin-security

**Outils** : ESLint 9 avec eslint-plugin-security (règles de sécurité) et typescript-eslint (fichiers React .tsx).
**Périmètre** : `backend/src` et `frontend/src`, soit 88 fichiers.
**Règles** : `eval` et équivalents interdits, expressions régulières vulnérables au ReDoS, injections ;
complexité cyclomatique ≤ 20, profondeur ≤ 5, taille des fonctions.
**Résultat** : 0 erreur. 28 avertissements, tous de complexité, suivis comme dette technique.
La campagne a révélé une **vraie faille ReDoS** (en-tête « From » d'un e-mail), corrigée et couverte par un test de non-régression.

**Commande** : `npx --prefix quality eslint -c quality\eslint.config.js backend\src frontend\src`

### 2.12 Analyse statique Python — Bandit

**Outil** : Bandit, analyseur de sécurité du code Python.
**Résultat** : 0 problème de sévérité moyenne ou élevée. Le seul problème trouvé (écoute du serveur sur toutes les interfaces) a été corrigé.

**Commande** : `.\ai-service\.venv\Scripts\python.exe -m bandit -r ai-service\main.py -ll`

### 2.13 Analyse des dépendances (SCA) — npm audit + pip-audit

**Outils** : `npm audit` (base GitHub Advisory) pour le backend et le frontend ; `pip-audit` (base PyPI / OSV) pour le service IA.
**Résultat** : 0 vulnérabilité connue. La campagne en avait trouvé 40 : 34 côté Python (starlette, requests, python-multipart, python-dotenv, pytest) et 6 côté npm (dont body-parser, sévérité haute). Les dépendances concernées ont été mises à jour.

**Commandes** : `cd backend` puis `npm audit --omit=dev` ; `cd frontend` puis `npm audit --omit=dev` ;
`.\ai-service\.venv\Scripts\python.exe -m pip_audit -r ai-service\requirements.txt`

### 2.14 Analyse dynamique (DAST) — sondes OWASP Top 10

**Outil** : script `quality/dast/security-probe.js`, qui attaque l'application en cours d'exécution.

| Catégorie OWASP | Contrôles |
|---|---|
| A01 Contrôle d'accès | escalade de rôle à l'inscription ; accès praticien à l'administration ; IDOR (lire ou annuler le rendez-vous d'un confrère) ; routes internes sans clé ; annuaire public sans données personnelles |
| A02 Défaillances cryptographiques | jeton JWT `alg=none` et signature falsifiée |
| A03 Injection | injection NoSQL `$ne` / `$gt` à la connexion ; injection dans le jeton public ; identifiant invalide sans erreur 500 |
| A04 Conception non sécurisée | limiteur de débit actif |
| A05 Mauvaise configuration | en-têtes de sécurité (CSP, HSTS, X-Frame-Options…) ; CORS ; aucune trace interne divulguée ; requête de plus de 2 Mo refusée |
| A07 Authentification | routes protégées sans jeton (401) ; pas d'énumération de comptes |

**Résultat** : 17/17 contrôles conformes. Les sondes ont d'abord révélé 2 défauts (injection NoSQL et
identifiant invalide renvoyant une erreur 500), qui ont été corrigés.

**Commande** : `cd quality` puis `node dast\security-probe.js`

### 2.15 Analyse dynamique — OWASP ZAP (non exécuté)

**Outil prévu** : OWASP ZAP baseline, scanner DAST professionnel.
**Statut** : **non exécuté**. ZAP est distribué sous forme d'image Docker et Docker n'est pas installé sur
le poste. Conformément à la règle d'or du cahier des charges, le résultat n'est pas simulé.
Procédure fournie : `docs/COMMANDES_TESTS.md`, section 14.

### 2.16 Duplication et dette technique — jscpd

**Outil** : jscpd, détecteur de code copié-collé (JavaScript, TypeScript, Python).
**Résultat** : 0,6 % de lignes dupliquées sur environ 25 700 lignes, seuil 10 %.
Complété par les règles de complexité d'ESLint (§2.11).

**Commande** : `npx --prefix quality jscpd backend\src frontend\src ai-service\main.py --min-lines 8 --min-tokens 70 --threshold 10 --reporters console`

### 2.17 Tests de portabilité

**Outils** : script d'installation `tests-qualite.bat` / `menu-tests.bat` ; Docker Compose.

- **Vérifié** : sur un poste neuf, le script installe toutes les dépendances (`npm ci`), crée l'environnement Python,
  télécharge les navigateurs Playwright, démarre un environnement isolé (base `ai_cabinet_qa`, ports 5050 et 4173)
  et exécute les tests.
- **Non exécuté** : `docker compose build` et `docker compose up`, faute de Docker sur le poste. Procédure fournie.

---

## 3. Défauts réels trouvés par les tests, puis corrigés

| Couche | Défaut détecté | Correction |
|---|---|---|
| SAST (ESLint) | ReDoS : un en-tête « From » piégé bloquait le serveur plus de 2 min | analyse linéaire sans regex + test de non-régression |
| DAST / Newman | injection NoSQL à la connexion → erreur 500 | validation stricte du type des champs |
| DAST | identifiant invalide → erreur 500 avec détail interne | validation des identifiants → 404 |
| Performance | connexion à 2,2 s sous 20 utilisateurs | hachage bcrypt dans un pool de threads → 0,34 s |
| Newman | tableau de bord admin à 3 s | état des services mis en cache, non bloquant → 24 ms |
| E2E | aucun message quand la recherche de patients ne trouve rien | état vide ajouté |
| Accessibilité | bouton sans nom accessible (violation critique) | `aria-label` ajouté |
| SCA | 40 vulnérabilités de dépendances (34 Python, 6 npm) | mises à jour |
| Bandit | serveur IA à l'écoute sur toutes les interfaces | écoute locale par défaut |
| pytest | 4 tests du service IA en échec | catégories tarif / administratif / spam ajoutées |
