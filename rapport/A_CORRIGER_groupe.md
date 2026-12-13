# MediLawAI : ce qu'il reste à corriger dans le code avant la remise du rapport

Le rapport présente ces fonctionnalités comme terminées ; elles apparaissent **en orange** dans le PDF.
Aujourd'hui, **91 des 111 scénarios de test réussissent** : 15 échouent et 5 n'ont pas pu être lancés faute de comptes de test (mesures du 17/11/2026, commit `3d2b509`).
Tout ce qui ne sera pas corrigé devra être reformulé dans le rapport.

Suivi (responsable et statut) : document partagé « Rapport MediLawAI – ce qui manque »
https://claude.ai/artifact/MHAu2JCWrEeHBwgwN1BmHP

## 🔴 Priorité haute : sécurité et déploiement

1. Inscription : le rôle doit être fixé par le serveur. Aujourd'hui, n'importe qui peut s'inscrire en `SUPER_ADMIN` (TEST-15).
2. Frontend, `useAppStore` login/register : supprimer le « mode secours démo », qui ouvre une session avec n'importe quel mot de passe, et afficher l'erreur renvoyée par l'API.
3. Ajouter une clé partagée sur `POST /api/emails/ingest` et vérifier les notifications sur `POST /api/webhooks/google/gmail` (TEST-38, 47).
4. Ajouter une clé partagée API / n8n sur `reminders-due`, `reminder-sent`, `sync-calendar` et `daily-summary`, plus l'en-tête correspondant dans les workflows (TEST-81).
5. `POST /api/appointments` : le contrôle de conflit doit inclure le praticien (TEST-58).
6. Réservation publique : refuser les créneaux hors horaires, le dimanche, pendant les pauses et les congés (TEST-73, 74).
7. CI : régulariser le compte GitHub (les jobs sont bloqués pour un problème de facturation) et retirer `|| true` pour que les tests bloquent le pipeline.
8. Render : l'URL répond « Cannot GET /health ». Redéployer l'API, déployer le service IA et le frontend, et configurer `AI_SERVICE_URL`.
9. Sortir les secrets de `docker-compose.yml` (JWT_SECRET, mots de passe n8n et Grafana).

## 🟠 Priorité moyenne

10. Inscription : rendre le nom de cabinet obligatoire et refuser la connexion des comptes `INACTIVE` (TEST-14, 16).
11. Service IA : classer « tarif d'une consultation » en `PRICING` et reconnaître les numéros écrits avec des espaces (TEST-21, 26 et 2 tests pytest).
12. Routage Gmail : convertir « demain » ou « jeudi » en date avant le calcul des créneaux (TEST-42 : aujourd'hui, aucun créneau n'est proposé).
13. `POST /api/emails/:id/approve` : envoyer réellement la réponse via l'API Gmail.
14. Créer l'API de l'agenda interne (horaires, pauses, congés) et la relier à `MedicalAvailabilityView`.
15. WhatsApp : vérifier les identifiants auprès de Meta avant de passer à l'état CONNECTED (TEST-89).
16. Appeler le webhook `emergency-alert` (workflow 4) quand un e-mail est classé urgence.
17. Faire de vrais tests avec des comptes de test : workflows n8n, OAuth Google, réservation avec Google connecté (TEST-92 à 96). Vérifier aussi le nœud `itemLists` du workflow de rappel, et faire les captures.
18. `POST /api/knowledge/ask` : utiliser les documents du cabinet au lieu des 3 documents de démonstration (TEST-100).
19. `/api/ai/evaluate-metrics` renvoie une constante (94,2 %), et `train_model.py` affiche « > 90 % validé » alors que l'exactitude réelle est de 25 %. Renvoyer et afficher les vraies valeurs.

## 🟢 Priorité basse : écrans à relier à l'API

20. Espace super-admin.
21. Tableau de bord des e-mails, relié à `/api/emails/stats`.
22. Espace patient.
23. Synchronisation Google Calendar des rendez-vous créés par le praticien (pas seulement des réservations publiques).
24. Écrans base de connaissances, paramètres de l'assistant et journal d'audit.
25. Endpoint `/metrics` sur le service IA, et tableau de bord Grafana dans le dépôt (TEST-108).

## Après les corrections

- Mettre à jour le statut de chaque point dans le document partagé.
- Quand tout est fini : relancer les tests (`tests_fonctionnels/run_v2.mjs`, `npm test`, `pytest`). Le rapport est ensuite mis à jour avec les vrais résultats.

Les priorités sont une proposition ; l'équipe peut les modifier.
