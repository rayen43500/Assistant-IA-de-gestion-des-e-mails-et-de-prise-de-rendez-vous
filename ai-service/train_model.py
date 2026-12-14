"""
Script d'Entraînement et de Fine-Tuning du Modèle NLP — MediLawAI
Secteurs : Cabinets Médicaux & Juridiques (Tunisie 2026)
Architecture : Scikit-Learn TF-IDF (mots et paires de mots) + régression logistique.
Expérimentation : les métriques réellement obtenues sont écrites dans trained_metrics.json.
"""

import os
import json
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score, f1_score
from sklearn.model_selection import train_test_split

# 1. Jeu de données étiqueté (partagé avec l'évaluation du moteur à règles)
from dataset import DATASET

def train_and_evaluate():
    print("================================================================")
    print("🚀 DÉMARRAGE DE L'ENTRAÎNEMENT DU MODÈLE NLP MEDILAWAI 2026")
    print("================================================================")

    texts = [item[0] for item in DATASET]
    labels = [item[1] for item in DATASET]

    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.25, random_state=42, stratify=labels
    )

    # Pipeline TF-IDF (Unigrammes + Bigrammes) + Modèle Linéaire Calibré
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(ngram_range=(1, 2), lowercase=True, max_features=1500)),
        ('clf', LogisticRegression(C=1.0, max_iter=200, random_state=42))
    ])

    print(f"📦 Entraînement sur {len(X_train)} exemples étiquetés...")
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred, average='weighted')

    print("\n📊 RÉSULTATS DE L'ÉVALUATION SUR L'ÉCHANTILLON TEST :")
    print(f"  • Accuracy  : {acc * 100:.2f}%")
    print(f"  • F1-Score  : {f1 * 100:.2f}% (critère du cahier des charges > 90 % : {'atteint' if f1 > 0.9 else 'NON atteint'})")
    print("\n📑 Rapport de classification détaillé :")
    print(classification_report(y_test, y_pred))

    # Sauvegarde des métriques pour traçabilité DevSecOps
    metrics_path = os.path.join(os.path.dirname(__file__), "trained_metrics.json")
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump({
            "accuracy": round(acc, 4),
            "f1_score": round(f1, 4),
            "samples_count": len(DATASET),
            "categories": list(set(labels)),
            "engine": "Scikit-Learn TF-IDF N-Grams + LogisticRegression"
        }, f, indent=2)
    print(f"✅ Métriques enregistrées dans : {metrics_path}")

    # Test d'inférence direct
    test_phrase = "Bonjour, j'ai une violente douleur dans la poitrine depuis ce matin"
    predicted_intent = pipeline.predict([test_phrase])[0]
    probs = pipeline.predict_proba([test_phrase])[0]
    conf = max(probs)
    print(f"\n🧪 Test direct : '{test_phrase}'")
    print(f"   -> Intention détectée : {predicted_intent} (Confiance : {conf * 100:.1f}%)")
    print("================================================================")

if __name__ == "__main__":
    train_and_evaluate()
