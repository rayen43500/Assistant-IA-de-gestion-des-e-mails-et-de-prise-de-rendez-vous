"""
Jeu de messages étiquetés manuellement (47 messages, 5 intentions) — MediLawAI.
Utilisé par train_model.py (expérimentation scikit-learn) et par GET /api/ai/evaluate-metrics
(évaluation du moteur à règles). Sans dépendance, pour être importé par le service.
"""

# 1. DATASET D'ENTRAÎNEMENT RÉEL & SYNTHÉTIQUE TUNISIE 2026
DATASET = [
    # APPOINTMENT (Rendez-vous)
    ("Demande de consultation cardiologie jeudi 10h", "APPOINTMENT"),
    ("Bonjour Docteur, j'aimerais prendre un rendez-vous pour un contrôle de tension.", "APPOINTMENT"),
    ("Avez-vous une disponibilité vendredi après-midi vers 15h ?", "APPOINTMENT"),
    ("Je souhaite réserver un créneau pour une première consultation juridique.", "APPOINTMENT"),
    ("Maître, pouvons-nous convenir d'une date de rendez-vous pour mon dossier d'entreprise ?", "APPOINTMENT"),
    ("Bonjour, je souhaite déplacer mon rendez-vous de mardi à mercredi prochain.", "APPOINTMENT"),
    ("Est-il possible d'avoir un créneau samedi matin avec le Dr. Ben Salem ?", "APPOINTMENT"),
    ("Demande de visite médicale pour mon fils demain matin", "APPOINTMENT"),
    ("Je voudrais réserver une séance de consultation avec l'avocat pour mon litige foncier.", "APPOINTMENT"),
    ("Prise de rdv pour électrocardiogramme la semaine prochaine", "APPOINTMENT"),
    ("Disponibilité pour consultation cardiologique rapide à Tunis", "APPOINTMENT"),

    # PRICING (Tarifs & Honoraires & CNAM)
    ("Quels sont vos honoraires pour une consultation et un ECG ?", "PRICING"),
    ("Bonjour, prenez-vous en charge la convention CNAM filière privée ?", "PRICING"),
    ("Quel est le coût d'une échocardiographie Doppler ?", "PRICING"),
    ("Pourriez-vous m'envoyer un devis pour la constitution d'une société SARL ?", "PRICING"),
    ("Combien coûte la consultation standard chez le Dr. Ben Salem ?", "PRICING"),
    ("Est-ce que vous délivrez une feuille de soins remboursable par l'assurance assurance et CNAM ?", "PRICING"),
    ("Quels sont les tarifs horaires d'assistance juridique pour une procédure civile ?", "PRICING"),
    ("Prix consultation cardiologie et prise en charge APCI CNAM", "PRICING"),
    ("Combien demandez-vous d'honoraires pour l'étude préalable d'un contrat commercial ?", "PRICING"),
    ("Barème tarifaire et modalités de paiement acceptées au cabinet", "PRICING"),

    # EMERGENCY (Urgences Vitales & SAMU 190)
    ("URGENT : Fortes douleurs thoraciques et oppression depuis 1h", "EMERGENCY"),
    ("Docteur, mon père s'étouffe et a de violentes douleurs dans le bras gauche", "EMERGENCY"),
    ("Alerte médicale : patient inconscient avec difficultés respiratoires", "EMERGENCY"),
    ("Hémorragie importante suite à une chute, que dois-je faire ?", "EMERGENCY"),
    ("Urgence vitale : douleur aiguë brutale dans la poitrine irradiant dans le dos", "EMERGENCY"),
    ("Mon collègue a fait un malaise cardiaque soudain au bureau", "EMERGENCY"),
    ("Détresse respiratoire sévère et lèvres bleues", "EMERGENCY"),
    ("Suspect infarctus du myocarde, besoin d'aide immédiate", "EMERGENCY"),
    ("Urgence judiciaire critique : garde à vue en cours au commissariat de Tunis", "EMERGENCY"),
    ("Perte de connaissance prolongée et convulsions", "EMERGENCY"),

    # ADMINISTRATIVE (Documents, attestations, dossiers)
    ("Demande de duplicata de feuille de soins égarée", "ADMINISTRATIVE"),
    ("Bonjour, pourriez-vous me préparer un certificat médical d'aptitude sportive ?", "ADMINISTRATIVE"),
    ("Besoin d'une attestation de présence pour mon employeur pour la consultation d'hier", "ADMINISTRATIVE"),
    ("Transmission des pièces justificatives pour mon dossier juridique", "ADMINISTRATIVE"),
    ("Pourriez-vous me renouveler mon ordonnance pour le traitement de tension ?", "ADMINISTRATIVE"),
    ("Envoi de copie de ma carte d'identité et du contrat de bail", "ADMINISTRATIVE"),
    ("Demande de relevé de consultations pour ma mutuelle complémentaire", "ADMINISTRATIVE"),
    ("Demande de rapport médical pour mon dossier d'assurance", "ADMINISTRATIVE"),
    ("Revue administrative de mes pièces contractuelles", "ADMINISTRATIVE"),

    # SPAM (Publicités, courriers indésirables)
    ("Offre exceptionnelle mobilier de bureau réduction de 50%", "SPAM"),
    ("Gagnez un iPhone gratuit et des bons d'achat en participant à notre loterie", "SPAM"),
    ("Investissez dans la crypto-monnaie avec un rendement garanti de 200%", "SPAM"),
    ("Promotion exclusive fournitures médicales et consommables pas cher", "SPAM"),
    ("Casino en ligne bonus sans dépôt venez tenter votre chance", "SPAM"),
    ("Découvrez nos solutions de référencement web magiques et passez premier sur Google", "SPAM"),
    ("Profitez de nos offres voyages et hôtels de luxe à prix cassé", "SPAM")
]
