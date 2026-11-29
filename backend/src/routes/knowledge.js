import express from 'express';
import { validateObjectIdParam } from '../middleware/validateId.js';
import Document, { DOCUMENT_CATEGORIES } from '../models/Document.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';
import { answerQuestion, chunkText } from '../services/ragService.js';

const router = express.Router();
router.param('id', validateObjectIdParam);

const MAX_CONTENT = 50_000;

function validateDoc(body = {}, partial = false) {
  const { title, category, content } = body;
  const out = {};
  if (title !== undefined || !partial) {
    if (typeof title !== 'string' || !title.trim()) throw Object.assign(new Error('Le titre est obligatoire.'), { status: 400 });
    out.title = title.trim().slice(0, 200);
  }
  if (content !== undefined || !partial) {
    if (typeof content !== 'string' || content.trim().length < 10) throw Object.assign(new Error('Le contenu doit comporter au moins 10 caractères.'), { status: 400 });
    if (content.length > MAX_CONTENT) throw Object.assign(new Error('Contenu trop long (50 000 caractères maximum).'), { status: 400 });
    out.content = content.trim();
    out.chunks = chunkText(out.content).map((text, index) => ({ text, index }));
  }
  if (category !== undefined) {
    out.category = DOCUMENT_CATEGORIES.includes(category) ? category : 'AUTRE';
  }
  return out;
}

const fail = (res, error, fallback) => res.status(error.status || 500).json({ message: error.status ? error.message : fallback, error: error.status ? undefined : error.message });

// GET /api/knowledge - Documents certifiés du cabinet (base RAG)
router.get('/', protect, async (req, res) => {
  try {
    const documents = await Document.find({ clinicId: req.clinicId }).select('-chunks.embedding').sort({ updatedAt: -1 }).lean();
    res.json(documents.map((d) => ({ ...d, chunksCount: d.chunks?.length || chunkText(d.content).length, chunks: undefined })));
  } catch (error) {
    fail(res, error, 'Erreur lors de la récupération des documents');
  }
});

// POST /api/knowledge - Ajouter un document (indexé immédiatement pour le RAG)
router.post('/', protect, authorize('ADMIN', 'PRATICIEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const data = validateDoc(req.body);
    const doc = await Document.create({ clinicId: req.clinicId, category: data.category || 'AUTRE', ...data, uploadedBy: req.user._id });
    await AuditLog.create({
      clinicId: req.clinicId, userId: req.user._id, action: 'KNOWLEDGE_DOCUMENT_CREATED', resource: 'Document',
      resourceId: doc._id.toString(), details: { title: doc.title, chunksCount: doc.chunks.length },
    }).catch(() => {});
    res.status(201).json({ ...doc.toObject(), chunksCount: doc.chunks.length, chunks: undefined });
  } catch (error) {
    fail(res, error, 'Erreur lors de l’ajout du document');
  }
});

// PUT /api/knowledge/:id - Modifier un document (ré-indexé)
router.put('/:id', protect, authorize('ADMIN', 'PRATICIEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const data = validateDoc(req.body, true);
    const doc = await Document.findOneAndUpdate({ _id: req.params.id, clinicId: req.clinicId }, { $set: data }, { new: true });
    if (!doc) return res.status(404).json({ message: 'Document introuvable.' });
    await AuditLog.create({ clinicId: req.clinicId, userId: req.user._id, action: 'KNOWLEDGE_DOCUMENT_UPDATED', resource: 'Document', resourceId: String(doc._id), details: { title: doc.title } }).catch(() => {});
    res.json({ ...doc.toObject(), chunksCount: doc.chunks.length, chunks: undefined });
  } catch (error) {
    fail(res, error, 'Erreur lors de la modification du document');
  }
});

// POST /api/knowledge/ask - Assistant RAG : réponse fondée uniquement sur les documents et l'agenda
router.post('/ask', protect, async (req, res) => {
  try {
    const { question } = req.body || {};
    if (typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ message: 'Question requise' });
    }
    const result = await answerQuestion({ question, clinicId: req.clinicId, user: req.user });
    res.json({ question: question.trim(), ...result });
  } catch (error) {
    fail(res, error, 'Erreur lors de l’interrogation RAG');
  }
});

// DELETE /api/knowledge/:id
router.delete('/:id', protect, authorize('ADMIN', 'PRATICIEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const doc = await Document.findOneAndDelete({ _id: req.params.id, clinicId: req.clinicId });
    if (!doc) return res.status(404).json({ message: 'Document introuvable.' });
    await AuditLog.create({ clinicId: req.clinicId, userId: req.user._id, action: 'KNOWLEDGE_DOCUMENT_DELETED', resource: 'Document', resourceId: String(doc._id), details: { title: doc.title } }).catch(() => {});
    res.json({ message: 'Document supprimé' });
  } catch (error) {
    fail(res, error, 'Erreur de suppression');
  }
});

export default router;
