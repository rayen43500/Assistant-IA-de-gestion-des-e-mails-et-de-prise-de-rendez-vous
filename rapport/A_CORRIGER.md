# Corrections : état au 14/12/2026

Le rapport (`rapport_pfe/`) décrit la version fusionnée du dépôt, mesurée le **14/12/2026**. Plus aucun passage n'est en orange (`\versionfinaletrue` dans `main.tex`). Si une affirmation n'est plus vraie, l'encadrer par `\acorriger{...}` et repasser à `\versionfinalefalse`.

## Dernières mesures réelles (14/12/2026, code fusionné)

- Scénarios fonctionnels : **120 / 121** (`tests_fonctionnels/results_v5_fusion_14-12-2026.json`) ; seul TEST-45 échoue (aucune boîte Gmail connectée). TEST-94 à 98 non exécutés (comptes réels requis), total 126.
- Campagne qualité (`node quality/run-all.js`) : 12 couches réussies sur 12. Backend **128 / 128** (couverture lignes 72,77 %), pytest **20 / 20** (81 %), ESLint 0 erreur (98 fichiers), jscpd 0,63 %, npm audit / pip-audit 0 vulnérabilité, Bandit 0 problème, Newman 101 / 101, Playwright 27 réussis et 2 ignorés, performance p97,5 142 ms (connexion 561 ms), sondes OWASP 17 / 17, ZAP 1 alerte et 0 de risque élevé, build Docker réussi.
- Preuves : `preuves/campagne_2026-12-14/` (copie de `quality/reports/`, régénéré à chaque campagne) et `preuves/campagne_2026-12-13/`.

**Après toute modification du code :** relancer `node quality/run-all.js` et `tests_fonctionnels/run_v5.mjs` (variables `SCEN_MONGO_URI` pour une base dédiée et `SCEN_AI_URL` pour le service d'analyse, port 8000 par défaut), copier `results5.json` en `tests_fonctionnels/results_v5_<date>.json`, mettre à jour `RESULTS` dans `rapport_pfe/outils/generer_tableaux.py`, lancer ce script depuis `rapport_pfe/`, puis reporter les chiffres dans le chapitre 6 et la conclusion.

## Corrigé dans le code (13 et 14/12/2026)

| Point | Correction | Scénarios |
|---|---|---|
| Doubles réservations | Index créés à la connexion (`config/db.js`) et verrou par praticien et par jour (`services/slotLock.js`) | TEST-52, 53 |
| Webhook Gmail en erreur 500 | Date convertie et contrôlée, 400 si la notification est mal formée, plus de rattachement au « premier cabinet » | TEST-40 à 46 |
| Webhook Gmail non authentifié | `gmailWebhookAuth` : clé interne ou `?token=GMAIL_WEBHOOK_TOKEN` (abonnement Pub/Sub) | TEST-47 |
| Urgence « inconscient », « perdu connaissance », « ne réagit plus » | Ajout aux signes vitaux de l'API et du service Python | TEST-30 |
| Résumé quotidien public | `GET /api/ai/daily-summary` : jeton, ou clé interne avec l'identifiant du cabinet | TEST-82 |
| WhatsApp non vérifié | Vérification auprès de Meta avant `CONNECTED`, motif du refus enregistré (`services/whatsappService.js`) | TEST-90 |
| Alerte WhatsApp simulée | Envoi réel au numéro d'escalade du cabinet | TEST-94 (compte réel) |
| Assistant documentaire | Question hors documents signalée comme telle | TEST-121 |
| `/metrics` du service IA | Ajouté | TEST-125 |
| Métriques d'évaluation fictives | `/api/ai/evaluate-metrics` mesure le moteur à règles sur 47 messages : exactitude 0,787, F1 macro 0,828 | — |
| Autonomie et seuil ignorés | Appliqués par le routeur, réglés par cabinet | — |
| Fils de conversation et recherche d'e-mails | Fil lisible sans connexion fermé ; texte cherché littéralement | TEST-32 |
| Vulnérabilités du pilote MongoDB | Passage à Mongoose 9 | — |
| Secrets Docker | Clés et mot de passe Grafana obligatoires (`.env.example`) | — |
| Grafana | Source de données et tableau de bord fournis (`monitoring/grafana/`) | — |

## Changement de comportement à connaître

Le mode de réponse est désormais **propre à chaque cabinet** et vaut **validation humaine par défaut** (cahier des charges). Un cabinet qui doit répondre automatiquement doit choisir « Réponses automatiques » dans Paramètres. La consigne d'urgence vitale part toujours immédiatement.

## Reste à faire

| Point | Action | Passage du rapport |
|---|---|---|
| Comptes réels | Connecter une boîte Gmail et un compte WhatsApp de test, puis exécuter TEST-45 et TEST-94 à 98 | chap. 4, 5, conclusion |
| Pipeline | Régulariser le compte GitHub (facturation) | chap. 6, US6.3 |
| Déploiement | Redéployer sur Render (secrets déclarés dans `render.yaml`) | chap. 6, US6.4 |
| Docker | Vérifier `docker compose up` avec un `.env` rempli (seul le build est vérifié) | chap. 6 |
| Captures | Refaire `r3_parametres.png` (curseur de seuil absent) ; ajouter une capture de Grafana | chap. 6 |

## Incident du 14/12/2026

La première exécution du script de scénarios v5 a lancé le backend sur le dossier `backend/data` réel. La lecture de la boîte Gmail centrale a traité 2 e-mails réels (08:50 et 08:55 UTC) et leur a répondu (demande de précision) ; S2-17 a pu envoyer une réponse à une adresse de test. Le script utilise désormais un dossier de données temporaire, `GMAIL_POLLING_DISABLED` et `EMAIL_SENDING_DISABLED`.

## Captures

- n8n : `N8N_URL=... N8N_EMAIL=... N8N_PASSWORD=... node rapport/rapport_pfe/outils/captures_n8n.mjs --scenarios` (base de démonstration ; le script crée des rendez-vous).
- Supervision : `node rapport/rapport_pfe/outils/captures_qualite.mjs`.
- Interface : `node rapport/rapport_pfe/outils/captures.mjs`.
