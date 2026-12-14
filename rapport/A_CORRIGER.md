# Corrections : état au 14/12/2026

Chaque affirmation du rapport (`rapport_pfe/`) pas encore vérifiée est encadrée par `\acorriger{...}` et s'affiche **en orange** dans le PDF. Passer `\versionfinaletrue` dans `main.tex` uniquement quand plus rien n'est orange.

Dernières mesures réelles : scénarios fonctionnels **109 / 121** (campagne v5 du 14/12/2026, `tests_fonctionnels/results_v5_14-12-2026.json`, + 5 scénarios avec comptes réels non exécutés). Campagne qualité du 13/12 : backend 79 / 79 (couverture lignes 69,74 %), pytest 17 / 17, Newman 101 / 101, Playwright 25 réussis, DAST 17 / 17, npm audit : 2 alertes critiques (mongoose).

## Corrigé dans le code le 14/12/2026 (après la campagne v5, à confirmer par réexécution)

| Point | Correction | Scénarios |
|---|---|---|
| Doubles réservations | Index créés explicitement à la connexion (`ensureIndexes`, `config/db.js`) + verrou par praticien et par jour (`services/slotLock.js`) dans la création praticien, la réservation publique et la confirmation par e-mail | TEST-52, 53 |
| Webhook Gmail en erreur 500 | Date convertie (`parseDateFromText`) et contrôlée (`computeDaySlots`), 400 si notification mal formée, plus de rattachement au « premier cabinet » | TEST-40 à 46 |
| Webhook Gmail non authentifié | `gmailWebhookAuth` : clé interne ou `?token=GMAIL_WEBHOOK_TOKEN` (abonnement Pub/Sub) | TEST-47 (réussi le 14/12) |
| Urgence « inconscient » | Ajout à `VITAL_EMERGENCY_RE`, `VITAL_AI_KEYWORDS`, service Python et réplique JS | TEST-30 (réussi le 14/12) |
| Résumé quotidien public | `GET /api/ai/daily-summary` protégé, limité au cabinet du jeton | TEST-82 |
| WhatsApp non vérifié | Vérification auprès de l'API WhatsApp Cloud de Meta avant `CONNECTED` (`services/whatsappService.js`) | TEST-90 |
| Alerte WhatsApp simulée | Envoi réel par l'API WhatsApp Cloud au numéro d'escalade du cabinet (ou téléphone d'astreinte) ; workflow 4 transmet `emailId` | TEST-94 (compte réel) |
| Assistant documentaire | Un passage retenu par le seul synonyme d'un mot interrogatif (prix -> tarif) est écarté | TEST-121 |
| `/metrics` du service IA | Ajouté (FastAPI et réplique JS) | TEST-125 |
| Métriques d'évaluation fictives | `/api/ai/evaluate-metrics` mesure le moteur à règles sur les 47 messages (`ai-service/dataset.py`) : exactitude 0,787, F1 macro 0,828 | — |
| Autonomie et seuil ignorés | Appliqués par le routeur (`applyAutonomyPolicy`) ; mode et seuil **par cabinet** (`/api/integrations/ai-settings`, curseur de seuil dans Paramètres) | — |
| Secrets Docker | Plus de mot de passe en clair ; `ENCRYPTION_MASTER_KEY`, `N8N_ENCRYPTION_KEY`, `GRAFANA_ADMIN_PASSWORD` obligatoires (`.env.example`) ; API refusée en production sans clé de chiffrement | — |
| Grafana | Source de données et tableau de bord fournis (`monitoring/grafana/`) | — |
| Divers | Inscription d'un cabinet juridique (`JURIDIQUE`), libellés du service IA alignés sur le moteur à règles, SAMU 190 / Protection civile 198 (et non « 15 »), `queryKnowledgeRAG` supprimé | — |

Déjà vrai dans le code (orange retiré) : rappel non marqué si l'envoi échoue, agenda modifiable depuis l'interface, espace patient relié à l'API, gestion des comptes par l'administrateur du cabinet.

## Changement de comportement à connaître

Le mode de réponse est désormais **propre à chaque cabinet** et vaut **validation humaine par défaut** (cahier des charges). Un cabinet qui doit répondre automatiquement doit choisir « Réponses automatiques » dans Paramètres. La consigne d'urgence vitale part toujours immédiatement.

## Reste à faire

| Point | Action | Orange dans le rapport |
|---|---|---|
| Espace disque | Le disque C: n'a plus qu'environ 100 Mo libres : MongoDB refuse alors de créer les index (minimum 500 Mo). Libérer de l'espace, sinon la protection par index ne s'applique pas localement | — |
| Réexécution | `node rapport/tests_fonctionnels/run_v5.mjs` (service IA Python sur le port 8000 ; base MongoDB dédiée, aucun accès à la vraie boîte Gmail), copier `results5.json` en `results_v5_<date>.json`, mettre à jour `RESULTS` dans `outils/generer_tableaux.py`, lancer `ai-service/.venv/Scripts/python.exe -I outils/generer_tableaux.py`, puis retirer les orange « à réexécuter » | chap. 4, 5, 6, conclusion |
| Comptes réels | Exécuter TEST-94 à 98 avec de vrais comptes Google et WhatsApp de test | chap. 5, tableau S4 |
| Couverture | Repasser au-dessus de 70 % des lignes (69,74 % le 13/12) | chap. 6 |
| Pipeline | Régulariser le compte GitHub (facturation) | chap. 6, US6.3 |
| Déploiement | Redéployer sur Render (secrets déclarés dans `render.yaml`) | chap. 6, US6.4 |
| Docker | Vérifier `docker compose up` avec un `.env` rempli | chap. 6 |
| npm audit | Passer à Mongoose 9 (version majeure) | — (décrit au chap. 6) |

## Incident du 14/12/2026

La première exécution du script de scénarios v5 a lancé le backend sur le dossier `backend/data` réel. La lecture de la boîte Gmail centrale a traité 2 e-mails réels de rayen.3sig@gmail.com (« rendez vous », 08:50 et 08:55 UTC) et leur a répondu (demande de précision) ; S2-17 a pu envoyer une réponse à lina@x.tn. Le script utilise désormais un dossier de données temporaire, `GMAIL_POLLING_DISABLED` et `EMAIL_SENDING_DISABLED`.

## Captures

- n8n : `N8N_URL=... N8N_EMAIL=... N8N_PASSWORD=... node rapport/rapport_pfe/outils/captures_n8n.mjs --scenarios` (base de démonstration ; le script crée des rendez-vous).
- Supervision : `node rapport/rapport_pfe/outils/captures_qualite.mjs`.
- Interface : `node rapport/rapport_pfe/outils/captures.mjs`. La capture des Paramètres (`r3_parametres.png`) ne montre pas encore le curseur de seuil ajouté le 14/12 : la refaire.
