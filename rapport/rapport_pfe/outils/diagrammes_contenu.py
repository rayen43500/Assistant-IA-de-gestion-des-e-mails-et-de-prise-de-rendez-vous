# Contenu des diagrammes (chargé par generer_diagrammes.py), repris du cahier de prompts.
T0 = r"\begin{tikzpicture}[font=\footnotesize,x=1.13cm]" + "\n"
T1 = "\n" + r"\end{tikzpicture}%"
PA = "@startuml\n" + PUML_STYLE + "skinparam activity {\n  BackgroundColor #F5F5F5\n  BorderColor black\n  DiamondBackgroundColor white\n  DiamondBorderColor black\n}\n\n"

# ------------------------------------------------------------------ 1
add(1, "principe_general_de_fonctionnement_de_la_solution_proposee", r"""\definecolor{pBleu}{HTML}{1D5FBF}\definecolor{pVert}{HTML}{2E7D32}\definecolor{pViolet}{HTML}{7B3FA0}%
\definecolor{pOrange}{HTML}{D9730D}\definecolor{pTurq}{HTML}{00798C}\definecolor{pRouge}{HTML}{C8283F}\definecolor{pGris}{HTML}{55606E}%
\begin{tikzpicture}[font=\footnotesize,
  et/.style={draw=#1,very thick,rounded corners=4pt,align=center,text width=2.75cm,minimum height=1.2cm,inner sep=2pt,fill=#1!12},
  fl/.style={-{Stealth[length=2.2mm]},very thick,draw=#1,rounded corners=4pt},
  cond/.style={font=\scriptsize\bfseries,text=#1,inner sep=2pt},
  fin/.style={circle,draw=pGris,thick,fill=pGris,minimum size=3mm,inner sep=0pt,outer sep=0.9mm,double=white,double distance=0.7mm}]
  \node[circle,fill=pGris,minimum size=3.2mm,inner sep=0pt] (i) at (-0.5,0) {};
  \node[et=pGris] (a) at (1.7,0) {\textbf{E-mail}\\du patient\\ou du client};
  \node[et=pBleu] (b) at (5.2,0) {\textbf{\textcolor{pBleu}{Réception}}\\Gmail ou\\workflow n8n};
  \node[et=pViolet] (c) at (8.7,0) {\textbf{\textcolor{pViolet}{Analyse}}\\intention, score,\\informations};
  \node[draw=pOrange,very thick,diamond,aspect=1.6,align=center,inner sep=0pt,fill=pOrange!12] (d) at (12.2,0) {\textbf{\textcolor{pOrange!90!black}{Décision}}\\praticien,\\agenda};
  \node[et=pRouge] (u) at (16.75,1.35) {\textbf{\textcolor{pRouge}{Urgence}}\\escalade, alerte et\\consigne d'appel};
  \node[et=pOrange] (q) at (16.75,0) {\textbf{\textcolor{pOrange!90!black}{Précision}}\\question ou\\créneaux proposés};
  \node[et=pVert] (r) at (12.2,-2.15) {\textbf{\textcolor{pVert}{Rendez-vous}}\\enregistré, sans\\double réservation};
  \node[et=pTurq,text width=3.1cm] (v) at (8.2,-2.15) {\textbf{\textcolor{pTurq}{Réponse}}\\validation humaine\\ou envoi automatique};
  \node[et=pBleu] (p) at (4.2,-2.15) {\textbf{\textcolor{pBleu}{Suivi}}\\rappel la veille,\\agenda synchronisé};
  \node[fin] (f1) at (18.95,1.35) {};
  \node[fin] (f2) at (1.7,-2.15) {};
  \draw[fl=pGris] (i) -- (a); \draw[fl=pGris] (a) -- (b); \draw[fl=pBleu] (b) -- (c); \draw[fl=pViolet] (c) -- (d);
  \draw[fl=pRouge] (d.north) |- node[cond=pRouge,above,pos=0.72]{urgence vitale} (u.west);
  \draw[fl=pRouge] (u) -- (f1);
  \draw[fl=pOrange] (d) -- (q);
  \node[cond=pOrange!90!black,align=center] at (14.45,0.2) {ambiguë};
  \draw[fl=pVert] (d) -- node[cond=pVert,right]{créneau libre} (r);
  \draw[fl=pVert] (r) -- (v); \draw[fl=pTurq] (v) -- (p); \draw[fl=pBleu] (p) -- (f2);
  \draw[fl=pOrange] (q.south) |- (8.2,-3.05) -- (v.south);
\end{tikzpicture}%""",
PA + """start
:**E-mail**
du patient ou du client;
#DFE9F6:**Réception**
Gmail ou workflow n8n;
#EDE4F2:**Analyse**
intention, score, informations;
switch (Décision\\n(praticien, agenda))
case ([urgence vitale])
  #F8E1E4:**Urgence**
  escalade, alerte et consigne d'appel;
  stop
case ([créneau libre])
  #E2EDE3:**Rendez-vous**
  enregistré, sans double réservation;
case ([ambiguë])
  #FAECDD:**Précision**
  question ou créneaux proposés;
endswitch
#DBECEF:**Réponse**
validation humaine ou envoi automatique;
#DFE9F6:**Suivi**
rappel la veille, agenda synchronisé;
stop
@enduml""")

# ------------------------------------------------------------------ 2 (déjà inclus dans le chapitre 2)
_s = TEXDIR / "cu_global_praticien_visiteur"
add(2, "diagramme_de_cas_dutilisation_global", _s.with_suffix(".tex").read_text(encoding="utf-8"), _s.with_suffix(".puml").read_text(encoding="utf-8"))

# ------------------------------------------------------------------ 3
# Classes du diagramme conceptuel : (attributs, méthodes). Les diagrammes des sprints en sont des extraits.
CONCEPT = {
 "Utilisateur": ("id : int|nom : String|email : String|motDePasse : String|statut : String", "seConnecter() : boolean|modifierProfil() : void"),
 "SuperAdmin": ("", "gererCabinets() : void|suivrePaiements() : void"),
 "AdminCabinet": ("", "gererMembres() : void|gererIntegrations() : void"),
 "Praticien": ("profession : String|specialite : String|dureeConsultation : int|tempsBattement : int|horaires : String", "definirHoraires() : void|validerReponse() : void"),
 "Patient": ("telephone : String|dateNaissance : Date", "reserver() : void"),
 "Document": ("id : int|titre : String|categorie : String|contenu : String", "indexer() : void"),
 "Cabinet": ("id : int|nom : String|type : String|adresse : String|telephone : String|email : String|modeReponse : String|seuilConfiance : float|integrations : String", "configurer() : void"),
 "Email": ("id : int|expediteur : String|objet : String|contenu : String|intention : String|scoreConfiance : float|brouillon : String|statutValidation : String", "analyser() : void|envoyerReponse() : void"),
 "RendezVous": ("id : int|date : Date|debut : Time|fin : Time|motif : String|statut : String|source : String", "confirmer() : void|annuler() : void"),
 "Paiement": ("id : int|montant : float|moyen : String|statut : String|numeroFacture : String|date : Date", "rembourser() : void|telechargerFacture() : void"),
 "Abonnement": ("id : int|formule : String|periodicite : String|prix : float|statut : String", "souscrire() : void|changerFormule() : void"),
 "Visiteur": ("id : int|nom : String|email : String|telephone : String", "reserver() : void"),
}
CL, CT, CH = 3.9, 0.55, 0.36      # largeur d'une classe, hauteur du titre, hauteur d'une ligne


def bas_classe(n, y):
    """Ordonnée du bas de la classe n dont le haut est en y."""
    at, me = CONCEPT[n]
    na = len([v for v in at.split("|") if v])
    return y - CT - max(0.2, 0.14 + CH * na) - 0.14 - CH * len(me.split("|"))


def conceptuel(num, slug, pos, liens, heritage=None):
    """pos : {classe: (x, y) du coin haut gauche} ;
    liens : (A, mA, mB, B, nom, points, ancre mA, ancre mB, (x, y, ancre) du nom) ;
    heritage : [(classe fille, dx sous Utilisateur, ordonnée du palier)]."""
    o = [r"\definecolor{kBleu}{HTML}{3A6EA5}\definecolor{kFond}{HTML}{DCE7F7}%",
         r"\begin{tikzpicture}[font=\scriptsize\sffamily,lien/.style={draw=black!65,line width=0.6pt},",
         r"  her/.style={lien,-{Triangle[open,length=3mm,width=3.2mm]}},nom/.style={font=\scriptsize\sffamily\itshape,inner sep=2pt},mu/.style={inner xsep=1.2pt,inner ysep=2.5pt}]"]
    for n, (x, y) in pos.items():
        at, me = [v for v in CONCEPT[n][0].split("|") if v], CONCEPT[n][1].split("|")
        y1 = y - CT; y2 = y1 - max(0.2, 0.14 + CH * len(at)); y3 = bas_classe(n, y)
        o.append(rf"  \draw[draw=kBleu,thick,fill=white] ({x},{y}) rectangle ({x+CL:.2f},{y3:.2f});")
        o.append(rf"  \draw[draw=kBleu,thick,fill=kFond] ({x},{y}) rectangle ({x+CL:.2f},{y1:.2f}) node[midway,font=\footnotesize\sffamily\bfseries] {{{n}}};")
        o.append(rf"  \draw[draw=kBleu] ({x},{y2:.2f}) -- ({x+CL:.2f},{y2:.2f});")
        for d, sg, ls in ((y1, "--", at), (y2, "+", me)):
            for i, t in enumerate(ls):
                o.append(rf"  \node[anchor=west,inner sep=0pt] at ({x+0.12:.2f},{d-0.07-CH*(i+0.5):.2f}) {{{sg} {tex(t)}}};")
    def tr(pts, st="lien"):
        o.append(rf"  \draw[{st}] " + " -- ".join(f"({px:.2f},{py:.2f})" for px, py in pts) + ";")
    def et(x, y, t, anc, st="mu"):
        o.append(rf"  \node[{st},anchor={anc}] at ({x:.2f},{y:.2f}) {{{t}}};")
    for n, dx, yb in heritage or []:
        x, y = pos[n]; xu, yu = pos["Utilisateur"]
        tr([(x + CL / 2, y), (x + CL / 2, yb), (xu + dx, yb), (xu + dx, bas_classe("Utilisateur", yu))], "her")
    for A, ma, mb, B, nom, pts, aa, ab, (nx, ny, na) in liens:
        tr(pts); et(*pts[0], ma, aa); et(*pts[-1], mb, ab); et(nx, ny, nom, na, "nom")
    o.append(r"\end{tikzpicture}%")
    q = ["@startuml", "hide circle", "skinparam classAttributeIconSize 0", "skinparam class {\n  BackgroundColor white\n  HeaderBackgroundColor #DCE7F7\n  BorderColor #3A6EA5\n}"]
    for n in pos:
        at, me = CONCEPT[n]
        q += [f"class {n} {{"] + [f"  - {v}" for v in at.split("|") if v] + [f"  + {v}" for v in me.split("|")] + ["}"]
    q += [f"Utilisateur <|-- {h[0]}" for h in heritage or []]
    q += [f'{l[0]} "{l[1]}" -- "{l[2]}" {l[3]} : {l[4]}' for l in liens]
    add(num, slug, "\n".join(o), "\n".join(q + ["@enduml"]))


def liens_haut(C, r2, r3):
    """Liens SuperAdmin / AdminCabinet / Praticien - Cabinet, communs au diagramme global et au Sprint 1."""
    m = CL / 2; yp = r2 - 2.65
    xa, xb = C[1] + 0.55, C[1] + 3.4
    bs, ba = bas_classe("SuperAdmin", r2), bas_classe("AdminCabinet", r2)
    ys = r3 + 1.5
    return [
     ("SuperAdmin", "1", "0..*", "Cabinet", "administre", [(C[0]+m, bs), (C[0]+m, ys), (xa, ys), (xa, r3)], "north west", "south east", (C[0]+m+1.3, ys, "south")),
     ("AdminCabinet", "0..*", "1", "Cabinet", "gère", [(C[1]+m, ba), (C[1]+m, r3)], "north west", "south west", (C[1]+m, r3+2.5, "west")),
     ("Praticien", "1..*", "1", "Cabinet", "emploie", [(C[2], yp), (xb, yp), (xb, r3)], "south east", "south west", (xb, r3+1.8, "west"))]


# diagramme global (figure du chapitre 2)
C4, M = [0, 5.0, 10.0, 15.0], CL / 2
R2, R3, R4 = -4.75, -10.4, -16.6
HER = [("SuperAdmin", 0.6, -3.95), ("AdminCabinet", 1.5, -4.15), ("Praticien", 2.4, -4.15), ("Patient", 3.3, -3.95)]
_bp, _br, _bc, _bt = bas_classe("Praticien", R2), bas_classe("RendezVous", R3), bas_classe("Cabinet", R3), bas_classe("Patient", R2)
conceptuel(3, "diagramme_de_classes_conceptuel", {
 "Utilisateur": (7.5, 0), "SuperAdmin": (C4[0], R2), "AdminCabinet": (C4[1], R2), "Praticien": (C4[2], R2), "Patient": (C4[3], R2),
 "Document": (C4[0], R3), "Cabinet": (C4[1], R3), "Email": (C4[2], R3), "RendezVous": (C4[3], R3),
 "Paiement": (C4[0], R4), "Abonnement": (C4[1], R4), "Visiteur": (C4[3], R4)}, liens_haut(C4, R2, R3) + [
 ("Praticien", "0..1", "0..*", "Email", "traite", [(C4[2]+M, _bp), (C4[2]+M, R3)], "north east", "south east", (C4[2]+M, (_bp+R3)/2, "east")),
 ("Praticien", "1", "0..*", "RendezVous", "assure", [(C4[2]+CL, -7.4), (C4[3]+0.6, -7.4), (C4[3]+0.6, R3)], "south west", "south west", (C4[3]+0.6, -8.6, "east")),
 ("Patient", "0..1", "0..*", "RendezVous", "réserve", [(C4[3]+2.7, _bt), (C4[3]+2.7, R3)], "north west", "south west", (C4[3]+2.7, -8.6, "west")),
 ("RendezVous", "0..*", "0..1", "Visiteur", "réserve", [(C4[3]+M, _br), (C4[3]+M, R4)], "north west", "south west", (C4[3]+M, (_br+R4)/2, "east")),
 ("Document", "0..*", "1", "Cabinet", "possède", [(C4[0]+CL, -11.6), (C4[1], -11.6)], "north west", "north east", ((C4[0]+CL+C4[1])/2, -11.6, "south")),
 ("Cabinet", "1", "0..*", "Email", "reçoit", [(C4[1]+CL, -11.6), (C4[2], -11.6)], "north west", "north east", ((C4[1]+CL+C4[2])/2, -11.6, "south")),
 ("Email", "0..1", "0..1", "RendezVous", "génère", [(C4[2]+CL, -12.4), (C4[3], -12.4)], "north west", "north east", ((C4[2]+CL+C4[3])/2, -12.4, "south")),
 ("Paiement", "0..*", "1", "Abonnement", "contient", [(C4[0]+CL, -17.8), (C4[1], -17.8)], "north west", "north east", ((C4[0]+CL+C4[1])/2, -17.8, "south")),
 ("Cabinet", "1", "0..*", "Abonnement", "souscrit", [(C4[1]+M, _bc), (C4[1]+M, R4)], "north west", "south west", (C4[1]+M, (_bc+R4)/2, "east")),
], HER)

# ------------------------------------------------------------------ 4
add(4, "architecture_technique_de_la_solution", r"""\definecolor{aBleu}{HTML}{1D5FBF}\definecolor{aVert}{HTML}{2E7D32}\definecolor{aViolet}{HTML}{7B3FA0}%
\definecolor{aOrange}{HTML}{D9730D}\definecolor{aTurq}{HTML}{00798C}\definecolor{aRouge}{HTML}{B83232}\definecolor{aGris}{HTML}{55606E}%
\definecolor{aFond}{HTML}{F3F7FC}%
\begin{tikzpicture}[font=\footnotesize,
  svc/.style={draw=#1,very thick,rounded corners=4pt,align=center,text width=3.2cm,minimum height=1.9cm,inner sep=3pt,fill=#1!14},
  ext/.style={draw=aGris,thick,dashed,rounded corners=4pt,align=center,text width=2.55cm,minimum height=1.35cm,inner sep=3pt,fill=aGris!9},
  flux/.style={dfl,very thick,draw=#1},
  duo/.style={flux=#1,{Stealth[length=2mm]}-{Stealth[length=2mm]}},
  lint/.style={dlab,fill=aFond,text=#1!80!black},
  lext/.style={dlab,text=#1!80!black}]
  \draw[very thick,draw=aBleu!70!black,rounded corners=8pt,fill=aFond] (-2.5,1.75) rectangle (14.7,-9.0);
  \node[fill=aBleu!70!black,text=white,rounded corners=3pt,font=\small\bfseries,inner sep=5pt] at (6.1,-9.0) {Docker Compose - réseau cabinet\_network};
  % services
  \node[svc=aBleu] (front) at (0,0) {\textbf{\textcolor{aBleu}{Frontend}}\\React, Vite,\\servi par Nginx\\(port 5173)};
  \node[svc=aVert] (back) at (6.3,0) {\textbf{\textcolor{aVert}{Backend}}\\Node.js, Express,\\API REST\\(port 5000)};
  \node[svc=aOrange] (n8n) at (12.6,0) {\textbf{\textcolor{aOrange!85!black}{n8n}}\\moteur de workflows\\(port 5678)};
  \node[svc=aRouge] (prom) at (0,-3.9) {\textbf{\textcolor{aRouge}{Prometheus}}\\collecte des métriques\\(port 9090)};
  \node[draw=aTurq,very thick,cylinder,shape border rotate=90,aspect=0.25,align=center,minimum width=3.2cm,minimum height=1.9cm,fill=aTurq!14] (mongo) at (6.3,-3.9) {\textbf{\textcolor{aTurq}{MongoDB 7}}\\(port 27017)};
  \node[svc=aViolet] (ai) at (12.6,-3.9) {\textbf{\textcolor{aViolet}{Service IA}}\\Python, FastAPI\\(port 8000)};
  \node[svc=aRouge] (graf) at (0,-7.3) {\textbf{\textcolor{aRouge}{Grafana}}\\visualisation\\(port 3000)};
  % acteurs et services externes
  \node[ext] (nav) at (-1.55,4.3) {\textbf{Navigateur}\\(praticiens,\\admins)};
  \node[ext] (pub) at (1.55,4.3) {\textbf{Navigateur}\\(patients)};
  \node[ext] (gapi) at (4.75,4.3) {\textbf{API Google}\\(OAuth, Gmail,\\Calendar)};
  \node[ext] (pay) at (7.85,4.3) {\textbf{Paiement}\\(Stripe, PayPal,\\mode test)};
  \node[ext] (src) at (12.6,4.3) {\textbf{Sources}\\d'e-mails\\externes};
  % flux
  \draw[flux=aBleu] (nav.south) -- node[lext=aBleu,pos=0.4]{HTTP} (nav.south |- front.north);
  \draw[flux=aBleu] (pub.south) -- node[lext=aBleu,pos=0.4]{HTTP} (pub.south |- front.north);
  \draw[duo=aVert] (gapi.south) -- node[lext=aVert,pos=0.4]{OAuth, e-mails,\\agenda} (gapi.south |- back.north);
  \draw[duo=aVert] (pay.south) -- node[lext=aVert,pos=0.4]{paiement,\\vérification} (pay.south |- back.north);
  \draw[flux=aOrange] (src) -- node[lext=aOrange,pos=0.4]{webhook\\ingest-email} (n8n);
  \draw[flux=aBleu] (front) -- node[lint=aBleu]{REST / JSON\\+ JWT} (back);
  \draw[duo=aOrange] (n8n) -- node[lint=aOrange]{REST / JSON\\webhooks} (back);
  \draw[flux=aTurq] (back) -- node[lint=aTurq]{Mongoose} (mongo);
  \draw[flux=aViolet] (back.south east) -- node[lint=aViolet]{REST / JSON} (ai.north west);
  \draw[flux=aRouge] (prom.north east) -- node[lint=aRouge]{GET /metrics} (back.south west);
  \draw[flux=aRouge] (graf) -- node[lint=aRouge]{requêtes} (prom);
  % légende
  \draw[draw=aGris!60,rounded corners=4pt,fill=white] (3.5,-6.15) rectangle (14.2,-8.3);
  \node[anchor=west,font=\footnotesize\bfseries] at (3.65,-6.5) {Légende};
  \foreach \x/\y/\c/\t in {3.8/-7.1/aBleu/Présentation,7.3/-7.1/aVert/Logique métier,10.8/-7.1/aTurq/Données,
                           3.8/-7.8/aViolet/Analyse par IA,7.3/-7.8/aOrange/Automatisation,10.8/-7.8/aRouge/Supervision}{
    \draw[draw=\c,very thick,rounded corners=1.5pt,fill=\c!14] (\x,\y-0.15) rectangle ++(0.5,0.3);
    \node[anchor=west] at (\x+0.55,\y) {\t};}
  \draw[draw=aGris,thick,dashed,rounded corners=1.5pt,fill=aGris!9] (7.3,-6.65) rectangle ++(0.5,0.3);
  \node[anchor=west] at (7.85,-6.5) {Acteur ou service externe};
\end{tikzpicture}%""",
"@startuml\n" + PUML_STYLE + """skinparam componentStyle rectangle
skinparam rectangle {
  BorderColor #55606E
}

rectangle "**Navigateur**\\n(praticiens, admins)" as NavPro #ECEEF0
rectangle "**Navigateur**\\n(patients)" as NavPat #ECEEF0
rectangle "**API Google**\\n(OAuth, Gmail, Calendar)" as Google #ECEEF0
rectangle "**Paiement**\\n(Stripe, PayPal, mode test)" as Pay #ECEEF0
rectangle "**Sources**\\nd'e-mails externes" as Sources #ECEEF0

rectangle "Docker Compose - réseau cabinet_network" #F3F7FC {
  component "**Frontend**\\nReact, Vite, servi par Nginx\\n(port 5173)" as Front #DFE9F6
  component "**Backend**\\nNode.js, Express, API REST\\n(port 5000)" as Back #E2EDE3
  component "**n8n**\\nmoteur de workflows\\n(port 5678)" as N8N #FAECDD
  component "**Service IA**\\nPython, FastAPI\\n(port 8000)" as IA #EDE4F2
  database "**MongoDB 7**\\n(port 27017)" as Mongo #DBECEF
  component "**Prometheus**\\ncollecte des métriques\\n(port 9090)" as Prom #F5E2E2
  component "**Grafana**\\nvisualisation\\n(port 3000)" as Graf #F5E2E2
}

NavPro -[#1D5FBF]-> Front : HTTP
NavPat -[#1D5FBF]-> Front : HTTP
Front -[#1D5FBF]-> Back : REST / JSON + JWT
Back -[#7B3FA0]-> IA : REST / JSON
Back -[#00798C]-> Mongo : Mongoose
Back <-[#2E7D32]-> Google : OAuth, e-mails, agenda
Back <-[#2E7D32]-> Pay : paiement, vérification
N8N <-[#D9730D]-> Back : REST / JSON, webhooks
Sources -[#D9730D]-> N8N : webhook ingest-email
Prom -[#B83232]-> Back : GET /metrics
Graf -[#B83232]-> Prom : requêtes
@enduml""")

# ------------------------------------------------------------------ 5
conceptuel(5, "diagramme_de_classes_du_sprint_1", {
 "Utilisateur": (7.5, 0), "SuperAdmin": (C4[0], R2), "AdminCabinet": (C4[1], R2), "Praticien": (C4[2], R2), "Patient": (C4[3], R2),
 "Cabinet": (C4[1], -9.6)}, liens_haut(C4, R2, -9.6), HER)

# ------------------------------------------------------------------ 6
add(6, "flux_dauthentification_et_de_controle_des_acces", r"""\definecolor{fBleu}{HTML}{1D5FBF}\definecolor{fVert}{HTML}{2E7D32}\definecolor{fViolet}{HTML}{7B3FA0}%
\definecolor{fOrange}{HTML}{D9730D}\definecolor{fRouge}{HTML}{C8283F}\definecolor{fGris}{HTML}{55606E}%
\begin{tikzpicture}[font=\footnotesize,
  et/.style={draw=#1,very thick,rounded corners=4pt,align=center,text width=2.75cm,minimum height=1.2cm,inner sep=2.5pt,fill=#1!13},
  rej/.style={et=fRouge,text width=2.2cm,minimum height=0.88cm},
  test/.style={draw=fOrange,very thick,diamond,minimum size=0.65cm,inner sep=0pt,fill=fOrange!15},
  fl/.style={-{Stealth[length=2.2mm]},very thick,draw=#1,rounded corners=4pt},
  cond/.style={font=\scriptsize\bfseries,text=#1,inner sep=3pt},
  phase/.style={fill=#1,text=white,rounded corners=3pt,font=\footnotesize\bfseries,inner sep=4pt,anchor=west},
  ini/.style={circle,fill=fGris,minimum size=3.2mm,inner sep=0pt},
  fin/.style={circle,draw=fGris,thick,fill=fGris,minimum size=2.8mm,inner sep=0pt,outer sep=0.9mm,double=white,double distance=0.7mm}]
  \draw[thick,draw=fBleu!60,rounded corners=6pt,fill=fBleu!4] (-0.85,1.02) rectangle (17.95,-2.0);
  \draw[thick,draw=fViolet!60,rounded corners=6pt,fill=fViolet!4] (-0.85,-2.8) rectangle (17.95,-5.87);
  \node[phase=fBleu] at (2.3,1.02) {1. Connexion};
  \node[phase=fViolet] at (2.3,-2.8) {2. Requête protégée};
  % connexion
  \node[ini] (i) at (-0.4,0) {};
  \node[et=fGris] (l1) at (1.75,0) {\textbf{Identifiants}\\e-mail et\\mot de passe};
  \node[et=fBleu] (l2) at (5.35,0) {\textbf{\textcolor{fBleu}{Contrôle}}\\empreinte bcrypt,\\compte actif};
  \node[test] (t0) at (7.85,0) {};
  \node[et=fVert] (l3) at (10.9,0) {\textbf{\textcolor{fVert}{Jeton JWT}}\\signé, valable\\sept jours};
  \node[et=fBleu] (l4) at (15.6,0) {\textbf{\textcolor{fBleu}{Navigateur}}\\jeton conservé,\\espace selon le rôle};
  \node[rej,text width=5.9cm] (r0) at (7.85,-1.42) {\textbf{\textcolor{fRouge}{Rejet 401 ou 403}}\\identifiants invalides ou compte désactivé};
  \node[fin] (f0) at (4.05,-1.42) {};
  \draw[fl=fGris] (i) -- (l1); \draw[fl=fGris] (l1) -- (l2); \draw[fl=fBleu] (l2) -- (t0);
  \draw[fl=fVert] (t0) -- node[cond=fVert,above]{valides} (l3); \draw[fl=fVert] (l3) -- (l4);
  \draw[fl=fRouge] (t0) -- (r0); \draw[fl=fRouge] (r0) -- (f0);
  % requête protégée
  \node[et=fGris] (a) at (1.75,-3.83) {\textbf{Requête}\\jeton dans l'en-tête\\\texttt{Authorization}};
  \node[et=fViolet] (p) at (5.35,-3.83) {\textbf{\textcolor{fViolet}{\texttt{protect}}}\\jeton vérifié,\\utilisateur chargé};
  \node[test] (t1) at (7.85,-3.83) {};
  \node[et=fViolet] (z) at (10.35,-3.83) {\textbf{\textcolor{fViolet}{\texttt{authorize}}}\\rôle vérifié, si\\la route l'exige};
  \node[test] (t2) at (12.85,-3.83) {};
  \node[et=fBleu] (r) at (15.6,-3.83) {\textbf{\textcolor{fBleu}{Route}}\\données filtrées\\sur le cabinet};
  \node[rej,text width=3.5cm] (x1) at (7.85,-5.27) {\textbf{\textcolor{fRouge}{Rejet 401}}\\jeton absent ou invalide};
  \node[rej,text width=2.6cm] (x2) at (12.5,-5.27) {\textbf{\textcolor{fRouge}{Rejet 403}}\\rôle non autorisé};
  \node[et=fVert,text width=2.6cm,minimum height=0.88cm] (ok) at (15.6,-5.27) {\textbf{\textcolor{fVert}{Réponse 200}}\\contenu renvoyé};
  \node[fin] (f1) at (5.25,-5.27) {}; \node[fin] (f2) at (10.45,-5.27) {}; \node[fin] (f3) at (17.5,-5.27) {};
  \draw[fl=fVert] (l4.south) -- (15.6,-2.38) -- node[cond=fVert,fill=white,pos=0.5]{le jeton accompagne chaque requête} (1.75,-2.38) -- (a.north);
  \draw[fl=fGris] (a) -- (p); \draw[fl=fViolet] (p) -- (t1); \draw[fl=fVert] (t1) -- (z);
  \draw[fl=fViolet] (z) -- (t2); \draw[fl=fVert] (t2) -- (r); \draw[fl=fVert] (r.south -| ok) -- (ok);
  \draw[fl=fRouge] (t1) -- (x1); \draw[fl=fRouge] (x1) -- (f1);
  \draw[fl=fRouge] (t2) -- (t2 |- x2.north); \draw[fl=fRouge] (x2) -- (f2);
  \draw[fl=fVert] (ok) -- (f3);
\end{tikzpicture}%""",
PA + """start
partition "1. Connexion" #F5F8FC {
  :**Identifiants**
  e-mail et mot de passe;
  #DFE9F6:**Contrôle**
  empreinte bcrypt, compte actif;
  if () then ([identifiants invalides ou compte désactivé])
    #F8E1E4:**Rejet 401 ou 403**
    aucune session;
    stop
  else ([valides])
  endif
  #E2EDE3:**Jeton JWT**
  signé, valable sept jours;
  #DFE9F6:**Navigateur**
  jeton conservé, espace selon le rôle;
}
partition "2. Requête protégée" #F9F6FB {
  :**Requête**
  jeton dans l'en-tête Authorization;
  #EDE4F2:**protect**
  jeton vérifié, utilisateur chargé;
  if () then ([jeton absent ou invalide])
    #F8E1E4:**Rejet 401**
    non autorisé;
    stop
  else ([sinon])
  endif
  #EDE4F2:**authorize**
  rôle vérifié, si la route l'exige;
  if () then ([rôle non autorisé])
    #F8E1E4:**Rejet 403**
    accès interdit;
    stop
  else ([sinon])
  endif
  #DFE9F6:**Route**
  données filtrées sur le cabinet;
  #E2EDE3:**Réponse 200**
  contenu renvoyé;
}
stop
@enduml""")

# ------------------------------------------------------------------ 7
cas(7, "diagramme_de_cas_dutilisation_du_sprint_1", "Sprint 1 - Accès multi-cabinet", (3, 0.9, 16.6, -6.4),
 {"Praticien": ("Praticien", 1, -1.3, "h"), "SuperAdmin": ("Super-admin", 1, -4.3, "h")},
 {"U4": ("S'inscrire et créer son cabinet", 6.2, -0.5), "U1": ("Accéder aux fonctionnalités\nréservées à son rôle", 6.2, -1.8),
  "U2": ("S'authentifier", 6.2, -3.1), "U3": ("Consulter son profil", 6.2, -4.4),
  "U5": ("Superviser la plateforme", 6.2, -5.7), "I1": ("Contrôler le jeton\net le rôle", 13.8, -3.1)},
 {"Praticien": ["U4", "U1", "U2", "U3"], "SuperAdmin": ["U2", "U3", "U5"]},
 [("U1", ".east", "I1", ".north west"), ("U5", ".east", "I1", ".south west")])

# ------------------------------------------------------------------ 8, 9, 10
sequence(8, "diagramme_de_sequence_du_cas_dutilisation_sinscrire_et_creer", ["actor Praticien", "Interface", "API (auth)", "MongoDB"], """
Praticien -> Interface : saisit ses informations
Interface -> API : POST /api/auth/register
API -> MongoDB : User.findOne(email)
MongoDB --> API : résultat
alt adresse déjà utilisée
API --> Interface : 400 e-mail déjà utilisé
else adresse libre
API -> MongoDB : Clinic.create(nom, type)
MongoDB --> API : cabinet
API -> API : hachage du mot de passe (bcrypt)
API -> MongoDB : User.create(..., clinicId)
MongoDB --> API : utilisateur
API -> API : signer le jeton (7 jours)
API --> Interface : 201 utilisateur + jeton
Interface --> Praticien : espace professionnel
end""")
sequence(9, "diagramme_de_sequence_du_cas_dutilisation_sauthentifier", ["actor Praticien", "Interface", "API (auth)", "MongoDB"], """
Praticien -> Interface : saisit ses identifiants
Interface -> API : POST /api/auth/login
API -> MongoDB : User.findOne(email).populate(clinic)
MongoDB --> API : utilisateur
API -> API : matchPassword() (bcrypt)
alt utilisateur inconnu ou mot de passe erroné
API --> Interface : 401 identifiants invalides
else identifiants corrects
API -> API : signer le jeton (7 jours)
API --> Interface : 200 profil + jeton
Interface -> Interface : conserver le jeton, orienter selon le rôle
Interface --> Praticien : espace selon le rôle
end""")
sequence(10, "diagramme_de_sequence_du_cas_dutilisation_acceder_aux_foncti", ["actor Praticien", "Interface", "protect", "authorize", "Route", "MongoDB"], """
Praticien -> Interface : modifie les paramètres
Interface -> protect : PUT /api/clinics/settings + jeton
protect -> protect : jwt.verify(jeton)
protect -> MongoDB : User.findById(id)
MongoDB --> protect : utilisateur
alt jeton absent ou invalide
protect --> Interface : 401
else jeton valide
protect -> authorize : next()
alt rôle non autorisé
authorize --> Interface : 403
else rôle autorisé
authorize -> Route : next()
Route -> MongoDB : mise à jour (clinicId)
MongoDB --> Route : cabinet
Route --> Interface : 200 paramètres
Interface --> Praticien : confirmation
end
end""")

# ------------------------------------------------------------------ 11
D3 = [0, 6.1, 12.2]
conceptuel(11, "diagramme_de_classes_du_sprint_2", {"Cabinet": (D3[0], 0), "Email": (D3[1], 0), "Praticien": (D3[2], 0)}, [
 ("Cabinet", "1", "0..*", "Email", "reçoit", [(D3[0]+CL, -1.6), (D3[1], -1.6)], "north west", "north east", ((D3[0]+CL+D3[1])/2, -1.6, "south")),
 ("Praticien", "0..1", "0..*", "Email", "traite", [(D3[2], -1.6), (D3[1]+CL, -1.6)], "north east", "north west", ((D3[1]+CL+D3[2])/2, -1.6, "south")),
 ("Cabinet", "1", "1..*", "Praticien", "emploie", [(D3[0]+M, bas_classe("Cabinet", 0)), (D3[0]+M, -5.2), (D3[2]+M, -5.2), (D3[2]+M, bas_classe("Praticien", 0))], "north west", "north west", (D3[1]+M, -5.2, "south"))])

# ------------------------------------------------------------------ 12
add(12, "etapes_de_lanalyse_dun_e_mail", T0 + r"""
  \node[dini] (i) at (-2.3,0) {};
  \node[dboite] (a) at (0,0) {E-mail reçu\\(objet + corps)};
  \node[dboite] (b) at (4,0) {Normalisation\\(concaténation,\\minuscules)};
  \node[ddec] (d) at (8,0) {Motif\\d'injection ?};
  \node[dboite] (c) at (12.2,0) {Recherche des mots-clés\\par ordre de priorité};
  \node[dboite] (e) at (16.2,0) {Extraction des entités\\(date, heure,\\téléphone)};
  \node[dboite] (n) at (8,-2.6) {Neutralisé,\\confiance 0,99};
  \node[dfin] (f1) at (5.4,-2.6) {};
  \node[dboite] (r) at (16.2,-2.6) {Réponse : intention,\\confiance, entités,\\urgence};
  \node[dboite] (p) at (12.2,-2.6) {API : décision\\et statut};
  \node[dfin] (f2) at (12.2,-4.2) {};
  \draw[dfl] (i) -- (a); \draw[dfl] (a) -- (b); \draw[dfl] (b) -- (d);
  \draw[dfl] (d) -- node[dlab,above,yshift=1pt]{[non]} (c); \draw[dfl] (d) -- node[dlab]{[oui]} (n);
  \draw[dfl] (n) -- (f1); \draw[dfl] (c) -- (e); \draw[dfl] (e) -- (r); \draw[dfl] (r) -- (p); \draw[dfl] (p) -- (f2);""" + T1,
PA + """start
:E-mail reçu
(objet + corps);
:Normalisation
(concaténation, minuscules);
if (Motif d'injection ?) then ([oui])
  :Neutralisé,
  confiance 0,99;
  stop
else ([non])
  :Recherche des mots-clés
  par ordre de priorité;
  :Extraction des entités
  (date, heure, téléphone);
  :Réponse : intention, confiance,
  entités, urgence;
  :API : décision et statut;
  stop
endif
@enduml""")

# ------------------------------------------------------------------ 13
cas(13, "diagramme_de_cas_dutilisation_du_sprint_2", "Sprint 2 - Traitement des e-mails", (3, 0.9, 17.2, -8.5),
 {"Praticien": ("Praticien", 1, -4.0, "h"), "Gmail": ("Google Gmail", 19.6, -2.3, "s"), "N8N": ("n8n", 19.6, -5.9, "s")},
 {"U1": ("Rechercher et filtrer\nles e-mails", 6.2, -1.2), "U2": ("Consulter les statistiques", 6.2, -3.2),
  "U3": ("Consulter les e-mails analysés", 6.2, -5.6), "U4": ("Approuver ou modifier\nun brouillon", 6.2, -7.7),
  "R1": ("Proposer des créneaux libres", 13.8, -0.5), "R2": ("Router un e-mail reçu\nvers son praticien", 13.8, -2.3),
  "R3": ("Analyser et classer l'e-mail", 13.8, -4.1), "R4": ("Transmettre un e-mail reçu", 13.8, -5.9),
  "R5": ("S'authentifier", 13.8, -7.7)},
 {"Praticien": ["U1", "U2", "U3", "U4"], "N8N": ["R4"], "Gmail": ["R2"]},
 [("R2", "", "R3", ""), ("R2", "", "R1", ""), ("R4", "", "R3", ""), ("U3", ".south east", "R5", ".170"), ("U4", ".east", "R5", ".west")])

# ------------------------------------------------------------------ 14, 15
sequence(14, "diagramme_de_sequence_du_cas_dutilisation_router_un_e_mail_r", ["Google", "API (routage)", "Service IA", "Disponibilités", "MongoDB"], """
Google -> API : POST /api/webhooks/google/gmail
API -> MongoDB : Integration.findOne(boîte réceptrice)
MongoDB --> API : intégration
alt boîte non reliée
API --> Google : 202 file non résolue
else boîte reliée
API -> MongoDB : Email.findOne(intégration, messageId)
MongoDB --> API : doublon ?
API -> Service IA : POST /api/ai/classify
Service IA --> API : intention, entités
API -> Disponibilités : calculer les créneaux (date demandée)
Disponibilités --> API : 3 créneaux libres
API -> API : préparer le brouillon
API -> MongoDB : enregistrer Email, EmailDraft, Conversation
API --> Google : 201 e-mail routé
end""")
sequence(15, "diagramme_de_sequence_du_cas_dutilisation_approuver_ou_modif", ["actor Praticien", "Interface", "API (e-mails)", "API Gmail", "MongoDB"], """
Praticien -> Interface : modifie et approuve le brouillon
Interface -> API : POST /api/emails/:id/approve
API -> MongoDB : Email.findOne(id, clinicId)
MongoDB --> API : e-mail
alt e-mail introuvable dans le cabinet
API --> Interface : 404
else e-mail trouvé
API -> MongoDB : enregistrer (VALIDATED_AND_SENT)
API -> API Gmail : envoyer la réponse
API Gmail --> API : message envoyé
API -> MongoDB : EmailDraft (APPROVED), AuditLog
API --> Interface : 200 réponse approuvée
Interface --> Praticien : confirmation
end""")

# ------------------------------------------------------------------ 16
_yv = -4.0
conceptuel(16, "diagramme_de_classes_du_sprint_3", {"Praticien": (D3[0], 0), "RendezVous": (D3[1], -1.6), "Patient": (D3[2], 0), "Email": (D3[0], -4.6), "Visiteur": (D3[2], _yv)}, [
 ("Praticien", "1", "0..*", "RendezVous", "assure", [(D3[0]+CL, -2.4), (D3[1], -2.4)], "north west", "north east", ((D3[0]+CL+D3[1])/2, -2.4, "south")),
 ("Email", "0..1", "0..1", "RendezVous", "génère", [(D3[0]+CL, -5.2), (D3[1], -5.2)], "north west", "north east", ((D3[0]+CL+D3[1])/2, -5.2, "south")),
 ("Patient", "0..1", "0..*", "RendezVous", "réserve", [(D3[2], -1.9), (D3[1]+CL, -1.9)], "north east", "north west", ((D3[1]+CL+D3[2])/2, -1.9, "south")),
 ("Visiteur", "0..1", "0..*", "RendezVous", "réserve", [(D3[2], -4.9), (D3[1]+CL, -4.9)], "north east", "north west", ((D3[1]+CL+D3[2])/2, -4.9, "south"))])

# ------------------------------------------------------------------ 17
cas(17, "diagramme_de_cas_dutilisation_du_sprint_3", "Sprint 3 - Agenda et réservation", (3, 0.9, 17.7, -8.2),
 {"Praticien": ("Praticien", 1, -2.5, "h"), "Patient": ("Patient", 19.7, -0.8, "h"), "Visiteur": ("Visiteur", 19.7, -3.9, "h")},
 {"U1": ("Consulter l'agenda", 6, -0.6), "U2": ("Définir ses disponibilités", 6, -1.9),
  "U3": ("Annuler un rendez-vous", 6, -3.2), "U4": ("Créer un rendez-vous", 6, -4.5),
  "V2": ("Consulter son espace patient", 14.2, -0.6), "V1": ("Rechercher un praticien", 14.2, -1.8),
  "V3": ("Gérer son rendez-vous\npar lien sécurisé", 14.2, -3.0), "V4": ("Consulter les créneaux\ndisponibles", 14.2, -4.3),
  "V5": ("Réserver sans compte", 14.2, -5.7), "I1": ("Calculer les créneaux\ndisponibles", 8.6, -7.3)},
 {"Praticien": ["U1", "U2", "U3", "U4"], "Patient": ["V2"], "Visiteur": ["V1", "V3", "V4", "V5"]},
 [("U4", ".south", "I1", ".north west"), ("V4", ".west", "I1", ".north"), ("V5", ".south west", "I1", ".east")], [("Patient", "Visiteur")])

# ------------------------------------------------------------------ 18, 19, 20
sequence(18, "diagramme_de_sequence_du_cas_dutilisation_reserver_sans_comp", ["actor Visiteur", "Portail", "API (réservation)", "MongoDB", "Google Calendar"], """
Visiteur -> Portail : choisit un créneau, saisit ses coordonnées
Portail -> API : POST /api/public/bookings
API -> MongoDB : Appointment.findOne(clé d'idempotence)
alt clé déjà utilisée
API --> Portail : 200 rendez-vous existant
else nouvelle demande
API -> MongoDB : Appointment.findOne(conflit)
alt créneau occupé
API --> Portail : 409
else créneau libre
API -> MongoDB : créer Patient et DoctorPatient
API -> MongoDB : Appointment.create(CONFIRMED)
API ->> Google Calendar : créer l'événement (asynchrone)
API --> Portail : 201 jeton de gestion
Portail --> Visiteur : confirmation + lien
end
end""")
sequence(19, "diagramme_de_sequence_du_cas_dutilisation_creer_un_rendez_vo", ["actor Praticien", "Interface", "API (rendez-vous)", "MongoDB"], """
Praticien -> Interface : saisit le rendez-vous
Interface -> API : POST /api/appointments
API -> MongoDB : Appointment.findOne(conflit)
MongoDB --> API : résultat
alt créneau déjà réservé
API --> Interface : 409 conflit détecté
else créneau libre
API -> MongoDB : Appointment.create(...)
alt erreur d'unicité (requête concurrente)
API --> Interface : 409 double réservation empêchée
else création réussie
MongoDB --> API : rendez-vous
API -> MongoDB : AuditLog.create(APPOINTMENT_CREATED)
API --> Interface : 201 rendez-vous
Interface --> Praticien : rendez-vous affiché
end
end""")
sequence(20, "diagramme_de_sequence_de_la_connexion_du_compte_google_du_ca", ["actor Super-admin", "Interface", "API (intégrations)", "Google OAuth", "MongoDB"], """
Super-admin -> Interface : connecte le compte Google
Interface -> API : GET /api/integrations/google/connect
API -> API : générer et mémoriser state
API --> Interface : URL d'autorisation
Interface -> Google OAuth : redirection vers Google
Google OAuth --> Interface : consentement
Google OAuth -> API : GET /google/callback (code, state)
API -> API : vérifier state
API -> Google OAuth : échanger le code
Google OAuth --> API : jetons
API -> API : chiffrer les jetons (AES-256-GCM)
API -> MongoDB : Integration (CONNECTED)
API --> Interface : intégration connectée
Interface --> Super-admin : intégration connectée""")

# ------------------------------------------------------------------ 21
add(21, "workflow_dingestion_dun_e_mail_externe", T0 + r"""
  \node[dini] (i1) at (-2.3,0.95) {}; \node[dini] (i2) at (-2.3,-0.95) {};
  \node[dboite] (w) at (0,0.95) {Webhook\\ingest-email};
  \node[dboite] (m) at (0,-0.95) {Déclenchement\\manuel (test)};
  \node[dfus] (g) at (2.7,0) {};
  \node[dboite] (n) at (5.2,0) {Normalisation\\de l'e-mail};
  \node[dboite,text width=4cm] (p) at (9.6,0) {Requête HTTP\\POST /api/emails/ingest\\(clé interne)};
  \node[ddec] (d) at (13.8,0) {Urgence\\vitale ?};
  \node[dboite] (e) at (17.8,0) {Déclencher l'escalade};
  \node[dfus] (h) at (13.8,-2) {};
  \node[dboite] (r) at (9.6,-2) {Résultat\\(décision, réponse)};
  \node[dfin] (f) at (6.8,-2) {};
  \draw[dfl] (i1) -- (w); \draw[dfl] (i2) -- (m); \draw[dfl] (w.east) -| (g); \draw[dfl] (m.east) -| (g);
  \draw[dfl] (g) -- (n); \draw[dfl] (n) -- (p); \draw[dfl] (p) -- (d);
  \draw[dfl] (d) -- node[dlab,above,yshift=1pt]{[oui]} (e); \draw[dfl] (d) -- node[dlab]{[non]} (h);
  \draw[dfl] (e) |- (h); \draw[dfl] (h) -- (r); \draw[dfl] (r) -- (f);""" + T1,
PA + """split
  -[hidden]->
  :Webhook ingest-email;
split again
  -[hidden]->
  :Déclenchement manuel (test);
end split
:Normalisation de l'e-mail;
:Requête HTTP
POST /api/emails/ingest
(clé interne);
if (Urgence vitale ?) then ([oui])
  :Déclencher l'escalade;
else ([non])
endif
:Résultat
(décision, réponse);
stop
@enduml""")

# ------------------------------------------------------------------ 22
add(22, "workflow_de_rappel_des_rendez_vous_la_veille", T0 + r"""
  \node[dini] (i1) at (-2.3,0.95) {}; \node[dini] (i2) at (-2.3,-0.95) {};
  \node[dboite] (w) at (0,0.95) {Planificateur\\(chaque jour à 8 h)};
  \node[dboite] (m) at (0,-0.95) {Déclenchement\\manuel};
  \node[dfus] (g) at (2.7,0) {};
  \node[dboite] (n) at (5.3,0) {Requête HTTP\\GET reminders-due};
  \node[dboite] (p) at (9.3,0) {Séparation de la liste\\(un élément\\par rendez-vous)};
  \node[dboite] (s) at (13.3,0) {Requête HTTP\\POST send-reminder};
  \node[dboite] (a) at (17.3,0) {API : rappel envoyé\\par Gmail,\\rendez-vous marqué};
  \node[dfin] (f) at (17.3,-1.7) {};
  \draw[dfl] (i1) -- (w); \draw[dfl] (i2) -- (m); \draw[dfl] (w.east) -| (g); \draw[dfl] (m.east) -| (g);
  \draw[dfl] (g) -- (n); \draw[dfl] (n) -- (p); \draw[dfl] (p) -- (s); \draw[dfl] (s) -- (a); \draw[dfl] (a) -- (f);""" + T1,
PA + """split
  -[hidden]->
  :Planificateur
  (chaque jour à 8 h);
split again
  -[hidden]->
  :Déclenchement manuel;
end split
:Requête HTTP
GET reminders-due;
:Séparation de la liste
(un élément par rendez-vous);
:Requête HTTP
POST send-reminder;
:API : rappel envoyé par Gmail,
rendez-vous marqué;
stop
@enduml""")

# ------------------------------------------------------------------ 23
cas(23, "diagramme_de_cas_dutilisation_du_sprint_4", "Sprint 4 - Automatisation et intégrations", (2.6, 0.9, 17.2, -8.2),
 {"SuperAdmin": ("Super-admin", 0.6, -1.8, "h"), "N8N": ("n8n", 0.3, -5.8, "s"), "Google": ("Google", 19.6, -1.4, "s"), "Patient": ("Patient", 19.2, -7.2, "h")},
 {"U1": ("Connecter le compte Google", 6.2, -0.6), "U2": ("Connecter WhatsApp Business", 6.2, -1.9),
  "U3": ("Consulter et déconnecter\nles intégrations", 6.2, -3.2), "U4": ("Transmettre un e-mail reçu", 6.2, -4.6),
  "U5": ("Alerter le praticien\nen cas d'urgence", 6.2, -5.9), "U6": ("Envoyer les rappels\nde la veille", 6.2, -7.2),
  "R1": ("Autoriser l'accès (OAuth)", 13.9, -0.6), "R2": ("Synchroniser un rendez-vous\navec Google Calendar", 13.9, -2.2),
  "R3": ("Signaler l'envoi du rappel", 13.9, -5.2)},
 {"SuperAdmin": ["U1", "U2", "U3"], "N8N": ["U4", "U5", "U6"], "Google": ["R1", "R2"], "Patient": ["U6"]},
 [("U1", "", "R1", ""), ("U6", ".north east", "R3", ".west")])

# ------------------------------------------------------------------ 24
sequence(24, "diagramme_de_sequence_du_cas_dutilisation_envoyer_les_rappel", ["Workflow n8n", "API (rendez-vous)", "MongoDB", "API Gmail"], """
Workflow n8n -> Workflow n8n : déclenchement à 8 h
Workflow n8n -> API : GET /reminders-due
API -> MongoDB : find(date = demain, actif, non rappelé)
MongoDB --> API : liste
API --> Workflow n8n : rendez-vous du lendemain
loop pour chaque rendez-vous
Workflow n8n -> API : POST /send-reminder
API -> API Gmail : envoyer l'e-mail de rappel
API Gmail --> API : message envoyé
API -> MongoDB : save(reminderSent24h)
API --> Workflow n8n : 200
end""")

# ------------------------------------------------------------------ 25
_y5 = bas_classe("Cabinet", 0)
conceptuel(25, "diagramme_de_classes_du_sprint_5", {"Document": (C4[0], 0), "Cabinet": (C4[1], 0), "Abonnement": (C4[2], 0), "Paiement": (C4[3], 0), "SuperAdmin": (C4[0], -3.9)}, [
 ("Document", "0..*", "1", "Cabinet", "possède", [(C4[0]+CL, -1.4), (C4[1], -1.4)], "north west", "north east", ((C4[0]+CL+C4[1])/2, -1.4, "south")),
 ("Cabinet", "1", "0..*", "Abonnement", "souscrit", [(C4[1]+CL, -1.4), (C4[2], -1.4)], "north west", "north east", ((C4[1]+CL+C4[2])/2, -1.4, "south")),
 ("Abonnement", "1", "0..*", "Paiement", "contient", [(C4[2]+CL, -1.4), (C4[3], -1.4)], "north west", "north east", ((C4[2]+CL+C4[3])/2, -1.4, "south")),
 ("SuperAdmin", "1", "0..*", "Cabinet", "administre", [(C4[0]+CL, -5.2), (C4[1]+M, -5.2), (C4[1]+M, _y5)], "north west", "north west", (C4[1]+0.75, -5.2, "south"))])

# ------------------------------------------------------------------ 26
add(26, "cycle_de_vie_dun_abonnement", r"""\begin{tikzpicture}[font=\footnotesize,
  etat/.style={draw,thick,rounded corners=7pt,minimum width=3cm,minimum height=1.1cm,align=center,fill=black!4}]
  \node[dini] (i) at (-4.4,0) {};
  \node[etat] (tri) at (0,0) {\textbf{TRIALING}\\(essai)};
  \node[etat] (act) at (6.6,0) {\textbf{ACTIVE}\\(actif)};
  \node[etat] (due) at (6.6,-4) {\textbf{PAST\_DUE}\\(impayé)};
  \node[etat] (can) at (13.2,-2) {\textbf{CANCELED}\\(résilié)};
  \draw[dfl] (i) -- node[dlab,above,yshift=1pt]{souscription} (tri);
  \draw[dfl] (tri) -- node[dlab,above,yshift=1pt]{paiement réussi} (act);
  \draw[dfl] (tri) |- node[dlab,pos=0.75,above,yshift=1pt]{fin de l'essai} (due);
  \draw[dfl] ([xshift=-11mm]act.south) -- node[dlab]{fin de période\\sans paiement} ([xshift=-11mm]due.north);
  \draw[dfl] ([xshift=11mm]due.north) -- node[dlab]{paiement\\réussi} ([xshift=11mm]act.south);
  \draw[dfl] (act.east) -| node[dlab,pos=0.25,above,yshift=1pt]{résiliation} (can.north);
  \draw[dfl] (due.east) -- node[dlab]{résiliation} (can.south west);
  \draw[dfl] (can.south) |- node[dlab,pos=0.75,below]{réactivation} ([yshift=-3mm]due.east);
\end{tikzpicture}%""",
"@startuml\n" + PUML_STYLE + """hide empty description
skinparam state {
  BackgroundColor #F5F5F5
  BorderColor black
}

state "TRIALING\\n(essai)" as TRIALING
state "ACTIVE\\n(actif)" as ACTIVE
state "PAST_DUE\\n(impayé)" as PAST_DUE
state "CANCELED\\n(résilié)" as CANCELED

[*] --> TRIALING : souscription
TRIALING --> ACTIVE : paiement réussi
TRIALING --> PAST_DUE : fin de l'essai
ACTIVE --> PAST_DUE : fin de période\\nsans paiement
PAST_DUE --> ACTIVE : paiement réussi
ACTIVE --> CANCELED : résiliation
PAST_DUE --> CANCELED : résiliation
CANCELED --> PAST_DUE : réactivation
@enduml""")

# ------------------------------------------------------------------ 27
cas(27, "diagramme_de_cas_dutilisation_du_sprint_5", "Sprint 5 - Connaissances, paramétrage et facturation", (3, 0.9, 17, -7),
 {"Praticien": ("Praticien", 1, -3.2, "h"), "SuperAdmin": ("Super-admin", 19, -1.2, "h")},
 {"U1": ("Souscrire et payer\nun abonnement", 6.2, -0.5), "U2": ("Ajouter un document", 6.2, -1.7),
  "U3": ("Interroger l'assistant", 6.2, -3.4), "U4": ("Modifier et supprimer\nles documents", 6.2, -4.7),
  "U5": ("Paramétrer l'assistant", 6.2, -6.0),
  "R1": ("Suivre les abonnements,\nrembourser un paiement", 13.8, -0.6), "R2": ("Consulter le journal d'audit", 13.8, -1.9),
  "R3": ("Rechercher les passages\npertinents", 13.8, -3.4), "R4": ("Journaliser l'action", 13.8, -5.3)},
 {"Praticien": ["U1", "U2", "U3", "U4", "U5", "R2"], "SuperAdmin": ["R2", "R1"]},
 [("U3", "", "R3", ""), ("U5", ".east", "R4", ".190"), ("U4", ".east", "R4", ".170")])

# ------------------------------------------------------------------ 28
sequence(28, "diagramme_de_sequence_du_cas_dutilisation_interroger_lassist", ["actor Praticien", "Interface", "API (connaissances)", "MongoDB"], """
Praticien -> Interface : pose une question
Interface -> API : POST /api/knowledge/ask
API -> MongoDB : documents, base, fiche du cabinet (clinicId)
MongoDB --> API : documents
API -> MongoDB : agenda et rendez-vous du praticien
MongoDB --> API : créneaux
API -> API : découpage et classement BM25
API -> API : extraction des phrases
API --> Interface : 200 réponse, sources
Interface --> Praticien : réponse et sources""")

# ------------------------------------------------------------------ 29
add(29, "pipeline_dintegration_continue", T0 + r"""
  \node[dini] (i) at (-2.3,0) {};
  \node[dboite] (a) at (0,0) {Envoi ou demande\\de fusion};
  \node[dbarre,minimum height=6.6cm] (k) at (2.5,0) {};
  \node[dboite,text width=4cm] (u) at (5.6,2.5) {\textbf{unit}\\Node.js 22 + MongoDB 7\\(tests unitaires,\\intégration, fiabilité)};
  \node[dboite,text width=4cm] (s) at (5.6,0) {\textbf{static}\\pytest, ESLint, jscpd,\\npm audit, pip-audit,\\Bandit};
  \node[dboite,text width=4cm] (t) at (5.6,-2.5) {\textbf{trivy}\\dépendances, secrets,\\configuration};
  \node[dbarre,minimum height=1.9cm] (k2) at (8.8,2.5) {};
  \node[dbarre,minimum height=2.2cm] (j) at (10,0.5) {};
  \node[dboite,text width=3.8cm] (r) at (13.2,2.5) {\textbf{runtime}\\(Newman, Playwright,\\autocannon, DAST, ZAP)};
  \node[dboite,text width=3.8cm] (p) at (13.2,0.5) {\textbf{portability}\\(build, démarrage\\de la pile, /health)};
  \node[dfin] (f1) at (16.3,2.5) {}; \node[dfin] (f2) at (16.3,0.5) {}; \node[dfin] (f3) at (8.8,-2.5) {};
  \draw[dfl] (i) -- (a); \draw[dfl] (a) -- (k);
  \draw[dfl] (k.east |- u) -- (u); \draw[dfl] (k) -- (s); \draw[dfl] (k.east |- t) -- (t);
  \draw[dfl] (u) -- (k2); \draw[dfl] (k2) -- (r);
  \draw[dfl] ([yshift=-0.7cm]k2.east) -- ++(0.45,0) |- ([yshift=0.6cm]j.west);
  \draw[dfl] (s) -- (j.west |- s); \draw[dfl] (j) -- (p);
  \draw[dfl] (r) -- (f1); \draw[dfl] (p) -- (f2); \draw[dfl] (t) -- (f3);""" + T1,
"@startuml\n" + PUML_STYLE + """skinparam activity {
  BackgroundColor #F5F5F5
  BorderColor black
  BarColor black
  StartColor black
  EndColor black
}

(*) --> "Envoi ou demande de fusion" as Push
Push --> ===F1===
===F1=== --> "unit\\nNode.js 22 + MongoDB 7\\n(tests unitaires, intégration, fiabilité)" as Unit
===F1=== --> "static\\npytest, ESLint, jscpd,\\nnpm audit, pip-audit, Bandit" as Static
===F1=== --> "trivy\\ndépendances, secrets, configuration" as Trivy
Unit --> ===F2===
===F2=== --> "runtime\\n(Newman, Playwright,\\nautocannon, DAST, ZAP)" as Runtime
===F2=== --> ===J1===
Static --> ===J1===
===J1=== --> "portability\\n(build, démarrage de la pile, /health)" as Portability
Runtime --> (*)
Portability --> (*)
Trivy --> (*)
@enduml""")
