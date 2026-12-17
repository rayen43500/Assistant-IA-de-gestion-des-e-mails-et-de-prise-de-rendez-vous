# MediLawAI : points manquants avant le dépôt final

Analyse du 14/12/2026, faite sur la branche `main` de GitHub (commit `dabea38`).
Cocher chaque case une fois le point traité.

**État général :** la structure du rapport est complète (119 pages après allègement : 97 pages de texte, webographie et 2 annexes). Les 12 couches de tests qualité sont réussies et 120 scénarios fonctionnels sur 121 passent. Il reste des affirmations inexactes, des preuves à ajouter et des documents périmés.

**Ordre conseillé :** partie 1, puis 2, puis 3, puis 4.

---

## 1. À corriger avant le dépôt (urgent)

- [ ] **Déploiement Render.** L'adresse `https://stage-cqe9.onrender.com` n'héberge pas MediLawAI : `/api/health` répond « Solid'Aid API », une autre application, et `/health` répond 404.
  - Passage concerné : chapitre 6, « Déploiement » (« L'API est déployée sur Render »).
  - Rapport corrigé : il parle maintenant d'un déploiement configuré. Reste l'adresse dans les documents ci-dessous.
  - Corriger aussi l'adresse dans `frontend/.env.example`, `COMMENT_ACTIVER_LE_PROJET.md`, `ARCHITECTURE_GLOBALE_ET_GUIDE_TECHNIQUE.md` et `RESUME_DU_PROJET_ET_ACTEURS.md`.
- [x] **Conclusion du chapitre 6.** Elle dit « intégrée en continu, déployée ». Le pipeline GitHub Actions échoue encore : les tâches ne démarrent pas, car le compte est bloqué pour facturation.
  - À faire : débloquer le compte, ou nuancer la phrase.
- [x] **Édition de la norme ISO 25010.** La webographie cite l'édition 2023, qui compte 9 caractéristiques. Le rapport en utilise 8, celles de l'édition 2011.
  - À faire : citer ISO/IEC 25010:2011 dans `webographie.tex`.
- [ ] **Précision annoncée à plus de 94 %.** Le `README.md`, le guide d'architecture et le guide d'activation donnent cette valeur. Le rapport mesure 78,7 % d'exactitude et 82,8 % de F1. Cela contredit la règle « aucun résultat simulé ».
  - À faire : mettre les valeurs mesurées.
- [ ] **Guide d'installation périmé** (`COMMENT_ACTIVER_LE_PROJET.md`). C'est un livrable demandé.
  - Le fichier `.env` racine, obligatoire pour Docker, n'est pas mentionné.
  - Le compte administrateur est faux : `admin@cabinet-ai.tn` au lieu de `admin@medilaw.ai`.
  - Le rôle « Secrétaire » n'existe plus.
  - Seuls 4 workflows n8n sur 6 sont importés.
  - Il annonce 5 tests backend au lieu de 128.
  - Les identifiants n8n indiqués ne sont plus valables : le compte se crée au premier lancement.
  - À faire : le réécrire, puis le tester sur une machine vierge.

---

## 2. Manques par rapport à la grille du professeur (ISO 25010)

- [x] **Matrice de traçabilité** (exigence, test, outil, résultat). Le tableau du chapitre 6 ne donne ni les tests ni les outils précis. La matrice de `docs/QUALITE_ISO25010.md` est plus complète, mais n'a pas de résultats.
- [ ] **Rapport de conformité.** `docs/QUALITE_ISO25010.md` renvoie à un « §6 Rapport de conformité » qui n'existe pas.
- [x] **Règles métier.** Les 8 règles (RM-01 à RM-08) sont citées en une seule phrase au chapitre 6. Ajouter un tableau règle, implémentation, test.
- [ ] **Une preuve par caractéristique.** Seul Playwright a une capture. Il en manque pour :
  - [ ] la performance (autocannon)
  - [ ] la sécurité (ZAP, sondes OWASP)
  - [ ] la fiabilité
  - [ ] la maintenabilité (couverture, ESLint)
  - [ ] la portabilité (Docker)
- [ ] **Démonstration en direct.** Préparer au moins 2 couches de test, par exemple les tests unitaires et Newman.

---

## 3. Captures et diagrammes

### Captures à refaire

- [ ] **Figure 6.7, Paramètres de l'assistant :** elle montre « Mode automatique », alors que le rapport annonce la validation humaine par défaut. Le curseur de seuil n'apparaît pas.
  - Avant de la refaire, retirer « (recommandé) » du choix « Réponses automatiques » dans `EnterpriseSettingsView.tsx`.
- [ ] **Figure 5.13, Espace patient :** elle est vide et prise en « Invité, sans compte ».

### Captures à ajouter

| Fait | Chapitre | Capture | Remarque |
|---|---|---|---|
| [x] | 6 | Tableau de bord Grafana | US6.5, prioritaire |
| [x] | 6 | Conteneurs Docker en marche | US6.2 |
| [ ] | 6 | Résumé de la campagne qualité ou rapport ZAP | Preuve ISO 25010 |
| [ ] | 4 | Page Statistiques | US2.9 |
| [ ] | 5 | « Mes rendez-vous » et notifications du patient | US3.10 |
| [ ] | 4 | Gestion des comptes | US1.7, voir la partie 4 |
| [ ] | 6 | Pipeline GitHub Actions réussi | Bloqué par la facturation GitHub |
| [ ] | 6 | API MediLawAI en ligne sur Render | Bloqué jusqu'au redéploiement |
| [ ] | 5 | Gmail, Calendar et WhatsApp connectés | Demande de vrais comptes |

Ne jamais simuler une capture qui dépend d'un compte externe.

### Diagrammes à ajouter

- [ ] Séquence : Souscrire et payer un abonnement (chapitre 6), prioritaire
- [ ] Séquence : Paramétrer l'assistant (chapitre 6)
- [ ] Séquence : Consulter les e-mails analysés (chapitre 4)
- [ ] Séquence : Consulter les créneaux disponibles (chapitre 5)
- [ ] Cas d'utilisation du Sprint 6 (chapitre 6)
- [ ] Déploiement UML des sept conteneurs (chapitre 6)

---

## 4. Dans l'application

- [ ] **Mot de passe public.** Si la base est vide au démarrage, même en production, le serveur crée un super-administrateur avec `Password123!`. Ce mot de passe est visible dans le dépôt public (`backend/src/config/seed.js`).
  - À faire : désactiver ces comptes en production, ou lire le mot de passe dans une variable d'environnement.
- [ ] **Gestion des comptes du cabinet (US1.7).** L'API existe, mais aucun écran n'a été trouvé pour l'administrateur de cabinet.
  - À faire : ajouter l'écran, ou préciser « côté API » dans le rapport.
- [ ] **Chiffres inventés.** L'ancien écran `SuperAdminPlatformView.tsx` affiche « 7,150 e-mails » et « 94.2 % ».
  - À faire : supprimer cet écran.
- [ ] **Accessibilité.** Un défaut de contraste de niveau « sérieux » reste sur l'accueil et sur l'espace praticien.
- [x] **Docker.** `docker compose up` vérifié le 14 décembre avec un `.env` rempli : les sept conteneurs démarrent et répondent.
- [ ] **TEST-45.** Il échoue : l'envoi d'une réponse demande une vraie boîte Gmail connectée.
- [ ] **TEST-94 à TEST-98.** Ils ne sont pas exécutés : ils demandent de vrais comptes Google et WhatsApp.

**Fonctions partielles déjà signalées au chapitre 1** (aucune correction nécessaire) : IA générative, gestion des consentements, synchronisation des modifications et annulations vers Google Calendar, paiement réel.

---

## 5. Ce qui dépend de l'équipe

- [ ] Débloquer la facturation du compte GitHub
- [ ] Redéployer l'API sur Render
- [ ] Fournir un compte Gmail et un compte WhatsApp de test
- [ ] Nommer le Product Owner et le Scrum Master (chapitre 1)
- [ ] Mettre à jour le dossier local sur la branche `main`

---

## 6. Après les corrections

- [ ] Si le code a changé, relancer `node quality/run-all.js` et les scénarios fonctionnels, puis reporter les nouveaux chiffres au chapitre 6 et dans la conclusion
- [ ] Recompiler le PDF (3 passes) et vérifier les figures, les tableaux et les renvois
- [ ] Relire le PDF en entier avant le dépôt
