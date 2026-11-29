import Clinic from '../models/Clinic.js';
import Document from '../models/Document.js';
import { chunkText } from '../services/ragService.js';

/**
 * Documents certifiés de départ d'un cabinet médical (base RAG).
 * Ajoutés une seule fois par cabinet (champ Clinic.knowledgeDefaultsAt) :
 * un document supprimé ensuite par le praticien n'est jamais recréé.
 */
export const DEFAULT_MEDICAL_DOCUMENTS = [
  {
    title: 'Grille Tarifaire et Conventions CNAM 2026',
    category: 'TARIFS_CNAM',
    content: 'Consultation cardiologique : 70 TND. Électrocardiogramme (ECG) : 50 TND. Échocardiographie Doppler : 140 TND.\n\nPrise en charge CNAM filière privée (remboursement AP1 sur feuille de soins). Conventions actives avec la BNA, BIAT et Star Assurances.',
  },
  {
    title: 'Protocole d’Urgence et Redirection SAMU 190',
    category: 'PROTOCOLES',
    content: 'Toute douleur thoracique aiguë persistante, détresse respiratoire ou syncope impose un appel immédiat au 190 (SAMU) ou 198 (Protection Civile). Consigne stricte de ne pas faire déplacer le patient par ses propres moyens.',
  },
  {
    title: 'Ordonnance Type : Bilan Cardiovasculaire & Statines',
    category: 'ORDONNANCES',
    content: 'Posologies types pour Atorvastatine 20 mg (1 comprimé le soir). Contrôle du bilan lipidique (cholestérol total, HDL, LDL, triglycérides) et de la créatininémie à renouveler dans 3 mois.',
  },
  {
    title: 'Fiche d’Information & Consentement Éclairé pour Écho-Doppler',
    category: 'CONSENTEMENT',
    content: 'L’écho-Doppler est un examen non invasif par ultrasons, sans effet secondaire. La signature du consentement éclairé est obligatoire pour les dossiers de prise en charge hospitalière.',
  },
  {
    title: 'Horaires d’Ouverture et Coordonnées du Cabinet',
    category: 'ADMINISTRATIF',
    content: 'Le cabinet est ouvert du lundi au vendredi de 08h30 à 17h30 et le samedi de 08h30 à 13h00. Fermé le dimanche.\n\nAdresse : Avenue Habib Bourguiba, Tunis. Téléphone : +216 71 234 567.',
  },
];

const normalizeTitle = (t = '') => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

export async function ensureDefaultKnowledge() {
  const clinics = await Clinic.find({ type: 'MEDICAL', knowledgeDefaultsAt: { $exists: false } }).select('_id').lean();
  let created = 0;
  for (const clinic of clinics) {
    const existing = new Set((await Document.find({ clinicId: clinic._id }).select('title').lean()).map((d) => normalizeTitle(d.title)));
    const missing = DEFAULT_MEDICAL_DOCUMENTS.filter((d) => !existing.has(normalizeTitle(d.title)));
    if (missing.length) {
      await Document.insertMany(missing.map((d) => ({
        ...d,
        clinicId: clinic._id,
        chunks: chunkText(d.content).map((text, index) => ({ text, index })),
      })));
      created += missing.length;
    }
    await Clinic.updateOne({ _id: clinic._id }, { $set: { knowledgeDefaultsAt: new Date() } });
  }
  if (created) console.log(`[RAG] ${created} document(s) certifié(s) de départ ajouté(s) à la base de connaissances.`);
}
