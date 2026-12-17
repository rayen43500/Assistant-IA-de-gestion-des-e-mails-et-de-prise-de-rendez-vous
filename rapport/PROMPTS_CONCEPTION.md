# Prompts pour les diagrammes de conception du rapport

Ce fichier contient **un prompt par diagramme** du rapport (29 au total). Chaque prompt reprend le contenu exact du diagramme actuellement dessiné dans le rapport (classes et attributs, acteurs, cas d'utilisation, messages des séquences), pour que le diagramme refait soit cohérent avec le texte du rapport.

## Comment l'utiliser

1. Copiez un prompt dans l'outil de votre choix (ChatGPT, Claude, Gemini…). Il demande du **code PlantUML**.
2. Collez le code obtenu dans https://www.plantuml.com/plantuml (ou l'extension PlantUML de VS Code, ou draw.io → Arrange → Insert → Advanced → PlantUML) et exportez en **PNG** (ou dessinez-le dans draw.io / StarUML à partir de la liste des éléments).
3. Enregistrez l'image **sous le nom indiqué** dans `rapport/rapport_pfe/images/conception/`.
4. Envoyez-moi les images : je remplace le dessin TikZ par l'image dans le bon chapitre, au bon endroit, avec la même légende.

> Vérifiez toujours que le diagramme produit contient **tous** les éléments listés et **rien d'inventé** (pas de classe, d'attribut ou de message absent de la liste).

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.

## Sommaire

| N° | Chapitre | Diagramme | Fichier à produire |
|---|---|---|---|
| 1 | 1 | Principe général de fonctionnement de la solution proposée | `images/conception/01_principe_general_de_fonctionnement_de_la_solution_proposee.png` |
| 2 | 2 | Diagramme de cas d'utilisation global | `images/conception/02_diagramme_de_cas_dutilisation_global.png` |
| 3 | 2 | Diagramme de classes global | `images/conception/03_diagramme_de_classes_global.png` |
| 4 | 3 | Architecture technique de la solution | `images/conception/04_architecture_technique_de_la_solution.png` |
| 5 | 4 | Diagramme de classes du Sprint 1 | `images/conception/05_diagramme_de_classes_du_sprint_1.png` |
| 6 | 4 | Flux d'authentification et de contrôle des accès | `images/conception/06_flux_dauthentification_et_de_controle_des_acces.png` |
| 7 | 4 | Diagramme de cas d'utilisation du Sprint 1 | `images/conception/07_diagramme_de_cas_dutilisation_du_sprint_1.png` |
| 8 | 4 | Diagramme de séquence du cas d'utilisation « S'inscrire et créer son cabinet » | `images/conception/08_diagramme_de_sequence_du_cas_dutilisation_sinscrire_et_creer.png` |
| 9 | 4 | Diagramme de séquence du cas d'utilisation « S'authentifier » | `images/conception/09_diagramme_de_sequence_du_cas_dutilisation_sauthentifier.png` |
| 10 | 4 | Diagramme de séquence du cas d'utilisation « Accéder aux fonctionnalités réservées à son rôle » | `images/conception/10_diagramme_de_sequence_du_cas_dutilisation_acceder_aux_foncti.png` |
| 11 | 4 | Diagramme de classes du Sprint 2 | `images/conception/11_diagramme_de_classes_du_sprint_2.png` |
| 12 | 4 | Étapes de l'analyse d'un e-mail | `images/conception/12_etapes_de_lanalyse_dun_e_mail.png` |
| 13 | 4 | Diagramme de cas d'utilisation du Sprint 2 | `images/conception/13_diagramme_de_cas_dutilisation_du_sprint_2.png` |
| 14 | 4 | Diagramme de séquence du cas d'utilisation « Router un e-mail reçu vers son praticien » | `images/conception/14_diagramme_de_sequence_du_cas_dutilisation_router_un_e_mail_r.png` |
| 15 | 4 | Diagramme de séquence du cas d'utilisation « Approuver ou modifier un brouillon » | `images/conception/15_diagramme_de_sequence_du_cas_dutilisation_approuver_ou_modif.png` |
| 16 | 5 | Diagramme de classes du Sprint 3 | `images/conception/16_diagramme_de_classes_du_sprint_3.png` |
| 17 | 5 | Diagramme de cas d'utilisation du Sprint 3 | `images/conception/17_diagramme_de_cas_dutilisation_du_sprint_3.png` |
| 18 | 5 | Diagramme de séquence du cas d'utilisation « Réserver sans compte » | `images/conception/18_diagramme_de_sequence_du_cas_dutilisation_reserver_sans_comp.png` |
| 19 | 5 | Diagramme de séquence du cas d'utilisation « Créer un rendez-vous » | `images/conception/19_diagramme_de_sequence_du_cas_dutilisation_creer_un_rendez_vo.png` |
| 20 | 5 | Diagramme de séquence de la connexion du compte Google du cabinet | `images/conception/20_diagramme_de_sequence_de_la_connexion_du_compte_google_du_ca.png` |
| 21 | 5 | Workflow d'ingestion d'un e-mail externe | `images/conception/21_workflow_dingestion_dun_e_mail_externe.png` |
| 22 | 5 | Workflow de rappel des rendez-vous la veille | `images/conception/22_workflow_de_rappel_des_rendez_vous_la_veille.png` |
| 23 | 5 | Diagramme de cas d'utilisation du Sprint 4 | `images/conception/23_diagramme_de_cas_dutilisation_du_sprint_4.png` |
| 24 | 5 | Diagramme de séquence du cas d'utilisation « Envoyer les rappels de la veille » | `images/conception/24_diagramme_de_sequence_du_cas_dutilisation_envoyer_les_rappel.png` |
| 25 | 6 | Diagramme de classes du Sprint 5 | `images/conception/25_diagramme_de_classes_du_sprint_5.png` |
| 26 | 6 | Cycle de vie d'un abonnement | `images/conception/26_cycle_de_vie_dun_abonnement.png` |
| 27 | 6 | Diagramme de cas d'utilisation du Sprint 5 | `images/conception/27_diagramme_de_cas_dutilisation_du_sprint_5.png` |
| 28 | 6 | Diagramme de séquence du cas d'utilisation « Interroger l'assistant » | `images/conception/28_diagramme_de_sequence_du_cas_dutilisation_interroger_lassist.png` |
| 29 | 6 | Pipeline d'intégration continue | `images/conception/29_pipeline_dintegration_continue.png` |

---

## 1. Principe général de fonctionnement de la solution proposée

- **Chapitre** : 1 (étiquette LaTeX `fig:principe`)
- **Fichier à produire** : `images/conception/01_principe_general_de_fonctionnement_de_la_solution_proposee.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Principe général de fonctionnement de la solution proposée

Type : diagramme d'activité UML (ou schéma de flux) selon le plus lisible.

Éléments présents dans le schéma actuel (boîtes et étiquettes) :
  - E-mail du patient / ou du client
  - Réception / (workflow n8n)
  - Analyse du message (intention, confiance, entités)
  - Décision / (praticien, agenda)
  - Escalade d'urgence / et alerte
  - Confirmation automatique ou validation par le praticien
  - Rendez-vous enregistré sans double réservation
  - Rappel la veille et synchronisation de l'agenda

Voici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).

\begin{tikzpicture}[
  font=\small,
  bloc/.style={draw,rounded corners=3pt,thick,align=center,minimum height=1.05cm,text width=2.85cm,fill=bandeau!8},
  decision/.style={draw,thick,align=center,text width=2.6cm,minimum height=1.05cm,fill=gray!12},
  fl/.style={-{Stealth[length=2.2mm]},thick},
  node distance=0.55cm and 0.75cm]
  \node[bloc] (mail) {E-mail du patient\\ou du client};
  \node[bloc,right=of mail] (wf) {Réception\\(workflow n8n)};
  \node[bloc,right=of wf] (ana) {Analyse du message (intention, confiance, entités)};
  \node[decision,right=of ana] (stat) {Décision\\(praticien, agenda)};
  \node[bloc,below=1.3cm of stat,fill=red!10] (urg) {Escalade d'urgence\\et alerte};
  \node[bloc,below=1.3cm of ana] (val) {Confirmation automatique ou validation par le praticien};
  \node[bloc] (rdv) at (wf |- val) {Rendez-vous enregistré sans double réservation};
  \node[bloc] (rap) at (mail |- val) {Rappel la veille et synchronisation de l'agenda};
  \draw[fl] (mail) -- (wf);
  \draw[fl] (wf) -- (ana);
  \draw[fl] (ana) -- (stat);
  \draw[fl] ([xshift=6mm]stat.south) -- node[right,font=\scriptsize]{urgence} ([xshift=6mm]urg.north);
  \coordinate (m) at ($(ana.south)!0.5!(val.north)$);
  \draw[fl] ([xshift=-6mm]stat.south) |- node[pos=0.75,above,font=\scriptsize]{réponse} (m) -- (val.north);
  \draw[fl] (val) -- (rdv);
  \draw[fl] (rdv) -- (rap);
\end{tikzpicture}

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 2. Diagramme de cas d'utilisation global

- **Chapitre** : 2 (étiquette LaTeX `fig:cu-global`)
- **Fichier à produire** : `images/conception/02_diagramme_de_cas_dutilisation_global.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de cas d'utilisation global

Type : diagramme de cas d'utilisation UML (système : « SecrétaireDalenda »).

Acteurs :
  - Praticien
  - Administrateur de cabinet
  - Super-administrateur
  - Patient / client (avec ou sans compte)
  - Moteur de workflows (n8n)
  - Google (Gmail, Calendar)

Cas d'utilisation :
  - S'inscrire et s'authentifier
  - Superviser les e-mails analysés
  - Valider ou modifier un brouillon
  - Gérer les rendez-vous
  - Gérer ses disponibilités
  - Connecter Google et WhatsApp
  - Gérer la base de connaissances
  - Paramétrer le cabinet et l'assistant
  - Consulter le journal d'audit
  - Superviser la plateforme (cabinets, utilisateurs)
  - Rechercher un praticien et ses créneaux
  - Réserver un rendez-vous
  - Gérer son rendez-vous par lien sécurisé
  - Consulter son espace patient
  - Calculer les créneaux disponibles
  - Transmettre un e-mail reçu
  - Analyser et classer l'e-mail
  - Envoyer les rappels de la veille
  - Synchroniser l'agenda
  - Obtenir le résumé quotidien

Utilise des relations de généralisation entre acteurs lorsqu'un acteur hérite des cas d'un autre (administrateur → praticien, super-administrateur → administrateur).
Ajoute les relations «include» indiquées dans le texte du rapport.
Ajoute une note : « Hormis l'inscription, la recherche et la réservation publiques, les cas d'utilisation nécessitent une authentification préalable. »

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 3. Diagramme de classes global

- **Chapitre** : 2 (étiquette LaTeX `fig:classes-global`)
- **Fichier à produire** : `images/conception/03_diagramme_de_classes_global.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de classes global

Type : diagramme de classes UML. Représente exactement les classes ci-dessous, avec ces attributs et ces types (pas de méthodes inventées) :

Classe User
  - name : String
  - email : String unique
  - password : String (haché)
  - role : Role
  - status : StatutCompte
Classe Clinic (tenant)
  - name : String
  - type : TypeCabinet
  - openingHours : Horaires
  - pricing : Tarif[*]
  - aiSettings : ParametresIA
  - integrationsConfig : ConfigIntegrations
Classe Doctor
  - name : String
  - professionalEmail : String
  - specialty : String
  - appointmentDuration : Number
  - bufferTime : Number
  - bookingSettings : ReglesReservation
  - status : StatutPraticien
Classe InternalSchedule
  - weeklyWorkingHours : HoraireJour[7]
  - breaks : Pause[*]
  - holidays : Conge[*]
  - appointmentDuration : Number
  - bufferTime : Number
  - bookingRules : ReglesAgenda
Classe AuditLog
  - action : String
  - resource : String
  - resourceId : String
  - details : Mixed
  - timestamp : Date
Classe Conversation
  - channel : Canal
  - threadId : String
  - currentIntent : String
  - currentState : EtatConversation
  - proposedSlots : Creneau[*]
Classe DoctorPatient
  - relationshipStatus : StatutRelation
  - medicalNotes : String
  - firstConsultationDate : Date
  - lastConsultationDate : Date
Classe Integration
  - provider : Fournisseur
  - providerAccountEmail : String
  - encryptedCredentialReference : String
  - connectionStatus : StatutConnexion
  - scopes : String[*]
  - lastSynchronization : Date
Classe EmailDraft
  - generatedContent : String
  - proposedSlots : Creneau[*]
  - approvalStatus : StatutApprobation
  - deliveryStatus : StatutEnvoi
  - sentAt : Date
Classe Email
  - sender : Expediteur
  - recipient : String
  - subject, body : String
  - intent : Intention
  - confidence : Number
  - status : StatutEmail
  - bookingDecision : DecisionReservation
  - draftReply : String
  - extractedEntities : Entites
Classe Appointment
  - patient : Coordonnees
  - reason : String
  - date : String
  - timeSlot : Creneau
  - status : StatutRDV
  - source : SourceRDV
  - synchronizationStatus : StatutSynchro
  - idempotencyKey : String
  - guestManagementToken : String
Classe Patient
  - name : String
  - email : String
  - phone : String
  - dateOfBirth : String
  - contactPreferences : Preferences
Classe Contact
  - name, email, phone : String
  - type : TypeContact
  - isRegistered : Boolean
  - lastContactAt : Date
Classe EmailThread
  - threadId : String
  - status : StatutEmail
  - subject : String
  - bookingContext : ContexteReservation
  - lastMessageAt : Date
Classe Subscription
  - plan : Formule
  - billingCycle : CycleFacturation
  - priceTND : Number
  - status : StatutAbonnement
  - trialEndsAt, currentPeriodEnd : Date
Classe Payment
  - invoiceNumber : String
  - amountTND : Number
  - provider : Prestataire
  - status : StatutPaiement
  - card : CarteMasquee
Classe Document
  - title : String
  - category : CategorieDocument
  - content : String
  - chunks : Fragment[*]

Associations à tracer, avec ces multiplicités exactes (côté gauche — côté droit) :
  - Email (*) — (0..1) Contact
  - Contact (1) — (*) EmailThread
  - Clinic (tenant) (1) — (*) Subscription
  - Subscription (1) — (*) Payment
  - User (*) — (1) Clinic (tenant)
  - Clinic (tenant) (1) — (*) Doctor
  - Doctor (1) — (0..1) InternalSchedule
  - User (1) — (0..1) Doctor   [rôle : compte du praticien]
  - User (0..1) — (*) AuditLog
  - Doctor (1) — (*) DoctorPatient
  - DoctorPatient (*) — (1) Patient
  - Doctor (1) — (*) Integration
  - Conversation (0..1) — (*) Email
  - Email (1) — (0..1) EmailDraft
  - Email (0..1) — (*) Appointment   [rôle : origine]
  - Appointment (*) — (0..1) Patient
  - Doctor (1) — (*) Appointment
  - Doctor (1) — (*) Email

Les types en français (Role, StatutCompte, Creneau…) sont des énumérations ou des structures imbriquées : affiche-les comme types d'attributs, sans créer de classes supplémentaires sauf demande.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 4. Architecture technique de la solution

- **Chapitre** : 3 (étiquette LaTeX `fig:architecture`)
- **Fichier à produire** : `images/conception/04_architecture_technique_de_la_solution.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Architecture technique de la solution

Type : diagramme de composants / de déploiement UML.

Éléments présents dans le schéma actuel (boîtes et étiquettes) :
  - Frontend / React, Vite / servi par Nginx / port 5173
  - Backend / Node.js, Express / API REST / port 5000
  - Service IA / Python, FastAPI / port 8000
  - MongoDB 7 / port 27017
  - n8n / moteur de workflows / port 5678
  - Prometheus / collecte des métriques / port 9090
  - Grafana / visualisation / port 3000
  - Navigateur / (praticiens, administrateurs)
  - Sources d'e-mails / externes
  - API Google / (OAuth, Gmail, Calendar)
  - Navigateur / (patients, visiteurs)

Liaisons repérées (flèches et libellés) :
  - Backend / Node.js, Express / API REST / port 5000 -> API Google / (OAuth, Gmail, Calendar) : OAuth, FreeBusy, événements, notifications
  - n8n / moteur de workflows / port 5678 -> Backend / Node.js, Express / API REST / port 5000 : REST / JSON

Voici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).

\begin{tikzpicture}[
  font=\footnotesize,
  svc/.style={draw,thick,rounded corners=3pt,align=center,text width=3.2cm,minimum height=1.35cm,fill=bandeau!8},
  ext/.style={draw,thick,dashed,rounded corners=3pt,align=center,text width=3.0cm,minimum height=1.1cm,fill=gray!8},
  db/.style={draw,thick,cylinder,shape border rotate=90,aspect=0.25,align=center,minimum width=2.6cm,minimum height=1.5cm,fill=orange!10},
  fl/.style={-{Stealth[length=2mm]},thick},
  lab/.style={font=\scriptsize,fill=white,inner sep=1.5pt}]
  %% Conteneurs
  \node[svc] (front) at (0,0) {\textbf{Frontend}\\React, Vite\\servi par Nginx\\\textit{port 5173}};
  \node[svc] (back) at (6.6,0) {\textbf{Backend}\\Node.js, Express\\API REST\\\textit{port 5000}};
  \node[svc] (ai) at (13.2,0) {\textbf{Service IA}\\Python, FastAPI\\\textit{port 8000}};
  \node[db] (mongo) at (6.6,-3.4) {\textbf{MongoDB 7}\\\textit{port 27017}};
  \node[svc] (n8n) at (13.2,-3.4) {\textbf{n8n}\\moteur de workflows\\\textit{port 5678}};
  \node[svc,fill=green!8] (prom) at (0,-3.4) {\textbf{Prometheus}\\collecte des métriques\\\textit{port 9090}};
  \node[svc,fill=green!8] (graf) at (0,-6.2) {\textbf{Grafana}\\visualisation\\\textit{port 3000}};
  %% Réseau Docker
  \begin{scope}[on background layer]
    \node[draw,dashed,rounded corners=6pt,inner sep=0.45cm,fit=(front)(ai)(mongo)(n8n)(prom)(graf),
      label={[font=\small\bfseries,anchor=north east]north east:Docker Compose -- réseau \texttt{cabinet\_network}}] (net) {};
  \end{scope}
  %% Externes
  \node[ext] (nav) at (0,2.8) {Navigateur\\(praticiens, administrateurs)};
  \node[ext] (gext) at (13.2,-6.9) {Sources d'e-mails\\externes};
  \node[ext] (gapi) at (6.6,2.8) {API Google\\(OAuth, Gmail, Calendar)};
  \node[ext] (pub) at (3.3,2.8) {Navigateur\\(patients, visiteurs)};
  \draw[fl,<->] (back) -- node[lab,right]{OAuth, FreeBusy, événements, notifications} (gapi);
  \draw[fl] (pub) -- node[lab,sloped,above]{HTTP} (front.north east);
  %% Flux
  \draw[fl] (nav) -- node[lab,right]{HTTP} (front);
  \draw[fl] (front) -- node[lab,above]{REST / JSON + JWT} (back);
  \draw[fl] (back) -- node[lab,above]{REST / JSON} (ai);
  \draw[fl] (back) -- node[lab,right]{Mongoose} (mongo);
  \draw[fl,<->] (n8n.north west) -- node[lab,sloped,above]{REST / JSON} (back.south east);
  \draw[fl] (gext) -- node[lab,right]{webhook \texttt{ingest-email}} (n8n);
  \draw[fl] (prom.north east) -- node[lab,sloped,above]{\texttt{GET /metrics}} (back.south west);
  \draw[fl] (graf) -- node[lab,right]{requêtes} (prom);
\end{tikzpicture}

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 5. Diagramme de classes du Sprint 1

- **Chapitre** : 4 (étiquette LaTeX `fig:classes-s1`)
- **Fichier à produire** : `images/conception/05_diagramme_de_classes_du_sprint_1.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de classes du Sprint 1

Type : diagramme de classes UML. Représente exactement les classes ci-dessous, avec ces attributs et ces types (pas de méthodes inventées) :

Classe Clinic
  - name : String
  - type : TypeCabinet
  - specialty : String
  - address : Adresse
  - phone, email : String
  - aiSettings : ParametresIA
Classe User
  - name : String
  - email : String unique
  - password : String (haché)
  - role : Role
  - status : StatutCompte
  - \rule4.4cm0.4pt
  - + matchPassword() : Boolean
Classe Doctor
  - name : String
  - professionalEmail : String
  - specialty : String
  - appointmentDuration : Number
  - bufferTime : Number
  - status : StatutPraticien

Les types en français (Role, StatutCompte, Creneau…) sont des énumérations ou des structures imbriquées : affiche-les comme types d'attributs, sans créer de classes supplémentaires sauf demande.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 6. Flux d'authentification et de contrôle des accès

- **Chapitre** : 4 (étiquette LaTeX `fig:flux-auth`)
- **Fichier à produire** : `images/conception/06_flux_dauthentification_et_de_controle_des_acces.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Flux d'authentification et de contrôle des accès

Type : diagramme d'activité UML (ou schéma de flux) selon le plus lisible.

Éléments présents dans le schéma actuel (boîtes et étiquettes) :
  - Requête du client / avec en-tête / Authorization
  - protect / vérification du jeton, / chargement de l'utilisateur
  - authorize / vérification du rôle / (si la route l'exige)
  - Traitement de la route / filtré sur le cabinet / de l'utilisateur
  - Rejet 401 / Non autorisé
  - Rejet 403 / Accès interdit
  - Réponse 200 / données du cabinet

Voici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).

\begin{tikzpicture}[
  font=\footnotesize,
  etape/.style={draw,thick,rounded corners=3pt,align=center,text width=3.0cm,minimum height=1.2cm,fill=bandeau!8},
  rejet/.style={draw,thick,rounded corners=3pt,align=center,text width=2.4cm,minimum height=0.9cm,fill=red!8},
  fl/.style={-{Stealth[length=2mm]},thick},
  lab/.style={font=\scriptsize,fill=white,inner sep=1.5pt}]
  \node[etape] (req) at (0,0) {Requête du client\\avec en-tête\\\texttt{Authorization}};
  \node[etape] (prot) at (4.2,0) {\texttt{protect}\\vérification du jeton,\\chargement de l'utilisateur};
  \node[etape] (auth) at (8.4,0) {\texttt{authorize}\\vérification du rôle\\(si la route l'exige)};
  \node[etape] (route) at (12.6,0) {Traitement de la route\\filtré sur le cabinet\\de l'utilisateur};
  \node[rejet] (r401) at (4.2,-2.2) {Rejet \texttt{401}\\Non autorisé};
  \node[rejet] (r403) at (8.4,-2.2) {Rejet \texttt{403}\\Accès interdit};
  \node[etape,fill=green!8] (ok) at (12.6,-2.2) {Réponse \texttt{200}\\données du cabinet};
  \draw[fl] (req) -- (prot);
  \draw[fl] (prot) -- node[lab,above]{jeton valide} (auth);
  \draw[fl] (auth) -- node[lab,above]{rôle autorisé} (route);
  \draw[fl] (prot) -- node[lab,right]{absent ou invalide} (r401);
  \draw[fl] (auth) -- node[lab,right]{rôle non autorisé} (r403);
  \draw[fl] (route) -- (ok);
\end{tikzpicture}

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 7. Diagramme de cas d'utilisation du Sprint 1

- **Chapitre** : 4 (étiquette LaTeX `fig:cu-s1`)
- **Fichier à produire** : `images/conception/07_diagramme_de_cas_dutilisation_du_sprint_1.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de cas d'utilisation du Sprint 1

Type : diagramme de cas d'utilisation UML (système : « Sprint 1 -- Accès multi-cabinet »).

Acteurs :
  - Utilisateur
  - Praticien
  - Super-administrateur

Cas d'utilisation :
  - S'inscrire et créer son cabinet
  - S'authentifier
  - Consulter son profil
  - Accéder aux fonctionnalités réservées à son rôle
  - Superviser la plateforme
  - Contrôler le jeton et le rôle

Utilise des relations de généralisation entre acteurs lorsqu'un acteur hérite des cas d'un autre (administrateur → praticien, super-administrateur → administrateur).
Ajoute les relations «include» indiquées dans le texte du rapport.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 8. Diagramme de séquence du cas d'utilisation « S'inscrire et créer son cabinet »

- **Chapitre** : 4 (étiquette LaTeX `fig:seq-inscription`)
- **Fichier à produire** : `images/conception/08_diagramme_de_sequence_du_cas_dutilisation_sinscrire_et_creer.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « S'inscrire et créer son cabinet »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - Utilisateur
  - :Interface
  - :API (auth)
  - :MongoDB

Messages, dans l'ordre :
  1. Utilisateur -> :Interface : saisit ses informations   (retour : espace professionnel)
  2. :Interface -> :API (auth) : POST /api/auth/register   (retour : 201 : utilisateur + jeton)
  3. :API (auth) -> :MongoDB : User.findOne(email)   (retour : résultat)
  4. [bloc alt : adresse déjà utilisée]
  5. :API (auth) -> :Interface : 400 : e-mail déjà utilisé
  6.   (fin du bloc)
  7. :API (auth) -> :MongoDB : Clinic.create(nom, type)   (retour : cabinet)
  8. :API (auth) -> :API (auth) : hachage bcrypt
  9. :API (auth) -> :MongoDB : User.create(..., clinicId)   (retour : utilisateur)
  10. :API (auth) -> :API (auth) : signer le jeton (7 jours)

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 9. Diagramme de séquence du cas d'utilisation « S'authentifier »

- **Chapitre** : 4 (étiquette LaTeX `fig:seq-auth`)
- **Fichier à produire** : `images/conception/09_diagramme_de_sequence_du_cas_dutilisation_sauthentifier.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « S'authentifier »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - Utilisateur
  - :Interface
  - :API (auth)
  - :MongoDB

Messages, dans l'ordre :
  1. Utilisateur -> :Interface : saisit ses identifiants   (retour : espace selon le rôle)
  2. :Interface -> :API (auth) : POST /api/auth/login   (retour : 200 : profil + jeton)
  3. :API (auth) -> :MongoDB : User.findOne(email).populate(clinic)   (retour : utilisateur)
  4. :API (auth) -> :API (auth) : matchPassword() (bcrypt)
  5. [bloc alt : utilisateur inconnu ou mot de passe erroné]
  6. :API (auth) -> :Interface : 401 : identifiants invalides
  7.   (fin du bloc)
  8. :API (auth) -> :API (auth) : signer le jeton (7 jours)
  9. :Interface -> :Interface : conserver le jeton, orienter selon le rôle

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 10. Diagramme de séquence du cas d'utilisation « Accéder aux fonctionnalités réservées à son rôle »

- **Chapitre** : 4 (étiquette LaTeX `fig:seq-acces`)
- **Fichier à produire** : `images/conception/10_diagramme_de_sequence_du_cas_dutilisation_acceder_aux_foncti.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « Accéder aux fonctionnalités réservées à son rôle »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - Praticien
  - :Interface
  - :protect
  - :authorize
  - :Route
  - :MongoDB

Messages, dans l'ordre :
  1. Praticien -> :Interface : modifie les paramètres   (retour : confirmation)
  2. :Interface -> :protect : PUT /api/clinics/settings + jeton   (retour : 200 : paramètres)
  3. :protect -> :protect : jwt.verify(jeton)
  4. :protect -> :MongoDB : User.findById(id)   (retour : utilisateur)
  5. [bloc alt : jeton absent ou invalide]
  6. :protect -> :Interface : 401
  7.   (fin du bloc)
  8. :protect -> :authorize : next()
  9. [bloc alt : rôle non autorisé]
  10. :authorize -> :Interface : 403
  11.   (fin du bloc)
  12. :authorize -> :Route : next()
  13. :Route -> :MongoDB : mise à jour (clinicId)   (retour : cabinet)

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 11. Diagramme de classes du Sprint 2

- **Chapitre** : 4 (étiquette LaTeX `fig:classes-s2`)
- **Fichier à produire** : `images/conception/11_diagramme_de_classes_du_sprint_2.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de classes du Sprint 2

Type : diagramme de classes UML. Représente exactement les classes ci-dessous, avec ces attributs et ces types (pas de méthodes inventées) :

Classe Integration
  - provider : Fournisseur
  - providerAccountEmail : String
  - connectionStatus : StatutConnexion
Classe Doctor
  - name : String
  - professionalEmail : String
  - …
Classe Email
  - sender : Expediteur
  - recipient : String
  - subject, body : String
  - intent : Intention
  - confidence : Number
  - status : StatutEmail
  - processingStatus : StatutTraitement
  - providerMessageId : String
  - threadId : String
  - draftReply : String
  - extractedEntities : Entites
Classe EmailDraft
  - generatedContent : String
  - proposedSlots : Creneau[*]
  - approvalStatus : StatutApprobation
  - deliveryStatus : StatutEnvoi
  - sentAt : Date
Classe Conversation
  - channel : Canal
  - threadId : String
  - currentState : EtatConversation
  - proposedSlots : Creneau[*]
Classe AuditLog
  - action : String
  - resource : String
  - resourceId : String
  - details : Mixed
  - timestamp : Date

Les types en français (Role, StatutCompte, Creneau…) sont des énumérations ou des structures imbriquées : affiche-les comme types d'attributs, sans créer de classes supplémentaires sauf demande.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 12. Étapes de l'analyse d'un e-mail

- **Chapitre** : 4 (étiquette LaTeX `fig:pipeline-ia`)
- **Fichier à produire** : `images/conception/12_etapes_de_lanalyse_dun_e_mail.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Étapes de l'analyse d'un e-mail

Type : diagramme d'activité UML (ou schéma de flux) selon le plus lisible.

Éléments présents dans le schéma actuel (boîtes et étiquettes) :
  - E-mail reçu / (objet + corps)
  - Normalisation / (concaténation, / minuscules)
  - Motif / d'injection ?
  - Recherche des / mots-clés par ordre / de priorité
  - Extraction des / entités (date, / heure, téléphone)
  - Neutralisé / confiance 0,99
  - Réponse : intention, / confiance, entités, / urgence
  - API : décision / et statut / (équation \refeq:statut)

Voici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).

\begin{tikzpicture}[
  font=\footnotesize,
  etape/.style={draw,thick,rounded corners=3pt,align=center,text width=2.9cm,minimum height=1.25cm,fill=bandeau!8},
  dec/.style={draw,thick,diamond,aspect=2.0,align=center,inner sep=1pt,fill=gray!10,font=\scriptsize},
  res/.style={draw,thick,rounded corners=3pt,align=center,text width=2.4cm,minimum height=0.9cm,font=\scriptsize},
  fl/.style={-{Stealth[length=2mm]},thick},
  lab/.style={font=\scriptsize,fill=white,inner sep=1.5pt}]
  \node[etape] (in) at (0,0) {E-mail reçu\\(objet + corps)};
  \node[etape] (norm) at (3.6,0) {Normalisation\\(concaténation,\\minuscules)};
  \node[dec] (inj) at (7.4,0) {Motif\\d'injection ?};
  \node[etape] (kw) at (11.4,0) {Recherche des\\mots-clés par ordre\\de priorité};
  \node[etape] (ext) at (15.2,0) {Extraction des\\entités (date,\\heure, téléphone)};
  \node[res,fill=red!8] (spam) at (7.4,-2.3) {Neutralisé\\confiance 0,99};
  \node[etape,fill=green!8] (out) at (15.2,-2.6) {Réponse : intention,\\confiance, entités,\\urgence};
  \node[etape,fill=orange!10] (stat) at (11.4,-2.6) {API : décision\\et statut\\(équation~\ref{eq:statut})};
  \draw[fl] (in) -- (norm);
  \draw[fl] (norm) -- (inj);
  \draw[fl] (inj) -- node[lab,above]{non} (kw);
  \draw[fl] (inj) -- node[lab,right]{oui} (spam);
  \draw[fl] (kw) -- (ext);
  \draw[fl] (ext) -- (out);
  \draw[fl] (out) -- (stat);
\end{tikzpicture}

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 13. Diagramme de cas d'utilisation du Sprint 2

- **Chapitre** : 4 (étiquette LaTeX `fig:cu-s2`)
- **Fichier à produire** : `images/conception/13_diagramme_de_cas_dutilisation_du_sprint_2.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de cas d'utilisation du Sprint 2

Type : diagramme de cas d'utilisation UML (système : « Sprint 2 -- Traitement des e-mails »).

Acteurs :
  - Praticien
  - Google (Gmail)
  - Moteur de workflows (n8n)

Cas d'utilisation :
  - Consulter les e-mails analysés
  - Rechercher et filtrer les e-mails
  - Approuver ou modifier un brouillon
  - Consulter les statistiques
  - S'authentifier
  - Router un e-mail reçu vers son praticien
  - Analyser et classer l'e-mail
  - Transmettre un e-mail reçu
  - Proposer des créneaux libres
Ajoute les relations «include» indiquées dans le texte du rapport.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 14. Diagramme de séquence du cas d'utilisation « Router un e-mail reçu vers son praticien »

- **Chapitre** : 4 (étiquette LaTeX `fig:seq-routage`)
- **Fichier à produire** : `images/conception/14_diagramme_de_sequence_du_cas_dutilisation_router_un_e_mail_r.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « Router un e-mail reçu vers son praticien »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - :Google
  - :API (routage)
  - :Service IA
  - :Disponibilités
  - :MongoDB

Messages, dans l'ordre :
  1. :Google -> :API (routage) : POST /api/webhooks/google/gmail   (retour : 201 : e-mail routé)
  2. :API (routage) -> :MongoDB : Integration.findOne(boîte réceptrice)   (retour : intégration)
  3. [bloc alt : boîte non reliée]
  4. :API (routage) -> :Google : 202 : file non résolue
  5.   (fin du bloc)
  6. :API (routage) -> :MongoDB : Email.findOne(intégration, messageId)   (retour : doublon ?)
  7. :API (routage) -> :Service IA : POST /api/ai/classify   (retour : intention, entités)
  8. :API (routage) -> :Disponibilités : calculer les créneaux (date demandée)   (retour : 3 créneaux libres)
  9. :API (routage) -> :API (routage) : préparer le brouillon
  10. :API (routage) -> :MongoDB : Email, EmailDraft, Conversation

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 15. Diagramme de séquence du cas d'utilisation « Approuver ou modifier un brouillon »

- **Chapitre** : 4 (étiquette LaTeX `fig:seq-valider`)
- **Fichier à produire** : `images/conception/15_diagramme_de_sequence_du_cas_dutilisation_approuver_ou_modif.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « Approuver ou modifier un brouillon »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - Praticien
  - :Interface
  - :API (e-mails)
  - :API Gmail
  - :MongoDB

Messages, dans l'ordre :
  1. Praticien -> :Interface : modifie et approuve   (retour : confirmation)
  2. :Interface -> :API (e-mails) : POST /api/emails/:id/approve   (retour : 200 : réponse approuvée)
  3. :API (e-mails) -> :MongoDB : Email.findOne(id, clinicId)   (retour : e-mail)
  4. [bloc alt : e-mail introuvable dans le cabinet]
  5. :API (e-mails) -> :Interface : 404
  6.   (fin du bloc)
  7. :API (e-mails) -> :MongoDB : enregistrer (VALIDATED_AND_SENT)
  8. :API (e-mails) -> :API Gmail : envoyer la réponse   (retour : message envoyé)
  9. :API (e-mails) -> :MongoDB : EmailDraft (APPROVED), AuditLog

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 16. Diagramme de classes du Sprint 3

- **Chapitre** : 5 (étiquette LaTeX `fig:classes-s3`)
- **Fichier à produire** : `images/conception/16_diagramme_de_classes_du_sprint_3.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de classes du Sprint 3

Type : diagramme de classes UML. Représente exactement les classes ci-dessous, avec ces attributs et ces types (pas de méthodes inventées) :

Classe InternalSchedule
  - weeklyWorkingHours : HoraireJour[7]
  - breaks : Pause[*]
  - holidays : Conge[*]
  - appointmentDuration : Number
  - bufferTime : Number
  - bookingRules : ReglesAgenda
Classe Doctor
  - name : String
  - specialty : String
  - appointmentDuration : Number = 30
  - bufferTime : Number = 5
  - bookingSettings : ReglesReservation
  - status : StatutPraticien
Classe DoctorPatient
  - relationshipStatus : StatutRelation
  - medicalNotes : String
  - lastConsultationDate : Date
Classe Appointment
  - patient : Coordonnees
  - reason : String
  - date : String (AAAA-MM-JJ)
  - timeSlot : Creneau (HH:mm)
  - status : StatutRDV
  - source : SourceRDV
  - synchronizationStatus : StatutSynchro
  - googleEventId : String
  - idempotencyKey : String
  - guestManagementToken : String
  - reminderSent24h : Boolean
Classe Patient
  - name : String
  - email : String
  - phone : String
  - dateOfBirth : String
  - contactPreferences : Preferences

Les types en français (Role, StatutCompte, Creneau…) sont des énumérations ou des structures imbriquées : affiche-les comme types d'attributs, sans créer de classes supplémentaires sauf demande.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 17. Diagramme de cas d'utilisation du Sprint 3

- **Chapitre** : 5 (étiquette LaTeX `fig:cu-s3`)
- **Fichier à produire** : `images/conception/17_diagramme_de_cas_dutilisation_du_sprint_3.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de cas d'utilisation du Sprint 3

Type : diagramme de cas d'utilisation UML (système : « Sprint 3 -- Agenda et réservation »).

Acteurs :
  - Praticien
  - Visiteur
  - Patient

Cas d'utilisation :
  - Consulter l'agenda
  - Définir ses disponibilités
  - Créer un rendez-vous
  - Annuler un rendez-vous
  - Calculer les créneaux disponibles
  - Rechercher un praticien
  - Consulter les créneaux disponibles
  - Réserver sans compte
  - Gérer son rendez-vous par lien sécurisé
  - Consulter son espace patient
Ajoute les relations «include» indiquées dans le texte du rapport.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 18. Diagramme de séquence du cas d'utilisation « Réserver sans compte »

- **Chapitre** : 5 (étiquette LaTeX `fig:seq-resa`)
- **Fichier à produire** : `images/conception/18_diagramme_de_sequence_du_cas_dutilisation_reserver_sans_comp.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « Réserver sans compte »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - Visiteur
  - :Portail
  - :API (réservation)
  - :MongoDB
  - :Google Calendar

Messages, dans l'ordre :
  1. Visiteur -> :Portail : choisit un créneau, saisit ses coordonnées   (retour : confirmation + lien)
  2. :Portail -> :API (réservation) : POST /api/public/bookings   (retour : 201 : jeton de gestion)
  3. :API (réservation) -> :MongoDB : Appointment.findOne(clé d'idempotence)
  4. [bloc alt : clé déjà utilisée]
  5. :API (réservation) -> :Portail : 200 : rendez-vous existant
  6.   (fin du bloc)
  7. :API (réservation) -> :MongoDB : Appointment.findOne(conflit)
  8. [bloc alt : créneau occupé]
  9. :API (réservation) -> :Portail : 409
  10.   (fin du bloc)
  11. :API (réservation) -> :MongoDB : Patient et DoctorPatient
  12. :API (réservation) -> :MongoDB : Appointment.create(CONFIRMED)
  13. :API (réservation) -> :Google Calendar : créer l'événement (asynchrone)

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 19. Diagramme de séquence du cas d'utilisation « Créer un rendez-vous »

- **Chapitre** : 5 (étiquette LaTeX `fig:seq-creer-rdv`)
- **Fichier à produire** : `images/conception/19_diagramme_de_sequence_du_cas_dutilisation_creer_un_rendez_vo.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « Créer un rendez-vous »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - Praticien
  - :Interface
  - :API (rendez-vous)
  - :MongoDB

Messages, dans l'ordre :
  1. Praticien -> :Interface : saisit le rendez-vous   (retour : rendez-vous affiché)
  2. :Interface -> :API (rendez-vous) : POST /api/appointments   (retour : 201 : rendez-vous)
  3. :API (rendez-vous) -> :MongoDB : Appointment.findOne(conflit)   (retour : résultat)
  4. [bloc alt : créneau déjà réservé]
  5. :API (rendez-vous) -> :Interface : 409 : conflit détecté
  6.   (fin du bloc)
  7. :API (rendez-vous) -> :MongoDB : Appointment.create(...)   (retour : rendez-vous)
  8. [bloc alt : erreur d'unicité (requête concurrente)]
  9. :API (rendez-vous) -> :Interface : 409 : double réservation empêchée
  10.   (fin du bloc)
  11. :API (rendez-vous) -> :MongoDB : AuditLog.create(APPOINTMENT_CREATED)

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 20. Diagramme de séquence de la connexion du compte Google du cabinet

- **Chapitre** : 5 (étiquette LaTeX `fig:seq-oauth`)
- **Fichier à produire** : `images/conception/20_diagramme_de_sequence_de_la_connexion_du_compte_google_du_ca.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence de la connexion du compte Google du cabinet

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - Administrateur
  - :Interface
  - :API (intégrations)
  - :Google OAuth
  - :MongoDB

Messages, dans l'ordre :
  1. Administrateur -> :Interface : connecte le compte Google   (retour : intégration connectée)
  2. :Interface -> :API (intégrations) : GET /api/integrations/google/connect   (retour : URL d'autorisation)
  3. :API (intégrations) -> :API (intégrations) : générer et mémoriser state
  4. :Interface -> :Google OAuth : redirection vers Google   (retour : consentement)
  5. :Google OAuth -> :API (intégrations) : GET /google/callback (code, state)
  6. :API (intégrations) -> :API (intégrations) : vérifier state
  7. :API (intégrations) -> :Google OAuth : échanger le code   (retour : jetons)
  8. :API (intégrations) -> :API (intégrations) : chiffrer les jetons (AES-256-GCM)
  9. :API (intégrations) -> :MongoDB : Integration (CONNECTED)

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 21. Workflow d'ingestion d'un e-mail externe

- **Chapitre** : 5 (étiquette LaTeX `fig:wf-ingestion`)
- **Fichier à produire** : `images/conception/21_workflow_dingestion_dun_e_mail_externe.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Workflow d'ingestion d'un e-mail externe

Type : diagramme d'activité UML (ou schéma de flux) selon le plus lisible.

Éléments présents dans le schéma actuel (boîtes et étiquettes) :
  - Webhook / ingest-email
  - Déclenchement / manuel (test)
  - Normalisation / de l'e-mail
  - Requête HTTP / POST /api/emails/ingest / (clé interne)
  - Urgence / vitale ?
  - Déclencher / l'escalade
  - Résultat / (décision, réponse)

Voici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).

\begin{tikzpicture}[
  font=\footnotesize,
  noeud/.style={draw,thick,rounded corners=6pt,align=center,text width=2.9cm,minimum height=1.2cm,fill=bandeau!8},
  trig/.style={noeud,fill=orange!12},
  act/.style={noeud,fill=green!10},
  dec/.style={draw,thick,diamond,aspect=1.9,align=center,inner sep=1pt,fill=gray!10,font=\scriptsize},
  fl/.style={-{Stealth[length=2mm]},thick},
  lab/.style={font=\scriptsize,fill=white,inner sep=1.5pt}]
  \node[trig] (wh) at (0,-0.8) {Webhook\\\texttt{ingest-email}};
  \node[trig] (man) at (0,0.8) {Déclenchement\\manuel (test)};
  \node[noeud] (norm) at (3.7,0) {Normalisation\\de l'e-mail};
  \draw[fl] (man) -- (norm);
  \node[noeud] (api) at (7.4,0) {Requête HTTP\\\texttt{POST /api/emails/ingest}\\(clé interne)};
  \node[dec] (urg) at (11.2,0) {Urgence\\vitale ?};
  \node[act] (esc) at (15.0,0.9) {Déclencher\\l'escalade};
  \node[act] (res) at (15.0,-0.9) {Résultat\\(décision, réponse)};
  \draw[fl] (wh) -- (norm); \draw[fl] (norm) -- (api); \draw[fl] (api) -- (urg);
  \draw[fl] (urg) |- node[lab,pos=0.25,left]{oui} (esc);
  \draw[fl] (urg) |- node[lab,pos=0.25,left]{non} (res);
  \draw[fl] (esc) -- (res);
\end{tikzpicture}

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 22. Workflow de rappel des rendez-vous la veille

- **Chapitre** : 5 (étiquette LaTeX `fig:wf-rappel`)
- **Fichier à produire** : `images/conception/22_workflow_de_rappel_des_rendez_vous_la_veille.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Workflow de rappel des rendez-vous la veille

Type : diagramme d'activité UML (ou schéma de flux) selon le plus lisible.

Éléments présents dans le schéma actuel (boîtes et étiquettes) :
  - Planificateur / (chaque jour à 8 h)
  - Déclenchement / manuel
  - Requête HTTP / GET reminders-due
  - Séparation de la / liste (un élément / par rendez-vous)
  - Requête HTTP / POST send-reminder
  - API : rappel envoyé / par Gmail, rendez-vous / marqué

Voici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).

\begin{tikzpicture}[
  font=\footnotesize,
  noeud/.style={draw,thick,rounded corners=6pt,align=center,text width=2.9cm,minimum height=1.2cm,fill=bandeau!8},
  trig/.style={noeud,fill=orange!12},
  act/.style={noeud,fill=green!10},
  fl/.style={-{Stealth[length=2mm]},thick}]
  \node[trig] (cron) at (0,0.9) {Planificateur\\(chaque jour à 8 h)};
  \node[trig] (man) at (0,-0.9) {Déclenchement\\manuel};
  \node[noeud] (get) at (4.0,0) {Requête HTTP\\\texttt{GET reminders-due}};
  \node[noeud] (split) at (7.8,0) {Séparation de la\\liste (un élément\\par rendez-vous)};
  \node[act] (send) at (11.6,0) {Requête HTTP\\\texttt{POST send-reminder}};
  \node[act] (mail) at (15.4,0) {API : rappel envoyé\\par Gmail, rendez-vous\\marqué};
  \draw[fl] (cron) -- (get); \draw[fl] (man) -- (get);
  \draw[fl] (get) -- (split); \draw[fl] (split) -- (send); \draw[fl] (send) -- (mail);
\end{tikzpicture}

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 23. Diagramme de cas d'utilisation du Sprint 4

- **Chapitre** : 5 (étiquette LaTeX `fig:cu-s4`)
- **Fichier à produire** : `images/conception/23_diagramme_de_cas_dutilisation_du_sprint_4.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de cas d'utilisation du Sprint 4

Type : diagramme de cas d'utilisation UML (système : « Sprint 4 -- Automatisation et intégrations »).

Acteurs :
  - Administrateur
  - Moteur de workflows (n8n)
  - Google
  - Patient

Cas d'utilisation :
  - Connecter le compte Google
  - Connecter WhatsApp Business
  - Consulter et déconnecter les intégrations
  - Transmettre un e-mail reçu
  - Envoyer les rappels de la veille
  - Alerter le praticien en cas d'urgence
  - Autoriser l'accès (OAuth)
  - Synchroniser un rendez-vous avec Google Calendar
  - Signaler l'envoi du rappel
Ajoute les relations «include» indiquées dans le texte du rapport.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 24. Diagramme de séquence du cas d'utilisation « Envoyer les rappels de la veille »

- **Chapitre** : 5 (étiquette LaTeX `fig:seq-rappel`)
- **Fichier à produire** : `images/conception/24_diagramme_de_sequence_du_cas_dutilisation_envoyer_les_rappel.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « Envoyer les rappels de la veille »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - :Workflow n8n
  - :API (rendez-vous)
  - :MongoDB
  - :API Gmail

Messages, dans l'ordre :
  1. :Workflow n8n -> :Workflow n8n : déclenchement à 8 h
  2. :Workflow n8n -> :API (rendez-vous) : GET /reminders-due   (retour : rendez-vous du lendemain)
  3. :API (rendez-vous) -> :MongoDB : find(date = demain, actif, non rappelé)   (retour : liste)
  4. [bloc loop : pour chaque rendez-vous]
  5. :Workflow n8n -> :API (rendez-vous) : POST /send-reminder   (retour : 200)
  6. :API (rendez-vous) -> :API Gmail : envoyer l'e-mail de rappel   (retour : message envoyé)
  7. :API (rendez-vous) -> :MongoDB : save(reminderSent24h)
  8.   (fin du bloc)

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 25. Diagramme de classes du Sprint 5

- **Chapitre** : 6 (étiquette LaTeX `fig:classes-s5`)
- **Fichier à produire** : `images/conception/25_diagramme_de_classes_du_sprint_5.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de classes du Sprint 5

Type : diagramme de classes UML. Représente exactement les classes ci-dessous, avec ces attributs et ces types (pas de méthodes inventées) :

Classe Clinic
  - name : String
  - openingHours : Horaires
  - pricing : Tarif[*]
  - specialty, phone : String
  - aiSettings : ParametresIA
Classe Document
  - title : String
  - category : CategorieDocument
  - content : String
  - chunks : Fragment[*]
Classe Fragment
  - text : String
  - index : Number
  - embedding : Number[*]
Classe ParametresIA
  - autonomyLevel : NiveauAutonomie
  - confidenceThreshold : Number = 0.85
  - emergencyEscalationPhone : String
  - emergencyEscalationEmail : String
Classe AuditLog
  - action : String
  - resource : String
  - resourceId : String
  - details : Mixed
  - timestamp : Date
Classe User
  - name : String
  - role : Role
  - …
Classe Subscription
  - plan : Formule
  - billingCycle : CycleFacturation
  - priceTND : Number
  - status : StatutAbonnement
  - trialEndsAt : Date
  - currentPeriodEnd : Date
  - cancelAtPeriodEnd : Boolean
Classe Payment
  - invoiceNumber : String
  - amountTND : Number
  - provider : Prestataire
  - status : StatutPaiement
  - card : CarteMasquee
  - paidAt : Date

Les types en français (Role, StatutCompte, Creneau…) sont des énumérations ou des structures imbriquées : affiche-les comme types d'attributs, sans créer de classes supplémentaires sauf demande.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 26. Cycle de vie d'un abonnement

- **Chapitre** : 6 (étiquette LaTeX `fig:etats-abonnement`)
- **Fichier à produire** : `images/conception/26_cycle_de_vie_dun_abonnement.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Cycle de vie d'un abonnement

Type : diagramme d'états-transitions UML (états, transitions et leurs événements).

Éléments présents dans le schéma actuel (boîtes et étiquettes) :
  - TRIALING / essai
  - ACTIVE / actif
  - PAST_DUE / impayé
  - CANCELED / résilié

Voici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).

\begin{tikzpicture}[
  font=\footnotesize,
  etat/.style={draw,thick,rounded corners=6pt,minimum width=2.6cm,minimum height=0.9cm,align=center,fill=bandeau!8},
  tr/.style={-{Stealth[length=2mm]},thick}]
  \fill (-1.7,0) circle (3pt);
  \node[etat] (tri) at (0.6,0) {\texttt{TRIALING}\\essai};
  \node[etat] (act) at (5.4,0) {\texttt{ACTIVE}\\actif};
  \node[etat] (due) at (5.4,-2.6) {\texttt{PAST\_DUE}\\impayé};
  \node[etat] (can) at (10.4,-1.3) {\texttt{CANCELED}\\résilié};
  \draw[tr] (-1.6,0) -- node[above,font=\scriptsize]{souscription} (tri);
  \draw[tr] (tri) -- node[above,font=\scriptsize]{paiement réussi} (act);
  \draw[tr] (tri) |- node[below,pos=0.75,font=\scriptsize]{fin de l'essai} (due);
  \draw[tr] ([xshift=-4mm]act.south) -- node[left,font=\scriptsize,align=right]{fin de période\\sans paiement} ([xshift=-4mm]due.north);
  \draw[tr] ([xshift=4mm]due.north) -- node[right,font=\scriptsize]{paiement réussi} ([xshift=4mm]act.south);
  \draw[tr] (act.east) -- node[above,sloped,font=\scriptsize]{résiliation} (can);
  \draw[tr] (due.east) -- node[below,sloped,font=\scriptsize]{résiliation} (can);
  \draw[tr] (can.south) |- node[below,pos=0.75,font=\scriptsize]{réactivation} ([yshift=-3mm]due.east);
\end{tikzpicture}

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 27. Diagramme de cas d'utilisation du Sprint 5

- **Chapitre** : 6 (étiquette LaTeX `fig:cu-s5`)
- **Fichier à produire** : `images/conception/27_diagramme_de_cas_dutilisation_du_sprint_5.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de cas d'utilisation du Sprint 5

Type : diagramme de cas d'utilisation UML (système : « Sprint 5 -- Connaissances, paramétrage et facturation »).

Acteurs :
  - Praticien
  - Super-administrateur

Cas d'utilisation :
  - Ajouter un document
  - Modifier et supprimer les documents
  - Interroger l'assistant
  - Paramétrer l'assistant
  - Consulter le journal d'audit
  - Souscrire et payer un abonnement
  - Rechercher les passages pertinents
  - Journaliser l'action
  - Suivre les abonnements, rembourser un paiement
Ajoute les relations «include» indiquées dans le texte du rapport.

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 28. Diagramme de séquence du cas d'utilisation « Interroger l'assistant »

- **Chapitre** : 6 (étiquette LaTeX `fig:seq-ask`)
- **Fichier à produire** : `images/conception/28_diagramme_de_sequence_du_cas_dutilisation_interroger_lassist.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Diagramme de séquence du cas d'utilisation « Interroger l'assistant »

Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).

Participants, dans cet ordre (le premier est un acteur) :
  - Praticien
  - :Interface
  - :API (connaissances)
  - :MongoDB

Messages, dans l'ordre :
  1. Praticien -> :Interface : pose une question   (retour : réponse et sources)
  2. :Interface -> :API (connaissances) : POST /api/knowledge/ask   (retour : 200 : réponse, sources)
  3. :API (connaissances) -> :MongoDB : documents, base, fiche (clinicId)   (retour : documents)
  4. :API (connaissances) -> :MongoDB : agenda et rendez-vous du praticien   (retour : créneaux)
  5. :API (connaissances) -> :API (connaissances) : découpage et classement BM25
  6. :API (connaissances) -> :API (connaissances) : extraction des phrases

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```

---

## 29. Pipeline d'intégration continue

- **Chapitre** : 6 (étiquette LaTeX `fig:ci`)
- **Fichier à produire** : `images/conception/29_pipeline_dintegration_continue.png`

**Prompt à copier :**

```text
Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).

Diagramme : Pipeline d'intégration continue

Type : diagramme d'activité UML (ou schéma de flux) selon le plus lisible.

Éléments présents dans le schéma actuel (boîtes et étiquettes) :
  - Envoi ou demande / de fusion
  - unit / Node.js 22 + MongoDB 7 / unitaires, intégration, / fiabilité
  - static / pytest, ESLint, jscpd, / npm audit, pip-audit, / Bandit
  - trivy / dépendances, secrets, / configuration
  - runtime / Newman, Playwright, / autocannon, DAST, ZAP
  - portability / build, démarrage / de la pile, /health

Voici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).

\begin{tikzpicture}[
  font=\footnotesize,
  job/.style={draw,thick,rounded corners=4pt,align=center,text width=3.2cm,minimum height=1.3cm,fill=bandeau!8},
  fl/.style={-{Stealth[length=2mm]},thick}]
  \node[job,fill=orange!12] (push) at (0,0) {Envoi ou demande\\de fusion};
  \node[job] (unit) at (4.4,2.3) {\texttt{unit}\\Node.js 22 + MongoDB 7\\unitaires, intégration,\\fiabilité};
  \node[job] (stat) at (4.4,0) {\texttt{static}\\pytest, ESLint, jscpd,\\npm audit, pip-audit,\\Bandit};
  \node[job] (triv) at (4.4,-2.2) {\texttt{trivy}\\dépendances, secrets,\\configuration};
  \node[job] (run) at (9.2,2.3) {\texttt{runtime}\\Newman, Playwright,\\autocannon, DAST, ZAP};
  \node[job,fill=green!8] (port) at (9.2,-0.6) {\texttt{portability}\\build, démarrage\\de la pile, \texttt{/health}};
  \draw[fl] (push) -- (unit); \draw[fl] (push) -- (stat); \draw[fl] (push) -- (triv);
  \draw[fl] (unit) -- (run);
  \draw[fl] (unit.east) -- (port.north west); \draw[fl] (stat) -- (port);
\end{tikzpicture}

Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.
Réponds uniquement avec le code PlantUML.
```
