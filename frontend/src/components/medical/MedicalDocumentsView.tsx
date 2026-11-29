import React, { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Search,
  UploadCloud,
  Download,
  Eye,
  ShieldCheck,
  X,
  FileCheck,
  Trash2,
  Pencil,
  RefreshCw,
} from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { apiClient, apiErrorMessage } from '../../services/apiClient';

interface KnowledgeDoc {
  _id: string;
  title: string;
  category: string;
  content: string;
  chunksCount: number;
  createdAt: string;
  updatedAt: string;
}

const CATEGORIES = [
  { id: 'ALL', label: 'Tous les documents' },
  { id: 'TARIFS_CNAM', label: 'Tarifs & CNAM' },
  { id: 'PROTOCOLES', label: 'Protocoles SAMU' },
  { id: 'ORDONNANCES', label: 'Ordonnances Types' },
  { id: 'CONSENTEMENT', label: 'Consentements' },
  { id: 'ADMINISTRATIF', label: 'Administratif' },
  { id: 'AUTRE', label: 'Autres' },
];
const CATEGORY_LABEL: Record<string, string> = {
  TARIFS_CNAM: 'Tarifs & CNAM', TARIFS: 'Tarifs', PROTOCOLES: 'Urgences Vitales', ORDONNANCES: 'Modèles Ordonnances',
  CONSENTEMENT: 'Consentements Patients', ADMINISTRATIF: 'Informations Cabinet', HORAIRES: 'Horaires', PROCEDURES: 'Procédures',
  PIECES_REQUISES: 'Pièces requises', SPECIALITES: 'Spécialités', AUTRE: 'Autre',
};
const LEGACY_FILTER: Record<string, string[]> = { TARIFS_CNAM: ['TARIFS'], ADMINISTRATIF: ['HORAIRES', 'PIECES_REQUISES'], PROTOCOLES: ['PROCEDURES'], AUTRE: ['SPECIALITES'] };

const sizeLabel = (text: string) => {
  const bytes = new Blob([text]).size;
  return bytes < 1024 ? `${bytes} o` : `${(bytes / 1024).toFixed(1)} Ko`;
};
const dayLabel = (v: string) => new Date(v).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fieldCls = 'w-full px-3.5 py-2 bg-[#F7F9FC] border border-[#E8EDF4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]';

export const MedicalDocumentsView: React.FC = () => {
  const { showToast } = useAppStore();
  const [documents, setDocuments] = useState<KnowledgeDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [previewDoc, setPreviewDoc] = useState<KnowledgeDoc | null>(null);
  const [editor, setEditor] = useState<null | { id?: string; title: string; category: string; content: string }>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/api/knowledge');
      setDocuments(data);
      setLoadError(null);
    } catch (err: any) {
      setLoadError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = documents.filter((doc) => {
    if (categoryFilter !== 'ALL' && doc.category !== categoryFilter && !(LEGACY_FILTER[categoryFilter] || []).includes(doc.category)) return false;
    if (search) {
      const q = search.toLowerCase();
      return doc.title.toLowerCase().includes(q) || doc.content.toLowerCase().includes(q);
    }
    return true;
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    setSaving(true);
    try {
      const body = { title: editor.title, category: editor.category, content: editor.content };
      if (editor.id) await apiClient.put(`/api/knowledge/${editor.id}`, body);
      else await apiClient.post('/api/knowledge', body);
      showToast({
        title: editor.id ? 'Document mis à jour' : 'Document indexé',
        message: `« ${editor.title} » est maintenant utilisé par l’assistant IA (RAG).`,
        type: 'success',
      });
      setEditor(null);
      load();
    } catch (err: any) {
      showToast({ title: 'Enregistrement impossible', message: apiErrorMessage(err), type: 'danger' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (doc: KnowledgeDoc) => {
    if (!window.confirm(`Supprimer « ${doc.title} » ? L’assistant IA ne pourra plus s’appuyer sur ce document.`)) return;
    try {
      await apiClient.delete(`/api/knowledge/${doc._id}`);
      showToast({ title: 'Document supprimé', message: doc.title, type: 'info' });
      setPreviewDoc(null);
      load();
    } catch (err: any) {
      showToast({ title: 'Suppression impossible', message: apiErrorMessage(err), type: 'danger' });
    }
  };

  const handleDownload = (doc: KnowledgeDoc) => {
    const text = `${doc.title}\nCatégorie : ${CATEGORY_LABEL[doc.category] || doc.category}\nMis à jour le ${dayLabel(doc.updatedAt)}\n\n${doc.content}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title.replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#14213D] tracking-tight">Bibliothèque Documentaire & Base RAG</h1>
          <p className="text-xs text-slate-500">
            Tarifs, protocoles d’urgence, modèles d’ordonnances et consignes du cabinet : l’assistant IA répond uniquement à partir de ces documents
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={load} aria-label="Actualiser les documents" className="p-2.5 bg-white border border-[#E8EDF4] hover:bg-slate-50 rounded-xl text-slate-600">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setEditor({ title: '', category: 'TARIFS_CNAM', content: '' })}
            className="px-4 py-2.5 bg-[#2563EB] hover:bg-blue-700 active:scale-[0.98] text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 transition-all w-fit"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Ajouter un Document</span>
          </button>
        </div>
      </div>

      {/* Search and Category Filters */}
      <div className="p-4 bg-white rounded-2xl border border-[#E8EDF4] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Rechercher un document"
            placeholder="Rechercher document, tarif, protocole..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#F7F9FC] border border-[#E8EDF4] rounded-xl text-xs text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                categoryFilter === cat.id
                  ? 'bg-[#2563EB] text-white shadow-2xs'
                  : 'bg-[#F7F9FC] border border-[#E8EDF4] text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {loading && !documents.length ? (
        <div className="p-10 text-center text-xs text-slate-400 bg-white rounded-2xl border border-[#E8EDF4]">Chargement des documents…</div>
      ) : loadError ? (
        <div className="p-6 text-xs text-rose-700 bg-rose-50 rounded-2xl border border-rose-200">{loadError}</div>
      ) : !filtered.length ? (
        <div className="p-10 text-center bg-white rounded-2xl border border-[#E8EDF4] space-y-2">
          <FileText className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs text-slate-500">{documents.length ? 'Aucun document ne correspond à cette recherche.' : 'Aucun document. Ajoutez vos tarifs, protocoles et consignes pour que l’assistant IA puisse répondre.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => (
            <div
              key={doc._id}
              className="p-5 bg-white rounded-2xl border border-[#E8EDF4] shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1" title={`${doc.chunksCount} passage(s) indexé(s)`}>
                    <ShieldCheck className="w-3 h-3" /> Indexé RAG
                  </span>
                </div>

                <h3 className="font-bold text-xs text-[#14213D] leading-snug group-hover:text-[#2563EB] transition-colors">
                  {doc.title}
                </h3>
                <span className="inline-block mt-1 text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                  {CATEGORY_LABEL[doc.category] || doc.category}
                </span>

                <p className="text-[11px] text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                  {doc.content}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400 font-mono">
                  {doc.chunksCount} passage(s) • {sizeLabel(doc.content)} • {dayLabel(doc.updatedAt)}
                </span>

                <div className="flex items-center gap-0.5">
                  <button onClick={() => setPreviewDoc(doc)} className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors" title="Prévisualiser" aria-label={`Prévisualiser ${doc.title}`}>
                    <Eye className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditor({ id: doc._id, title: doc.title, category: doc.category, content: doc.content })} className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors" title="Modifier" aria-label={`Modifier ${doc.title}`}>
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDownload(doc)} className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors" title="Télécharger" aria-label={`Télécharger ${doc.title}`}>
                    <Download className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(doc)} className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors" title="Supprimer" aria-label={`Supprimer ${doc.title}`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-in fade-in" role="dialog" aria-modal="true" aria-label={previewDoc.title}>
          <div className="bg-white rounded-3xl shadow-2xl border border-[#E8EDF4] max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8EDF4] pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#2563EB]" />
                <h3 className="font-black text-sm text-[#14213D]">{previewDoc.title}</h3>
              </div>
              <button onClick={() => setPreviewDoc(null)} aria-label="Fermer" className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-[#F7F9FC] rounded-2xl border border-[#E8EDF4] space-y-3 text-xs leading-relaxed text-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-200/60 pb-2">
                <span>Catégorie : <strong>{CATEGORY_LABEL[previewDoc.category] || previewDoc.category}</strong></span>
                <span>Mis à jour le : <strong>{dayLabel(previewDoc.updatedAt)}</strong></span>
              </div>
              <div className="whitespace-pre-wrap font-sans">{previewDoc.content}</div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Source active de l’assistant IA ({previewDoc.chunksCount} passage(s))
              </span>
              <button onClick={() => setPreviewDoc(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Document Modal */}
      {editor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-in fade-in" role="dialog" aria-modal="true" aria-label="Document">
          <div className="bg-white rounded-3xl shadow-2xl border border-[#E8EDF4] max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8EDF4] pb-3">
              <h3 className="font-black text-sm text-[#14213D] flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-[#2563EB]" />
                <span>{editor.id ? 'Modifier le document' : 'Indexer un nouveau document'}</span>
              </h3>
              <button onClick={() => setEditor(null)} aria-label="Fermer" className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <label className="block font-bold text-slate-700">Titre du document
                <input type="text" required maxLength={200} placeholder="Ex : Grille tarifaire 2026" value={editor.title}
                  onChange={(e) => setEditor({ ...editor, title: e.target.value })} className={`${fieldCls} mt-1 font-normal`} />
              </label>

              <label className="block font-bold text-slate-700">Catégorie
                <select value={editor.category} onChange={(e) => setEditor({ ...editor, category: e.target.value })} className={`${fieldCls} mt-1 font-normal`}>
                  {CATEGORIES.filter((c) => c.id !== 'ALL').map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </label>

              <label className="block font-bold text-slate-700">Contenu certifié (utilisé par l’assistant IA)
                <textarea rows={8} required minLength={10} placeholder="Indiquez les tarifs exacts, règles et consignes. Séparez les sujets par une ligne vide."
                  value={editor.content} onChange={(e) => setEditor({ ...editor, content: e.target.value })} className={`${fieldCls} mt-1 font-normal`} />
              </label>
              <p className="text-[10px] text-slate-400">Le document est découpé en passages et indexé immédiatement : l’assistant cite le titre comme source.</p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditor(null)} className="px-4 py-2 border border-[#E8EDF4] rounded-xl text-slate-600 font-bold">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-[#2563EB] text-white rounded-xl font-bold shadow-xs hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Indexation…' : editor.id ? 'Enregistrer' : 'Certifier & indexer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
