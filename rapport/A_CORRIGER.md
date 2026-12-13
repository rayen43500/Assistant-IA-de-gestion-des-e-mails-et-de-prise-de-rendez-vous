# Corrections à réaliser avant la remise du rapport

Le rapport (`rapport_pfe/`) décrit la version du dépôt du **30/11/2026 (commit 7f53d72)**, mesurée le **30/11/2026**.
Chaque affirmation pas encore vraie dans le code est encadrée par `\acorriger{...}` et s'affiche **en orange** dans le PDF.
Version destinée au groupe (avec ordre de priorité) : `A_CORRIGER_groupe.txt`.

**Procédure de fin :**
1. Corriger chaque point ci-dessous dans le dépôt.
2. Réexécuter :
   - `node quality/run-all.js` (campagne qualité de l'équipe ; au minimum `unit python lint dup sca sast`) ;
   - `tests_fonctionnels/run_v4.mjs` (scénarios du rapport, service IA lancé sur le port 8000, clé interne fournie par le script ; il crée lui-même un compte ADMIN pour les intégrations).
3. Copier le nouveau `results4.json` dans `tests_fonctionnels/results_v4_<date>.json`, mettre à jour `RESULTS` dans `rapport_pfe/outils/generer_tableaux.py`, puis lancer `python outils/generer_tableaux.py` depuis `rapport_pfe/`. Les numéros TEST-xx cités dans le texte sont dans `chapitres/generes/numeros_tests.json`.
4. Retirer `\acorriger{}` des points devenus vrais (chiffres du tableau des couches et du bilan au chapitre 6 compris). Passer `\versionfinaletrue` dans `main.tex` uniquement quand plus rien n'est orange.

Tant qu'un point n'est pas réellement corrigé, le texte du rapport doit être ajusté plutôt que de rester inexact.

Résultats réels au 30/11/2026 : backend **79 / 79** (couverture lignes **69,75 %**, sous le seuil de 70 %), pytest **17 / 17**, ESLint 0 erreur (95 fichiers, 45 avertissements), jscpd 0,64 %, npm audit / pip-audit 0 vulnérabilité, Bandit 0 problème, scénarios fonctionnels **107 / 121** (+ 5 avec comptes réels non exécutés, total 126). CI GitHub : jobs jamais démarrés (compte bloqué pour facturation).

## Passages en orange et correction attendue

| Chapitre | Passage | Correction dans le code | Test |
|---|---|---|---|
| 1, 5 | Protection contre les doubles réservations, index uniques créés en base | Créer les index au démarrage (`Appointment.syncIndexes()` après connexion ; `bufferCommands: false` empêche l'auto-index) | TEST-52, 53 |
| 4 | Urgence « inconscient » escaladée | Ajouter « inconscient », « perdu connaissance » à `VITAL_EMERGENCY_RE` / `VITAL_AI_KEYWORDS` | TEST-30 |
| 4 | Routage par boîte Gmail de praticien, notifications authentifiées | Corriger l'erreur 500 (`toLowerCase` sur `undefined`) et vérifier l'authenticité du webhook | TEST-40 à 43, 45 à 47 |
| 5 | Résumé quotidien authentifié | Protéger `GET /api/ai/daily-summary` | TEST-82 |
| 5 | WhatsApp vérifié auprès de Meta | Appel de vérification avant `CONNECTED` | TEST-90 |
| 5 | Rappel non marqué si l'envoi échoue | `send-reminder` : ne poser `reminderSent24h` que si Gmail a envoyé | — |
| 5 | Scénarios avec vrais comptes Google / WhatsApp | Exécuter et capturer | TEST-94 à 98 |
| 1, 5 | Agenda modifiable depuis l'interface | Vérifier `MedicalAvailabilityView` ↔ `/api/schedule/me` | — |
| 6 | Question hors documents signalée comme telle | `ragService.js` : ne pas retenir un passage sur un seul synonyme (prix → tarif) | TEST-121 |
| 6 | Couverture des lignes (69,8 % en orange) | Ajouter des tests backend pour repasser au-dessus de 70 % | couche `unit` |
| 6 | Niveau d'autonomie et seuil pris en compte | Les utiliser dans le routeur central (ou retirer le passage) | — |
| 6 | Métriques d'évaluation réelles | `/api/ai/evaluate-metrics` et `train_model.py` : valeurs mesurées | — |
| 6 | `/metrics` du service IA, Grafana fourni | Ajouter l'endpoint et le tableau de bord | TEST-125 |
| 6 | Secrets n8n / Grafana / clé de chiffrement externes | Retirer les valeurs en clair et par défaut de `docker-compose.yml` | — |
| 6 | Pipeline exécuté avec succès | Régulariser le compte GitHub | — |
| 6 | Service IA et frontend déployés, `/health` répond | Redéployer sur Render | — |
| 2, backlog | 22 user stories en orange | Vérifier chacune après les corrections ci-dessus | — |

## Corrigé depuis le 29/11 (orange retiré)
- Assistant fondé sur les documents du cabinet (nouveau `ragService`, BM25) : US5.1 à US5.3, TEST-99 à 104.
- Déplacement de rendez-vous (l'ancien RDV est annulé) : US3.5, test backend.

## Autres défauts (sans passage dans le rapport)
- Inscription d'un cabinet juridique : `auth.js` utilise encore `LEGAL`, le modèle `Clinic` attend `JURIDIQUE` (corrigé seulement dans `admin.js`).
- Mode de réponse `auto` / `hitl` global à la plateforme (pas par cabinet).
- Le service IA annonce des modèles inexistants (DistilBERT, Llama3, « Deep Learning ») : aligner sur le moteur à règles.
- Seuil de confiance affiché « 0.88% » dans les paramètres.
- `/api/ai/rag-query` et `queryKnowledgeRAG` ne sont plus utilisés.
- Stripe et PayPal décrits dans le rapport mais non exécutés automatiquement (clés de test nécessaires).

## Captures d'écran (mise à jour du 13/12/2026)
- 24 captures régénérées automatiquement : `node rapport/rapport_pfe/outils/captures.mjs` (application lancée avec `npm start`). Relancer le script après toute modification de l'interface.
- Restent à faire à la main (cadre rouge « Figure à ajouter » dans le PDF) :
  - `images/r2_n8n_ingestion.png` : éditeur n8n (http://localhost:5678, connexion avec le compte propriétaire n8n), workflow « Ingestion e-mail » ouvert ;
  - `images/r3_grafana.png` : tableau de bord Grafana (pile Docker : `demarrer-docker.bat`, puis http://localhost:3000) ;
  - `images/r3_ci.png` : onglet « Actions » de GitHub avec une exécution réussie (après régularisation du compte GitHub).

## Diagrammes de conception
- Prompts prêts à l'emploi (un par diagramme, 29 au total) : `PROMPTS_CONCEPTION.md`, régénérable avec `node rapport/rapport_pfe/outils/generer_prompts.mjs`.
- Images attendues dans `rapport_pfe/images/conception/` sous les noms indiqués dans le sommaire du fichier.
