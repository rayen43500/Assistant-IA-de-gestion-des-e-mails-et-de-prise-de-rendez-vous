import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, Copy, Lightbulb, BookOpen, ShieldCheck, AlertTriangle, Trash2 } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { apiClient, apiErrorMessage } from '../../services/apiClient';

interface Source { title: string; excerpt: string; score: number }
interface Message {
  sender: 'USER' | 'AI';
  text: string;
  timestamp: string;
  sources?: Source[];
  grounded?: boolean;
  error?: boolean;
}

const SUGGESTIONS = [
  'Quels sont mes horaires et mes pauses actuelles ?',
  'Un patient demande un rendez-vous jeudi à 13h',
  'Quels créneaux sont disponibles demain ?',
  'Quels sont les tarifs de consultation et les remboursements CNAM ?',
  'Quelle est la procédure SAMU en cas de douleur thoracique ?',
  'Quels sont mes rendez-vous aujourd’hui ?',
];

const nowLabel = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export const AiAssistantWorkspace: React.FC = () => {
  const { currentUser, showToast } = useAppStore();
  const greeting: Message = {
    sender: 'AI',
    text: `Bonjour ${currentUser?.name || ''}. Je réponds à partir des documents certifiés de votre cabinet (tarifs, protocoles, ordonnances types, consignes) et de votre agenda en temps réel (créneaux libres, pauses, rendez-vous). Si une information n’y figure pas, je vous le dis au lieu de l’inventer.`,
    timestamp: nowLabel(),
  };
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [docsCount, setDocsCount] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiClient.get('/api/knowledge').then((r) => setDocsCount(r.data.length)).catch(() => setDocsCount(null));
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, isTyping]);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || isTyping) return;
    setMessages((prev) => [...prev, { sender: 'USER', text: q, timestamp: nowLabel() }]);
    setInputValue('');
    setIsTyping(true);
    try {
      const { data } = await apiClient.post('/api/knowledge/ask', { question: q });
      setMessages((prev) => [...prev, { sender: 'AI', text: data.answer, timestamp: nowLabel(), sources: data.sources, grounded: data.grounded }]);
    } catch (err: any) {
      setMessages((prev) => [...prev, { sender: 'AI', text: `Impossible d’interroger la base documentaire : ${apiErrorMessage(err)}`, timestamp: nowLabel(), error: true }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    ask(inputValue);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    showToast({ title: 'Copié dans le presse-papier', message: 'La réponse de l’assistant est prête à être collée.', type: 'info' });
  };

  return (
    <div className="h-[calc(100vh-7rem)] min-h-[480px] flex gap-6 font-sans min-w-0">
      {/* Discussion */}
      <div className="flex-1 min-w-0 bg-white rounded-2xl border border-[#E5EAF2] shadow-xs flex flex-col overflow-hidden">
        <div className="p-4 border-b border-[#E5EAF2] bg-[#F7F9FC] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-[#14213D]">Assistant IA du cabinet (RAG)</h3>
              <p className="text-[11px] text-slate-500 truncate">Réponses fondées sur vos documents certifiés et votre agenda, avec sources citées</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-xl border border-purple-200 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> {docsCount === null ? 'Base documentaire' : `${docsCount} document(s) indexé(s)`}
            </span>
            <button onClick={() => setMessages([greeting])} title="Effacer la conversation" aria-label="Effacer la conversation" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4" aria-live="polite">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 max-w-2xl ${msg.sender === 'USER' ? 'ml-auto flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${msg.sender === 'USER' ? 'bg-[#2563EB] text-white' : 'bg-purple-100 text-purple-700'}`}>
                {msg.sender === 'USER' ? 'Dr' : <Sparkles className="w-4 h-4" />}
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-2xs break-words ${
                  msg.sender === 'USER'
                    ? 'bg-[#2563EB] text-white rounded-tr-none'
                    : msg.error ? 'bg-rose-50 text-rose-800 border border-rose-200 rounded-tl-none'
                      : msg.grounded === false ? 'bg-amber-50 text-amber-900 border border-amber-200 rounded-tl-none'
                        : 'bg-[#F7F9FC] text-slate-800 border border-[#E5EAF2] rounded-tl-none'
                }`}>
                  {msg.grounded === false && <AlertTriangle className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />}
                  {msg.text}
                </div>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 text-[10px] text-slate-400">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>Sources :</span>
                    {msg.sources.map((s) => (
                      <span key={s.title} title={s.excerpt || undefined} className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-600 font-medium">
                        {s.title}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                  <span>{msg.timestamp}</span>
                  {msg.sender === 'AI' && (
                    <button onClick={() => handleCopy(msg.text)} className="hover:text-slate-700 p-0.5 rounded" title="Copier la réponse" aria-label="Copier la réponse">
                      <Copy className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-400 italic">
              <Sparkles className="w-4 h-4 text-purple-600 animate-spin" />
              <span>Recherche dans les documents et l’agenda…</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggestions (écrans étroits) */}
        <div className="xl:hidden flex gap-1.5 overflow-x-auto px-3 pt-2 no-scrollbar">
          {SUGGESTIONS.map((p) => (
            <button key={p} onClick={() => ask(p)} disabled={isTyping} className="shrink-0 px-2.5 py-1 rounded-full border border-slate-200 bg-[#F7F9FC] text-[10px] text-slate-600 hover:bg-purple-50 disabled:opacity-50">
              {p}
            </button>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-[#E5EAF2] bg-white flex items-center gap-2 sm:gap-3">
          <input
            type="text"
            aria-label="Question pour l’assistant IA"
            placeholder="Posez une question sur vos tarifs, protocoles, horaires ou créneaux…"
            value={inputValue}
            maxLength={1000}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 min-w-0 px-3 sm:px-4 py-2 sm:py-2.5 text-xs bg-[#F7F9FC] border border-[#E5EAF2] rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
          />
          <button type="submit" disabled={!inputValue.trim() || isTyping} aria-label="Envoyer la question"
            className="p-2 sm:p-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white shadow-sm transition-all shrink-0">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Suggestions (grand écran) */}
      <aside className="hidden xl:flex w-80 shrink-0 bg-white rounded-2xl border border-[#E5EAF2] shadow-xs p-5 flex-col justify-between gap-4 overflow-y-auto">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Questions & tests IA</span>
          </div>
          <div className="space-y-2">
            {SUGGESTIONS.map((p) => (
              <button key={p} onClick={() => ask(p)} disabled={isTyping}
                className="w-full p-2.5 rounded-xl border border-slate-100 bg-[#F7F9FC] hover:bg-purple-50 hover:border-purple-200 text-left text-slate-700 hover:text-purple-900 transition-all text-[11px] leading-relaxed disabled:opacity-50">
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-[11px] text-purple-900 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Réponses vérifiables</span>
          </div>
          <p className="opacity-90">Chaque réponse cite ses sources. Pour enrichir l’assistant, ajoutez ou modifiez un document dans « Documents ».</p>
        </div>
      </aside>
    </div>
  );
};
