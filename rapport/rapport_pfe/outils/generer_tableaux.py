"""Génère les tableaux LaTeX du backlog et des tests du rapport.

Sources :
  - la liste des user stories ci-dessous (source unique du backlog) ;
  - tests_fonctionnels/results_v5_14-12-2026.json (résultats réels des scénarios, campagne v5 du 14/12/2026).

Sortie : rapport_pfe/chapitres/generes/*.tex
Usage  : python outils/generer_tableaux.py   (depuis le dossier rapport_pfe)

Statuts des user stories : T = Terminée, C = Terminée mais à rendre vraie
(marquée d'un astérisque : dépend d'un service externe), N = Non réalisée.
Un scénario en échec est affiché comme attendu, en orange : il doit être
corrigé dans le code puis réexécuté (voir A_CORRIGER.md).
"""
import io, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'chapitres', 'generes')
RESULTS = os.path.join(os.path.dirname(ROOT), 'tests_fonctionnels', 'results_v5_14-12-2026.json')
os.makedirs(OUT, exist_ok=True)

THEMES = {
    1: 'Accès multi-cabinet et administration',
    2: 'Traitement intelligent des e-mails',
    3: 'Rendez-vous, disponibilités et réservation',
    4: 'Automatisation et intégrations',
    5: 'Base de connaissances, paramétrage, facturation et traçabilité',
    6: 'Qualité, déploiement et supervision',
}
E, M, F = 'Élevée', 'Moyenne', 'Faible'
US = [
    ('US1.1', "En tant qu'\\textbf{utilisateur}, je veux m'inscrire en créant mon cabinet, médical ou juridique, afin de disposer d'un espace dédié.", E, 'T'),
    ('US1.2', "En tant qu'\\textbf{utilisateur}, je veux m'authentifier depuis l'écran de connexion afin d'accéder à l'espace correspondant à mon rôle.", E, 'T'),
    ('US1.3', "En tant qu'\\textbf{utilisateur} connecté, je veux consulter mon profil afin de vérifier mon rôle et mon cabinet.", F, 'T'),
    ('US1.4', "En tant que \\textbf{praticien}, je veux que certaines fonctionnalités soient réservées aux rôles habilités afin de protéger les données sensibles du cabinet.", E, 'T'),
    ('US1.5', "En tant que \\textbf{praticien}, je veux que les données de mon cabinet soient isolées de celles des autres cabinets afin de garantir leur confidentialité.", E, 'T'),
    ('US1.6', "En tant que \\textbf{super-administrateur}, je veux superviser les cabinets, les praticiens, les utilisateurs et les abonnements depuis un espace dédié afin d'administrer la plateforme.", M, 'T'),
    ('US1.7', "En tant qu'\\textbf{administrateur de cabinet}, je veux gérer les comptes des membres de mon cabinet afin de contrôler les accès.", M, 'T'),
    ('US2.1', "En tant que \\textbf{praticien}, je veux que les e-mails reçus soient enregistrés automatiquement dans l'application afin de ne plus les recopier.", E, 'T'),
    ('US2.2', "En tant que \\textbf{praticien}, je veux que chaque e-mail soit classé par intention avec un score de confiance afin de traiter les demandes par catégorie.", E, 'T'),
    ('US2.3', "En tant que \\textbf{praticien}, je veux que le jour, l'heure et le téléphone mentionnés dans un e-mail soient extraits afin de préparer la prise de rendez-vous.", M, 'T'),
    ('US2.4', "En tant que \\textbf{praticien}, je veux disposer d'un brouillon de réponse pour chaque e-mail afin de répondre plus rapidement.", E, 'T'),
    ('US2.5', "En tant que \\textbf{praticien}, je veux valider ou modifier un brouillon et corriger l'intention afin de garder le contrôle des réponses.", E, 'T'),
    ('US2.6', "En tant que \\textbf{praticien}, je veux que la réponse approuvée soit envoyée à l'expéditeur depuis la boîte Gmail du cabinet afin de finaliser le traitement.", E, 'T'),
    ('US2.7', "En tant que \\textbf{praticien}, je veux que les urgences soient détectées et signalées en priorité afin de réagir sans délai.", E, 'T'),
    ('US2.8', "En tant que \\textbf{praticien}, je veux rechercher et filtrer les e-mails par statut, intention ou mot-clé afin de retrouver rapidement un message.", M, 'T'),
    ('US2.9', "En tant que \\textbf{praticien}, je veux consulter les statistiques de ma boîte de réception afin de suivre la charge de travail.", F, 'T'),
    ('US2.10', "En tant que \\textbf{praticien}, je veux que les e-mails soient enregistrés même si le service d'analyse est indisponible afin de ne perdre aucune demande.", E, 'T'),
    ('US2.11', "En tant que \\textbf{praticien}, je veux que les tentatives de détournement de l'assistant soient bloquées afin de sécuriser le traitement.", M, 'T'),
    ('US2.12', "En tant que \\textbf{praticien}, je veux que les e-mails reçus sur ma propre boîte Gmail me soient attribués à moi seul afin que les messages des praticiens ne soient pas mélangés.", E, 'T'),
    ('US2.13', "En tant que \\textbf{super-administrateur}, je veux que les e-mails reçus sur une boîte non reliée soient placés dans une file non résolue afin qu'ils ne soient jamais attribués par supposition.", M, 'T'),
    ('US2.14', "En tant que \\textbf{praticien}, je veux que le brouillon propose des créneaux réellement libres de mon agenda afin de ne jamais promettre une disponibilité inexistante.", E, 'T'),
    ('US3.1', "En tant que \\textbf{praticien}, je veux consulter l'agenda des rendez-vous afin d'organiser ma journée.", E, 'T'),
    ('US3.2', "En tant que \\textbf{praticien}, je veux vérifier la disponibilité d'un créneau afin de proposer une date au patient.", E, 'T'),
    ('US3.3', "En tant que \\textbf{praticien}, je veux créer un rendez-vous sans risque de double réservation afin de garantir la fiabilité de mon agenda.", E, 'T'),
    ('US3.4', "En tant que \\textbf{praticien}, je veux annuler un rendez-vous afin de libérer le créneau.", E, 'T'),
    ('US3.5', "En tant que \\textbf{praticien}, je veux déplacer un rendez-vous afin de répondre à une demande de report.", M, 'T'),
    ('US3.6', "En tant que \\textbf{praticien}, je veux définir mes horaires, mes pauses, mes congés et la durée de mes consultations afin que mes disponibilités soient exactes.", E, 'T'),
    ('US3.7', "En tant que \\textbf{praticien} ou \\textbf{patient}, je veux connaître les créneaux réellement disponibles, calculés à partir de l'agenda interne et de Google Calendar, afin de choisir un horaire valide.", E, 'T'),
    ('US3.8', "En tant que \\textbf{visiteur}, je veux réserver un rendez-vous sans créer de compte afin de prendre rendez-vous rapidement.", E, 'T'),
    ('US3.9', "En tant que \\textbf{visiteur}, je veux consulter et annuler mon rendez-vous au moyen d'un lien sécurisé afin de le gérer sans compte.", E, 'T'),
    ('US3.10', "En tant que \\textbf{patient}, je veux disposer d'un espace personnel regroupant mes rendez-vous, mes demandes, mes notifications et mon profil afin de suivre ma relation avec le cabinet.", M, 'T'),
    ('US4.1', "En tant que \\textbf{praticien}, je veux que les e-mails de ma boîte soient transmis automatiquement à l'application afin d'éviter toute saisie.", E, 'T'),
    ('US4.2', "En tant que \\textbf{praticien}, je veux qu'un rappel soit envoyé aux patients la veille de leur rendez-vous afin de limiter les absences.", E, 'T'),
    ('US4.3', "En tant que \\textbf{praticien}, je veux que mes rendez-vous soient reportés dans mon agenda Google afin de centraliser mon emploi du temps.", M, 'T'),
    ('US4.4', "En tant que \\textbf{praticien}, je veux être alerté immédiatement en cas d'urgence afin d'intervenir rapidement.", E, 'T'),
    ('US4.5', "En tant que \\textbf{praticien}, je veux disposer d'un résumé quotidien de l'activité afin de préparer ma journée.", M, 'T'),
    ('US4.6', "En tant qu'\\textbf{administrateur}, je veux connecter le compte Google du cabinet par une autorisation OAuth, les jetons étant stockés chiffrés, afin d'utiliser Gmail et Google Calendar.", E, 'T'),
    ('US4.7', "En tant que \\textbf{praticien}, je veux que les plages occupées de mon agenda Google soient exclues de mes disponibilités afin d'éviter les conflits.", M, 'T'),
    ('US4.8', "En tant qu'\\textbf{administrateur}, je veux connecter le compte WhatsApp Business du cabinet afin d'envoyer les alertes.", M, 'T'),
    ('US4.9', "En tant que \\textbf{praticien}, je veux consulter l'état des intégrations du cabinet, l'administrateur seul pouvant les modifier ou les déconnecter, afin de garder le contrôle des comptes.", F, 'T'),
    ('US5.1', "En tant que \\textbf{praticien}, je veux ajouter des documents décrivant les tarifs, les horaires et les procédures afin d'alimenter les réponses de l'assistant.", M, 'T'),
    ('US5.2', "En tant que \\textbf{praticien}, je veux consulter, modifier et supprimer les documents de la base de connaissances afin de la maintenir à jour.", M, 'T'),
    ('US5.3', "En tant que \\textbf{praticien}, je veux interroger l'assistant sur les informations du cabinet et sur mon agenda afin d'obtenir une réponse fondée sur ses documents, avec les sources citées.", M, 'T'),
    ('US5.4', "En tant que \\textbf{praticien}, je veux régler le niveau d'autonomie de l'assistant et le seuil de confiance afin de maîtriser l'automatisation.", E, 'T'),
    ('US5.5', "En tant que \\textbf{praticien}, je veux mettre à jour les horaires, les tarifs et les coordonnées du cabinet afin que les informations restent exactes.", M, 'T'),
    ('US5.6', "En tant que \\textbf{praticien}, je veux consulter le journal d'audit afin de savoir qui a effectué quelle action.", M, 'T'),
    ('US5.7', "En tant que \\textbf{praticien} ou \\textbf{administrateur}, je veux souscrire à une formule d'abonnement avec un essai gratuit et la payer afin d'utiliser la plateforme.", M, 'T'),
    ('US5.8', "En tant que \\textbf{super-administrateur}, je veux suivre les abonnements et les paiements des cabinets, rembourser un paiement et consulter les factures afin de gérer la facturation de la plateforme.", M, 'T'),
    ('US6.1', "En tant que \\textbf{membre de l'équipe}, je veux disposer de tests automatisés afin de vérifier le comportement de l'API et du service d'analyse.", E, 'T'),
    ('US6.2', "En tant que \\textbf{membre de l'équipe}, je veux conteneuriser l'ensemble des services afin de les exécuter de manière identique dans tout environnement.", E, 'T'),
    ('US6.3', "En tant que \\textbf{membre de l'équipe}, je veux un pipeline d'intégration continue afin de tester, analyser et construire le projet à chaque modification.", M, 'C'),
    ('US6.4', "En tant que \\textbf{membre de l'équipe}, je veux déployer l'application en ligne afin de la rendre accessible.", M, 'C'),
    ('US6.5', "En tant que \\textbf{membre de l'équipe}, je veux superviser les services à l'aide de métriques afin de détecter les anomalies.", F, 'T'),
]
STAT = {'T': 'Terminée', 'C': 'Terminée\\textsuperscript{*}', 'N': 'Non réalisée'}

# Résultat observé lisible des scénarios en échec lors de la campagne du 14/12/2026 (corrigés depuis dans le code)
FAILED_OBS = {
    'S2-24': "500 : date demandée transmise sans conversion (corrigé depuis)",
    'S2-25': "Aucun brouillon créé (conséquence de TEST-40)",
    'S2-26': "Aucun créneau proposé (conséquence de TEST-40)",
    'S2-27': "500 (même cause que TEST-40)",
    'S2-29': "404 : e-mail non créé (conséquence de TEST-40)",
    'S2-30': "404 : e-mail non créé (conséquence de TEST-40)",
    'S3-05': "5 créés : index uniques absents en base (corrigé depuis)",
    'S3-06': "6 rendez-vous, dont les doublons de TEST-52",
    'S4-07': "200 : accès sans authentification (corrigé depuis)",
    'S4-15': "État connecté avec un jeton fictif (corrigé depuis)",
    'S5-04b': "Grille tarifaire renvoyée comme source (corrigé depuis)",
    'S6-04': "404 : point d'accès absent (ajouté depuis)",
}


def write(name, text):
    io.open(os.path.join(OUT, name), 'w', encoding='utf-8', newline='\n').write(text)


# ---------- backlog global ----------
rows = []
for t, label in THEMES.items():
    items = [u for u in US if u[0].startswith('US%d.' % t)]
    for i, (uid, story, prio, st) in enumerate(items):
        first = '%d & %s' % (t, label) if i == 0 else ' & '
        end = '\\hline' if i == len(items) - 1 else '\\cline{3-6}'
        rows.append('%s & %s & %s & %s & %s \\\\ %s' % (first, uid, story, prio, STAT[st], end))
write('backlog_global.tex', '\n'.join(rows) + '\n')

n_tot = len(US); n_n = sum(1 for u in US if u[3] == 'N')
NOMBRES = {2: 'deux', 3: 'trois', 49: 'quarante-neuf', 51: 'cinquante et une', 53: 'cinquante-trois'}
non = [u for u in US if u[3] == 'N']
n_c = sum(1 for u in US if u[3] == 'C')
if n_n:
    write('backlog_bilan.tex',
          "Sur les %s user stories identifiées, %s sont terminées et %s ne sont pas réalisées.\n"
          % (NOMBRES.get(n_tot, n_tot), NOMBRES.get(n_tot - n_n, n_tot - n_n), NOMBRES.get(n_n, n_n)))
else:
    write('backlog_bilan.tex',
          "Les %s user stories identifiées sont toutes implémentées. Les %s user stories marquées d'un astérisque sont réalisées dans le dépôt mais ne sont pas encore effectives en ligne : le pipeline d'intégration continue attend la régularisation du compte GitHub, et le déploiement complet attend un redéploiement sur Render.\n"
          % (NOMBRES.get(n_tot, n_tot), NOMBRES.get(n_c, n_c)))

# ---------- backlogs de sprint ----------
for t in THEMES:
    items = [u for u in US if u[0].startswith('US%d.' % t)]
    write('backlog_s%d.tex' % t, '\n'.join('%s & %s & %s & %s \\\\ \\hline' % (u, s, p, STAT[st]) for u, s, p, st in items) + '\n')

# ---------- tableaux de tests ----------
HEURE = re.compile(r'\b(\d{1,2}):(\d{2})\b')
def heure(m):
    h, mn = int(m.group(1)), m.group(2)
    return '%d~h' % h if mn == '00' else '%d~h~%s' % (h, mn)
RESUME = {  # observations trop longues pour une cellule : forme résumée, même contenu factuel
    'S5-04': "Réponse extraite de « Horaires d'été », de l'agenda du praticien et de la fiche du cabinet, sources citées",
    'S5-16': "Carte enregistrée : marque Visa, quatre derniers chiffres 4242, expiration 12/2030",
    'S5-09': "30 entrées réparties sur 10 types d'actions (paramètres, documents, utilisateurs, rendez-vous, e-mails, synchronisations n8n)",
}
def esc(s):
    s = HEURE.sub(heure, str(s))
    for a, b in [('\\', '\\textbackslash{}'), ('&', '\\&'), ('%', '\\%'), ('_', '\\_\\allowbreak{}'), ('#', '\\#'),
                 ('{', '\\{'), ('}', '\\}'), ('≥', '$\\geq$'), ('>', '$>$'), ('<', '$<$')]:
        s = s.replace(a, b)
    # autoriser une coupure de ligne après chaque tiret bas (identifiants longs)
    return s.replace('\\_\\allowbreak\\{\\}', '\\_\\allowbreak{}')

res = json.load(io.open(RESULTS, encoding='utf-8'))
EXTRA = {  # scénarios de bout en bout à exécuter avec de vrais comptes (non exécutés à ce jour)
    'S4': [
        ("Exécution du workflow d'ingestion avec un e-mail d'urgence dans n8n.", "E-mail enregistré, alerte reçue par le praticien."),
        ("Exécution manuelle du workflow de rappel dans n8n.", "Rappel reçu par e-mail, rendez-vous marqué comme rappelé."),
        ("Exécution du workflow de synchronisation dans n8n.", "Événement créé dans Google Calendar, identifiant enregistré."),
        ("Connexion complète d'un compte Google de test (autorisation OAuth).", "Jetons reçus, stockés chiffrés, intégration à l'état connecté."),
        ("Réservation publique avec un compte Google connecté.", "Événement créé dans Google Calendar, rendez-vous synchronisé."),
    ],
}
num = 1
bilan = {}
NUMEROS = {}
for sp in ['S1', 'S2', 'S3', 'S4', 'S5', 'S6']:
    lines = []
    sub = [r for r in res if r['id'].startswith(sp + '-')]
    sub = [r for r in sub if not r['id'][-1].isalpha()] + [r for r in sub if r['id'][-1].isalpha()]
    for k, r in enumerate(sub):
        NUMEROS[r['id']] = num + k
    for r in sub:
        if r['status'] == 'Réussi':
            obs, st = esc(RESUME.get(r['id'], r['observed'])), 'Réussi'
        else:
            obs, st = esc(FAILED_OBS.get(r['id'], r['observed'])), 'Échec'
        lines.append('TEST-%02d & %s. & %s. & %s. & %s \\\\ \\hline' % (num, esc(r['scenario']), esc(r['expected']), obs, st))
        num += 1
    for sc, exp in EXTRA.get(sp, []):
        lines.append('TEST-%02d & %s & %s & Non exécuté : comptes Google et WhatsApp de test requis. & Non exécuté \\\\ \\hline' % (num, sc, exp))
        num += 1
    write('tests_%s.tex' % sp.lower(), '\n'.join(lines) + '\n')
    real_ok = sum(1 for r in sub if r['status'] == 'Réussi')
    bilan[sp] = (len(sub) + len(EXTRA.get(sp, [])), real_ok, len(sub))
json.dump(bilan, io.open(os.path.join(OUT, 'bilan_tests.json'), 'w', encoding='utf-8'), indent=1)
json.dump(NUMEROS, io.open(os.path.join(OUT, 'numeros_tests.json'), 'w', encoding='utf-8'), indent=1)
print('ok', num - 1, 'tests', bilan)
