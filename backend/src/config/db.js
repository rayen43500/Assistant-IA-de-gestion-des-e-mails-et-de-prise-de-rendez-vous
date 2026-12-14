import mongoose from 'mongoose';

// Désactiver le buffering Mongoose pour empêcher tout blocage réseau de 10s si MongoDB est hors-ligne
mongoose.set('bufferCommands', false);
mongoose.set('bufferTimeoutMS', 1000);

/**
 * Crée en base les index déclarés dans les schémas (index uniques anti-double réservation,
 * abonnement ouvert unique par cabinet, unicité des e-mails...).
 * Indispensable : avec bufferCommands=false, la création automatique lancée par Mongoose
 * à la compilation des modèles échoue silencieusement car la connexion n'est pas encore ouverte.
 * createIndexes() ne supprime aucun index existant.
 */
export const ensureIndexes = async () => {
  const results = await Promise.allSettled(Object.values(mongoose.models).map((model) => model.createIndexes()));
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      console.warn(`[MongoDB] Index non créés pour ${Object.keys(mongoose.models)[i]} : ${r.reason?.message}`);
    }
  });
};

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ai_cabinet_db';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    });
    console.log(`[MongoDB] Connecté avec succès : ${conn.connection.host}`);
    await ensureIndexes();
  } catch (error) {
    console.warn(`[MongoDB] Avertissement connexion (${error.message}). Le serveur reste actif avec persistance locale sécurisée.`);
  }
};
