@echo off
REM ============================================================================
REM  MENU DES TESTS - Qualite ISO/IEC 25010
REM  Choisir un test par son numero : son explication s'affiche, puis
REM  L = lancer le test, R = retour au menu.
REM ============================================================================
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0"
set "ROOT=%CD%"
set "PY=%ROOT%\ai-service\.venv\Scripts\python.exe"
set "RESUME=%ROOT%\quality\reports\resultats-menu.txt"
set "STACK_LANCE=0"
set "MODE_TOUS=0"
title Menu des tests ISO 25010

call :installer || (pause & exit /b 1)

REM ============================== MENU ==============================
:menu
set "MODE_TOUS=0"
cls
call :etat
echo ==============================================================================================
echo                        MENU DES TESTS  -  Qualite ISO/IEC 25010
echo ==============================================================================================
echo   Environnement de test : !ETAT!
echo.
echo    N   TEST                            OUTIL UTILISE                        ISO 25010
echo   ---  ------------------------------  -----------------------------------  ------------
echo   Tests du code - sans serveur
echo    1   Tests unitaires - regles metier node:test                            6.1  6.7
echo    2   Tests d'integration API + base  node:test + MongoDB                  6.1  6.5
echo    3   Tests de fiabilite - pannes     node:test + MongoDB                  6.5
echo    4   Couverture de code              node:test --test-coverage            6.7
echo    5   Tests du service IA             pytest + pytest-cov                  6.1  6.7
echo.
echo   Application en marche - le serveur de test demarre tout seul
echo    6   Tests API - contrat HTTP        Postman / Newman                     6.1  6.3
echo    7   Tests E2E multi-navigateurs     Playwright + axe-core                6.1  6.3  6.4
echo    8   Tests E2E visibles - soutenance Playwright --headed                  6.1  6.4
echo    9   Performance - 20 utilisateurs   autocannon                           6.2
echo   10   Securite dynamique - DAST       Sondes OWASP Top 10                  6.6
echo.
echo   Analyse statique et dependances
echo   11   Securite code JS/TS - SAST      ESLint + eslint-plugin-security      6.6  6.7
echo   12   Securite code Python - SAST     Bandit                               6.6
echo   13   Dependances vulnerables - SCA   npm audit + pip-audit                6.6
echo   14   Duplication de code             jscpd                                6.7
echo   15   Portabilite + scan ZAP          Docker Compose + OWASP ZAP           6.8  6.6
echo.
echo   ---  ------------------------------------------------------------------------------------
echo    A   Lancer TOUS les tests un par un      O   Liste des outils et des commandes
echo    D   Demarrer l'environnement de test     S   Synthese des resultats
echo    X   Arreter l'environnement de test      Q   Quitter
echo ==============================================================================================
set "CHOIX="
set /p "CHOIX=  Votre choix : "
if not defined CHOIX goto menu
set "CHOIX=!CHOIX: =!"

if /i "!CHOIX!"=="Q" goto quitter
if /i "!CHOIX!"=="A" goto tous
if /i "!CHOIX!"=="D" (call :serveur & pause & goto menu)
if /i "!CHOIX!"=="X" (call :arreter & pause & goto menu)
if /i "!CHOIX!"=="S" goto synthese
if /i "!CHOIX!"=="O" goto outils
for /L %%i in (1,1,15) do if "!CHOIX!"=="%%i" (call :t%%i & echo. & echo   Appuyez sur une touche pour revenir au menu... & pause >nul & goto menu)
echo.
echo   Choix invalide : tapez un numero de 1 a 15, ou A, O, D, X, S, Q.
pause
goto menu

REM ============================== ACTIONS ==============================
:outils
cls
echo ==============================================================================================
echo   OUTILS DE TEST UTILISES ET COMMANDES - a lancer depuis le dossier du projet
echo ==============================================================================================
echo.
echo   node:test   Runner de tests integre a Node.js : unitaires, integration, fiabilite
echo               cd backend  puis  node --test tests\business_rules.test.js
echo.
echo   MongoDB     Vraie base de donnees pour l'integration et la fiabilite - base isolee de test
echo               cd backend  puis  node --test tests\reliability.test.js
echo.
echo   Couverture  Mesure du code teste - seuils 70 / 60 / 60 pourcent
echo               cd backend  puis  npm run test:coverage
echo.
echo   pytest      Tests du service IA Python + pytest-cov pour la couverture
echo               cd ai-service  puis  .venv\Scripts\python.exe -m pytest -v --cov=main
echo.
echo   Newman      Execute la collection Postman : contrat de l'API REST
echo               cd quality  puis  npx newman run api\medilaw.postman_collection.json
echo.
echo   Playwright  Pilote de vrais navigateurs : Chromium, Firefox, mobile
echo               cd quality  puis  npx playwright test
echo.
echo   axe-core    Audit d'accessibilite WCAG 2.1, lance par Playwright
echo               cd quality  puis  npx playwright test e2e\accessibility.spec.js
echo.
echo   autocannon  Generateur de charge HTTP : 20 utilisateurs simultanes
echo               cd quality  puis  node perf\load-test.js
echo.
echo   Sondes DAST Attaques OWASP Top 10 sur l'application en marche
echo               cd quality  puis  node dast\security-probe.js
echo.
echo   ESLint      Analyse statique JS/TS : securite + complexite
echo               npx --prefix quality eslint -c quality\eslint.config.js backend\src frontend\src
echo.
echo   Bandit      Analyse statique de securite du code Python
echo               ai-service\.venv\Scripts\python.exe -m bandit -r ai-service\main.py -ll
echo.
echo   npm audit   Vulnerabilites connues CVE des bibliotheques Node.js
echo               cd backend  puis  npm audit --omit=dev
echo.
echo   pip-audit   Vulnerabilites connues CVE des bibliotheques Python
echo               ai-service\.venv\Scripts\python.exe -m pip_audit -r ai-service\requirements.txt
echo.
echo   jscpd       Detection du code copie-colle
echo               npx --prefix quality jscpd backend\src frontend\src --threshold 10
echo.
echo   Docker/ZAP  Portabilite et scan OWASP ZAP - necessite Docker Desktop, non installe
echo               docker compose build    /    voir docs\COMMANDES_TESTS.md section 14
echo.
echo   Les tests 6 a 10 demandent l'environnement de test : node quality\stack.js
echo   Le menu le demarre automatiquement.
echo ==============================================================================================
echo   Appuyez sur une touche pour revenir au menu...
pause >nul
goto menu

:tous
set "MODE_TOUS=1"
for /L %%i in (1,1,14) do (
  call :t%%i
  echo.
  echo   Faites votre capture d'ecran, puis appuyez sur une touche pour le test suivant...
  pause >nul
)
call :t15
echo.
echo   Tous les tests sont termines. Appuyez sur une touche pour voir la synthese...
pause >nul
goto synthese

:synthese
cls
echo ============================================================================
echo   SYNTHESE DES RESULTATS
echo ============================================================================
if exist "%RESUME%" (type "%RESUME%") else (echo   Aucun test lance pour le moment.)
echo.
echo   Rapports detailles :
echo     quality\reports\newman.html            tests API
echo     quality\reports\e2e-html\index.html    tests E2E
echo     quality\reports\perf-results.json      performance
echo     quality\reports\dast-probe.json        securite dynamique
echo.
echo   Appuyez sur une touche pour revenir au menu...
pause >nul
goto menu

:quitter
call :arreter
endlocal
exit /b 0

REM ============================== LES TESTS ==============================

:t1
call :raz
set "T_NUM=1"
set "T_DIR=backend"
set "T_CMD=node --test tests\business_rules.test.js tests\smart_booking_flow.test.js tests\central_email_scenarios.test.js"
set "T_NOM=Tests unitaires - regles metier"
set "T_ISO=6.1 Aptitude fonctionnelle  /  6.7 Maintenabilite"
set "T_OUTIL=node:test - test runner integre a Node.js"
set "T_E1=Verifie la logique metier isolee, sans base de donnees ni serveur :"
set "T_E2=- RM-01 un creneau ne peut pas etre reserve deux fois, tampon de 5 min inclus"
set "T_E3=- RM-02 horaires, pause dejeuner, jours fermes, conges, dates passees"
set "T_E4=- RM-03 workflow des statuts : transitions autorisees et interdites"
set "T_E5=- RM-05 mot de passe bcrypt, JWT falsifie ou expire refuse"
set "T_E6=- RM-08 e-mail clair = RDV reserve, e-mail ambigu = demande de precision"
set "T_ATTENDU=ligne finale  fail 0"
call :fiche || exit /b 0
pushd backend
node --test tests\business_rules.test.js tests\smart_booking_flow.test.js tests\central_email_scenarios.test.js
call :resultat
popd
exit /b 0

:t2
call :raz
set "T_NUM=2"
set "T_DIR=backend"
set "T_CMD=node --test tests\db_integration.test.js"
set "T_NOM=Tests d'integration API - MongoDB"
set "T_ISO=6.1 Aptitude fonctionnelle  /  6.5 Fiabilite"
set "T_OUTIL=node:test + vraie base MongoDB ai_cabinet_test"
set "T_E1=Verifie que les composants fonctionnent ensemble avec une vraie base :"
set "T_E2=- deplacement de RDV par e-mail : le nouveau est cree, l'ancien annule"
set "T_E3=- cloisonnement : un praticien ne voit que ses propres patients"
set "T_E4=- inscription publique : impossible de devenir SUPER_ADMIN"
set "T_ATTENDU=pass 5  /  fail 0"
call :fiche || exit /b 0
call :mongo || exit /b 0
pushd backend
node --test tests\db_integration.test.js
call :resultat
popd
exit /b 0

:t3
call :raz
set "T_NUM=3"
set "T_DIR=backend"
set "T_CMD=node --test tests\reliability.test.js"
set "T_NOM=Tests de fiabilite"
set "T_ISO=6.5 Fiabilite"
set "T_OUTIL=node:test + MongoDB - scenarios de panne"
set "T_E1=Verifie que l'application reste stable en cas d'erreur ou de panne :"
set "T_E2=- 10 reservations simultanees du meme creneau : une seule acceptee"
set "T_E3=- requete rejouee 3 fois : un seul RDV cree - idempotence"
set "T_E4=- panne de MongoDB : erreur propre 503, puis reprise sans perte de donnees"
set "T_E5=- JSON invalide : erreur 400, le serveur continue de repondre"
set "T_ATTENDU=pass 5  /  fail 0"
call :fiche || exit /b 0
call :mongo || exit /b 0
pushd backend
node --test tests\reliability.test.js
call :resultat
popd
exit /b 0

:t4
call :raz
set "T_NUM=4"
set "T_DIR=backend"
set "T_CMD=npm run test:coverage"
set "T_NOM=Couverture de code du backend"
set "T_ISO=6.7 Maintenabilite"
set "T_OUTIL=node:test --experimental-test-coverage"
set "T_E1=Execute tous les tests backend et mesure la part du code reellement testee."
set "T_E2=Tableau par fichier : lignes, branches, fonctions, lignes non couvertes."
set "T_E3=Seuils exiges : lignes 70, branches 60, fonctions 60 - en pourcentage."
set "T_ATTENDU=ligne  all files  au-dessus des seuils"
call :fiche || exit /b 0
call :mongo || exit /b 0
pushd backend
call npm run test:coverage
call :resultat
popd
exit /b 0

:t5
call :raz
set "T_NUM=5"
set "T_DIR=ai-service"
set "T_CMD=.venv\Scripts\python.exe -m pytest -v --cov=main --cov-report=term"
set "T_NOM=Tests du service IA Python"
set "T_ISO=6.1 Aptitude fonctionnelle  /  6.7 Maintenabilite"
set "T_OUTIL=pytest + pytest-cov + FastAPI TestClient"
set "T_E1=Verifie le microservice d'intelligence artificielle :"
set "T_E2=- classification des e-mails : rendez-vous, urgence, tarif, administratif, spam"
set "T_E3=- detection des tentatives d'injection de prompt"
set "T_E4=- extraction de la date, de l'heure et du telephone"
set "T_E5=- contrat de l'API : codes HTTP et structure des reponses"
set "T_ATTENDU=17 passed  +  couverture TOTAL"
call :fiche || exit /b 0
pushd ai-service
"%PY%" -m pytest -v --cov=main --cov-report=term
call :resultat
popd
exit /b 0

:t6
call :raz
set "T_NUM=6"
set "T_DIR=quality"
set "T_CMD=npx newman run api\medilaw.postman_collection.json -r cli,htmlextra"
set "T_NOM=Tests API - contrat HTTP"
set "T_ISO=6.1 Aptitude fonctionnelle  /  6.3 Compatibilite"
set "T_OUTIL=Postman / Newman - collection quality\api\medilaw.postman_collection.json"
set "T_E1=Appelle l'API REST comme un client externe et verifie chaque reponse :"
set "T_E2=- codes HTTP 200, 201, 400, 401, 403, 404, 409 et structure JSON"
set "T_E3=- roles : un praticien n'accede pas a l'administration, un patient ne voit que ses RDV"
set "T_E4=- reservation, double reservation refusee, annulation, journal d'audit"
set "T_E5=Un rapport HTML s'ouvre a la fin dans le navigateur."
set "T_ATTENDU=tableau final : requests 46 / assertions 101 / failed 0"
call :fiche || exit /b 0
call :serveur || exit /b 0
pushd quality
call npx newman run api\medilaw.postman_collection.json -r cli,htmlextra --reporter-htmlextra-export reports\newman.html
call :resultat
if exist reports\newman.html start "" reports\newman.html
popd
exit /b 0

:t7
call :raz
set "T_NUM=7"
set "T_DIR=quality"
set "T_CMD=npx playwright test"
set "T_NOM=Tests E2E multi-navigateurs"
set "T_ISO=6.1 Aptitude fonctionnelle  /  6.3 Compatibilite  /  6.4 Facilite d'utilisation"
set "T_OUTIL=Playwright + axe-core - accessibilite WCAG 2.1"
set "T_E1=Simule un vrai utilisateur dans le navigateur, sur Chromium, Firefox et mobile :"
set "T_E2=- connexion, mauvais mot de passe, navigation dans tous les espaces"
set "T_E3=- un patient reserve, retrouve puis annule son rendez-vous"
set "T_E4=- accessibilite : aucune violation WCAG critique, navigation au clavier"
set "T_E5=Le rapport HTML Playwright s'ouvre a la fin."
set "T_ATTENDU=25 passed  /  2 skipped - audit d'accessibilite fait une seule fois"
call :fiche || exit /b 0
call :serveur || exit /b 0
pushd quality
call npx playwright test
call :resultat
start "" cmd /c "npx playwright show-report reports\e2e-html"
popd
exit /b 0

:t8
call :raz
set "T_NUM=8"
set "T_DIR=quality"
set "T_CMD=npx playwright test --headed --project=chromium"
set "T_NOM=Tests E2E avec navigateur visible"
set "T_ISO=6.1 Aptitude fonctionnelle  /  6.4 Facilite d'utilisation"
set "T_OUTIL=Playwright --headed - Chromium"
set "T_E1=Meme tests que le choix 7, mais le navigateur s'ouvre a l'ecran :"
set "T_E2=on voit les clics, la saisie des formulaires et la reservation en direct."
set "T_E3=Ideal pour la demonstration live pendant la soutenance."
set "T_ATTENDU=tous les tests en vert - passed"
call :fiche || exit /b 0
call :serveur || exit /b 0
pushd quality
call npx playwright test --headed --project=chromium
call :resultat
popd
exit /b 0

:t9
call :raz
set "T_NUM=9"
set "T_DIR=quality"
set "T_CMD=node perf\load-test.js"
set "T_NOM=Tests de performance"
set "T_ISO=6.2 Efficacite de performance"
set "T_OUTIL=autocannon - generateur de charge HTTP"
set "T_E1=Simule 20 utilisateurs simultanes pendant 15 s sur 7 scenarios - environ 2 min."
set "T_E2=Mesure pour chaque scenario : requetes/s, p50 et p97.5 - 97.5 pour cent des"
set "T_E3=requetes repondent en moins de ce temps."
set "T_E4=Exigence du cahier des charges : moins de 500 ms a 20 utilisateurs."
set "T_ATTENDU=Tous les scenarios respectent leur seuil"
call :fiche || exit /b 0
call :serveur || exit /b 0
pushd quality
node perf\load-test.js
call :resultat
popd
exit /b 0

:t10
call :raz
set "T_NUM=10"
set "T_DIR=quality"
set "T_CMD=node dast\security-probe.js"
set "T_NOM=Securite dynamique DAST"
set "T_ISO=6.6 Securite"
set "T_OUTIL=Sondes OWASP Top 10 - quality\dast\security-probe.js"
set "T_E1=Attaque l'application en marche pour verifier qu'elle se defend :"
set "T_E2=- A01 controle d'acces : IDOR, escalade de role, routes internes"
set "T_E3=- A02 / A07 jetons JWT falsifies, enumeration de comptes"
set "T_E4=- A03 injections NoSQL, A04 limitation de debit"
set "T_E5=- A05 en-tetes de securite, CORS, aucune fuite d'erreur interne"
set "T_ATTENDU=17/17 controles conformes"
call :fiche || exit /b 0
call :serveur || exit /b 0
pushd quality
node dast\security-probe.js
call :resultat
popd
exit /b 0

:t11
call :raz
set "T_NUM=11"
set "T_DIR=racine du projet"
set "T_CMD=npx --prefix quality eslint -c quality\eslint.config.js backend\src frontend\src"
set "T_NOM=Analyse statique JavaScript - SAST"
set "T_ISO=6.6 Securite  /  6.7 Maintenabilite"
set "T_OUTIL=ESLint 9 + eslint-plugin-security"
set "T_E1=Lit le code source sans l'executer, backend et frontend :"
set "T_E2=- securite : eval, expressions regulieres dangereuses ReDoS, injections"
set "T_E3=- maintenabilite : complexite des fonctions, profondeur, taille"
set "T_E4=Les erreurs bloquent ; les avertissements = dette technique a suivre."
set "T_ATTENDU=0 errors"
call :fiche || exit /b 0
call npx --prefix quality eslint -c quality\eslint.config.js backend\src frontend\src
call :resultat
exit /b 0

:t12
call :raz
set "T_NUM=12"
set "T_DIR=racine du projet"
set "T_CMD=ai-service\.venv\Scripts\python.exe -m bandit -r ai-service\main.py -ll"
set "T_NOM=Analyse statique Python - SAST"
set "T_ISO=6.6 Securite"
set "T_OUTIL=Bandit"
set "T_E1=Recherche les failles connues dans le code Python du service IA :"
set "T_E2=mots de passe en dur, ecoute sur toutes les interfaces, appels dangereux..."
set "T_E3=Seuls les problemes de severite moyenne ou haute sont affiches."
set "T_ATTENDU=No issues identified"
call :fiche || exit /b 0
"%PY%" -m bandit -r ai-service\main.py -ll
call :resultat
exit /b 0

:t13
call :raz
set "T_NUM=13"
set "T_DIR=backend, frontend, ai-service"
set "T_CMD=npm audit --omit=dev   puis   pip_audit -r requirements.txt"
set "T_NOM=Analyse des dependances - SCA"
set "T_ISO=6.6 Securite"
set "T_OUTIL=npm audit + pip-audit"
set "T_E1=Compare toutes les bibliotheques utilisees aux bases de vulnerabilites CVE :"
set "T_E2=- backend Node.js, frontend React, service IA Python"
set "T_E3=Necessite une connexion Internet."
set "T_ATTENDU=found 0 vulnerabilities x2  +  No known vulnerabilities found"
call :fiche || exit /b 0
set "SCA=0"
echo --- backend ---
pushd backend
call npm audit --omit=dev || set "SCA=1"
popd
echo --- frontend ---
pushd frontend
call npm audit --omit=dev || set "SCA=1"
popd
echo --- service IA ---
"%PY%" -m pip_audit -r ai-service\requirements.txt || set "SCA=1"
cmd /c exit !SCA!
call :resultat
exit /b 0

:t14
call :raz
set "T_NUM=14"
set "T_DIR=racine du projet"
set "T_CMD=npx --prefix quality jscpd backend\src frontend\src ai-service\main.py --threshold 10"
set "T_NOM=Duplication de code"
set "T_ISO=6.7 Maintenabilite"
set "T_OUTIL=jscpd"
set "T_E1=Detecte les blocs de code copies-colles dans le backend, le frontend et l'IA."
set "T_E2=Seuil : moins de 10 pour cent de lignes dupliquees."
set "T_ATTENDU=tableau final : ligne Total avec le pourcentage"
call :fiche || exit /b 0
call npx --prefix quality jscpd backend\src frontend\src ai-service\main.py --min-lines 8 --min-tokens 70 --threshold 10 --reporters console
call :resultat
exit /b 0

:t15
call :raz
set "T_NUM=15"
set "T_DIR=racine du projet"
set "T_CMD=docker compose config -q   puis   docker compose build"
set "T_NOM=Portabilite Docker + scan OWASP ZAP"
set "T_ISO=6.8 Portabilite  /  6.6 Securite"
set "T_OUTIL=Docker Compose + OWASP ZAP"
set "T_E1=Ces deux tests necessitent Docker Desktop."
set "T_E2=Regle d'or du cahier des charges : un outil non executable est documente,"
set "T_E3=jamais simule. Procedure complete : docs\COMMANDES_TESTS.md section 14."
set "T_ATTENDU=execute si Docker est installe, sinon marque NON EXECUTE"
call :fiche || exit /b 0
where docker >nul 2>&1 || (
  echo   Docker n'est pas installe sur ce poste : test NON EXECUTE.
  >>"%RESUME%" echo [NON EXECUTE] Test 15 - Portabilite Docker + OWASP ZAP - Docker absent
  exit /b 0
)
set "JWT_SECRET=qa-jwt-secret-0123456789-abcdefghijklmnop"
set "INTERNAL_API_KEY=qa-internal-key-0123456789"
docker compose config -q && docker compose build
call :resultat
exit /b 0

REM ============================== OUTILS ==============================

:raz
for %%v in (T_E1 T_E2 T_E3 T_E4 T_E5 T_E6 T_DIR T_CMD) do set "%%v="
exit /b 0

REM Affiche l'explication du test ; retourne 1 si l'utilisateur choisit Retour
:fiche
cls
echo ============================================================================
echo   TEST !T_NUM! : !T_NOM!
echo ============================================================================
echo   Caracteristique ISO 25010 : !T_ISO!
echo   Outil                     : !T_OUTIL!
echo   Dossier                   : !T_DIR!
echo   Commande                  : !T_CMD!
echo.
echo   Ce que verifie ce test :
for %%v in (T_E1 T_E2 T_E3 T_E4 T_E5 T_E6) do if defined %%v echo     !%%v!
echo.
echo   Resultat attendu : !T_ATTENDU!
echo ============================================================================
if "!MODE_TOUS!"=="1" (echo. & exit /b 0)
echo.
echo     L   Lancer ce test
echo     R   Retour au menu
echo.
set "REP="
set /p "REP=  Votre choix : "
if /i "!REP!"=="L" (echo. & exit /b 0)
exit /b 1

:resultat
set "RC=%ERRORLEVEL%"
if "!RC!"=="0" (set "VERDICT=OK    ") else (set "VERDICT=ECHEC ")
echo.
echo ----------------------------------------------------------------------------
echo   [!VERDICT!] Test !T_NUM! - !T_NOM!   - code de sortie !RC!
echo ----------------------------------------------------------------------------
>>"%RESUME%" echo [!VERDICT!] Test !T_NUM! - !T_NOM! - %DATE% %TIME:~0,8%
exit /b 0

:etat
curl -s -o nul -m 2 http://127.0.0.1:5050/health && (set "ETAT=DEMARRE - backend :5050, frontend :4173") || (set "ETAT=arrete - demarre automatiquement si besoin")
exit /b 0

REM MongoDB seul - tests 2, 3, 4
:mongo
curl -s -o nul -m 2 http://127.0.0.1:27017 && exit /b 0
call :serveur
exit /b !ERRORLEVEL!

REM Environnement complet : MongoDB + backend 5050 + frontend 4173
:serveur
curl -s -o nul -m 2 http://127.0.0.1:5050/health && curl -s -o nul -m 2 http://127.0.0.1:4173 && exit /b 0
echo   Demarrage de l'environnement de test dans la fenetre QA-STACK, environ 30 s...
start "QA-STACK" /min cmd /k "title QA-STACK & node quality\stack.js"
set "STACK_LANCE=1"
set /a ESSAI=0
:serveur_attente
set /a ESSAI+=1
if !ESSAI! gtr 90 (
  echo   [ERREUR] L'environnement ne demarre pas : voir la fenetre QA-STACK.
  exit /b 1
)
timeout /t 2 /nobreak >nul
curl -s -o nul -m 2 http://127.0.0.1:5050/health || goto serveur_attente
curl -s -o nul -m 2 http://127.0.0.1:4173 || goto serveur_attente
echo   Environnement pret.
exit /b 0

:arreter
taskkill /FI "WINDOWTITLE eq QA-STACK*" /T /F >nul 2>&1 && (echo   Environnement de test arrete.) || (echo   Aucun environnement de test en cours.)
set "STACK_LANCE=0"
exit /b 0

:installer
where node >nul 2>&1 || (echo [ERREUR] Node.js introuvable. & exit /b 1)
if not exist backend\node_modules (echo Installation backend... & call npm ci --prefix backend || exit /b 1)
if not exist frontend\node_modules (echo Installation frontend... & call npm ci --prefix frontend || exit /b 1)
if not exist quality\node_modules (
  echo Installation des outils de test...
  call npm ci --prefix quality || exit /b 1
  pushd quality
  call npx playwright install chromium firefox
  popd
)
if not exist "%PY%" (
  echo Installation de l'environnement Python du service IA...
  py -3.12 -m venv ai-service\.venv 2>nul || py -3.11 -m venv ai-service\.venv 2>nul || python -m venv ai-service\.venv || (echo [ERREUR] Python 3.11+ introuvable. & exit /b 1)
  "%PY%" -m pip install -q --upgrade pip
  "%PY%" -m pip install -q -r ai-service\requirements-dev.txt || exit /b 1
)
if not exist quality\reports mkdir quality\reports
exit /b 0
