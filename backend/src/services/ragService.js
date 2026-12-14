/**
 * Assistant RAG du cabinet (Retrieval-Augmented Generation, mode extractif).
 *
 *  1. Recherche (BM25) dans les documents certifiés du cabinet, la base de connaissances
 *     et la fiche du cabinet (horaires, coordonnées, tarifs).
 *  2. Données temps réel de l'agenda du praticien connecté (créneaux libres, pause, RDV).
 *  3. Réponse composée UNIQUEMENT à partir des passages retrouvés, avec leurs sources :
 *     si rien de pertinent n'est trouvé, l'assistant le dit au lieu d'inventer.
 */
import mongoose from 'mongoose';
import Document from '../models/Document.js';
import KnowledgeBase from '../models/KnowledgeBase.js';
import Clinic from '../models/Clinic.js';
import Doctor from '../models/Doctor.js';
import InternalSchedule from '../models/InternalSchedule.js';
import Appointment from '../models/Appointment.js';
import {
  DEFAULT_WEEKLY_HOURS, getCabinetNow, addDays, loadPractitionerDay, checkTimeInDay,
} from './availabilityService.js';
import { normalizeText, parseDateFromText, parseTimeFromText, formatDateFr } from './smartBookingDecisionService.js';

/* ───────────────────────── Traitement du texte ───────────────────────── */

const STOPWORDS = new Set(('a au aux avec ce ces cet cette dans de des du elle en et est etre il ils je la le les leur lui ma mais me mes moi mon ne nos notre nous on ou par pas pour qu que quel quelle quelles quels qui sa se ses son sont sur ta te tes toi ton tu un une vos votre vous y '
  + 'c d j l m n s t qu est-ce quoi comment combien quand ou est sont ai as avons avez ont fait faire peut peux puis dois doit bien tres plus moins tout tous toute toutes '
  + 'the of and to in is for what how '
  // mots trop génériques dans un cabinet : ils ne doivent pas suffire à rendre un document pertinent
  + 'patient patients patiente demande demander demandent rendez rdv cabinet docteur dr bonjour merci souhaite voudrais veut mon mes actuel actuelle actuelles').split(/\s+/));

/** Synonymes métier : la question du praticien n'emploie pas toujours les mots du document */
const SYNONYMS = {
  prix: ['tarif'], cout: ['tarif'], coute: ['tarif'], honorair: ['tarif'], payer: ['tarif'], combien: ['tarif'],
  rembours: ['cnam', 'tarif'], securit: ['cnam'], assuranc: ['cnam', 'convention'], mutuell: ['convention'],
  urgenc: ['samu', 'urgence'], samu: ['urgence'], douleur: ['urgence'], thorac: ['urgence', 'douleur'],
  horair: ['ouvert', 'ferme'], ouvert: ['horair'], ferme: ['horair'], heure: ['horair'],
  adress: ['coordonne'], telephon: ['coordonne'], contact: ['coordonne'],
  ordonnan: ['posolog', 'prescript'], medicam: ['posolog', 'ordonnan'], statin: ['atorvastatin'],
  consentem: ['signatur', 'consentement'], echo: ['echocardiograph', 'doppler'], ecg: ['electrocardiogramm'],
};

const stem = (w) => {
  let s = w.replace(/(ements?|ations?|ances?|ences?|euses?|eurs?|ables?|iques?)$/, '');
  s = s.replace(/(es|s|x|e)$/, '');
  return s.length >= 3 ? s.slice(0, 9) : w;
};

export function tokenize(text = '') {
  return normalizeText(text)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && (w.length > 1 || /\d/.test(w)) && !STOPWORDS.has(w))
    .map(stem);
}

/**
 * Mots qui indiquent seulement le type de question (un prix), sans en porter le sujet : « le prix
 * d'une greffe » ne doit pas retenir la grille tarifaire par le seul synonyme prix -> tarif.
 */
const QUESTION_ONLY = ['prix', 'cout', 'coute', 'combien', 'payer', 'honorair'];
const isSynonymTrigger = (t) => QUESTION_ONLY.some((key) => t.startsWith(key) || key.startsWith(t));

function expandQuery(tokens) {
  const out = new Set(tokens);
  for (const t of tokens) {
    for (const [key, syns] of Object.entries(SYNONYMS)) {
      if (t.startsWith(key) || key.startsWith(t)) syns.forEach((s) => out.add(stem(s)));
    }
  }
  return [...out];
}

/** Découpe un document en passages (paragraphes, puis phrases si trop long) */
export function chunkText(text = '', max = 480) {
  const parts = [];
  for (const para of String(text).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)) {
    if (para.length <= max) { parts.push(para); continue; }
    let buf = '';
    for (const sentence of para.split(/(?<=[.!?;])\s+/)) {
      if ((buf + ' ' + sentence).length > max && buf) { parts.push(buf.trim()); buf = ''; }
      buf += ' ' + sentence;
    }
    if (buf.trim()) parts.push(buf.trim());
  }
  return parts;
}

/* ───────────────────────── Index BM25 ───────────────────────── */

/**
 * @param {{ id: string, title: string, text: string, category?: string }[]} passages
 */
export function buildIndex(passages) {
  const docs = passages.map((p) => {
    const tokens = [...tokenize(p.title), ...tokenize(p.title), ...tokenize(p.text)]; // titre pondéré x2
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    return { ...p, tf, len: tokens.length };
  });
  const df = new Map();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  const avgLen = docs.reduce((a, d) => a + d.len, 0) / Math.max(1, docs.length);
  return { docs, df, avgLen, N: docs.length };
}

export function search(index, query, { k1 = 1.4, b = 0.75, limit = 4 } = {}) {
  const original = tokenize(query);
  const terms = expandQuery(original);
  if (!terms.length || !index.N) return [];
  // Termes « de contenu » de la question : ni mot vide, ni simple déclencheur de synonymes
  const contentTerms = new Set(original.filter((t) => !isSynonymTrigger(t)));
  const scored = index.docs.map((d) => {
    let score = 0;
    const matched = [];
    for (const t of terms) {
      // correspondance exacte, sinon préfixe (≥ 4 lettres) pour tolérer les variantes
      let f = d.tf.get(t) || 0;
      let n = index.df.get(t) || 0;
      if (!f && t.length >= 4) {
        for (const [term, count] of d.tf) {
          if (term.length >= 4 && (term.startsWith(t) || t.startsWith(term))) { f += count; n = Math.max(n, index.df.get(term) || 1); }
        }
      }
      if (!f) continue;
      matched.push(t);
      const idf = Math.log(1 + (index.N - n + 0.5) / (n + 0.5));
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + b * (d.len / index.avgLen))));
    }
    // Si la question a des termes de contenu, au moins l'un d'eux doit figurer dans le passage :
    // un passage retenu par le seul synonyme d'un mot interrogatif (prix -> tarif) est hors sujet
    const contentMatched = matched.filter((t) => contentTerms.has(t)).length;
    if (contentTerms.size > 0 && contentMatched === 0) score = 0;
    return { ...d, score, matched, contentMatched };
  }).filter((d) => d.score > 0);
  scored.sort((a, b2) => b2.score - a.score);
  return scored.slice(0, limit).map(({ tf, ...rest }) => rest);
}

/** Phrases du passage les plus proches de la question */
function bestSentences(text, query, max = 3) {
  const q = new Set(expandQuery(tokenize(query)));
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 3);
  if (sentences.length <= max) return sentences.join(' ');
  const ranked = sentences.map((s, i) => ({ s, i, n: tokenize(s).filter((t) => q.has(t) || [...q].some((x) => x.length >= 4 && (t.startsWith(x) || x.startsWith(t)))).length }));
  const keep = ranked.filter((r) => r.n > 0).sort((a, b) => b.n - a.n).slice(0, max).sort((a, b) => a.i - b.i);
  return (keep.length ? keep : ranked.slice(0, max)).map((r) => r.s).join(' ');
}

/* ───────────────────────── Corpus du cabinet ───────────────────────── */

const DAY_ORDER = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const OPENING_KEYS = { monday: 'Lundi', tuesday: 'Mardi', wednesday: 'Mercredi', thursday: 'Jeudi', friday: 'Vendredi', saturday: 'Samedi', sunday: 'Dimanche' };

function describeWeek(hours) {
  return DAY_ORDER.map((day) => {
    const d = hours.find((h) => h.day === day);
    if (!d || !d.active) return `${day} : fermé`;
    return `${day} : ${d.start} - ${d.end}${d.hasBreak && d.breakStart ? ` (pause ${d.breakStart} - ${d.breakEnd})` : ''}`;
  }).join('\n');
}

async function loadCorpus(clinicId) {
  const [docs, kb, clinic] = await Promise.all([
    Document.find({ clinicId }).lean(),
    KnowledgeBase.find({ tenantId: clinicId, isActive: { $ne: false } }).lean().catch(() => []),
    Clinic.findById(clinicId).lean(),
  ]);
  const passages = [];
  for (const d of docs) {
    chunkText(d.content).forEach((text, i) => passages.push({ id: `doc:${d._id}:${i}`, docId: String(d._id), title: d.title, category: d.category, text }));
  }
  for (const k of kb) {
    chunkText(k.content).forEach((text, i) => passages.push({ id: `kb:${k._id}:${i}`, title: k.title, category: k.category, text: `${text}${k.keywords?.length ? `\nMots-clés : ${k.keywords.join(', ')}` : ''}` }));
  }
  if (clinic) {
    const addr = [clinic.address?.street, clinic.address?.city, clinic.address?.country].filter(Boolean).join(', ');
    passages.push({ id: 'clinic:contact', title: 'Coordonnées du cabinet', category: 'FICHE_CABINET', text: `${clinic.name}. Adresse : ${addr || 'non renseignée'}. Téléphone : ${clinic.phone || 'non renseigné'}. E-mail : ${clinic.email || 'non renseigné'}.` });
    if (clinic.openingHours) {
      const lines = Object.entries(OPENING_KEYS).map(([key, label]) => {
        const h = clinic.openingHours[key] || {};
        return h.closed || !h.open ? `${label} : fermé` : `${label} : ${h.open} - ${h.close}`;
      });
      passages.push({ id: 'clinic:hours', title: 'Horaires d’ouverture du cabinet', category: 'FICHE_CABINET', text: lines.join('\n') });
    }
    if (clinic.pricing?.length) {
      passages.push({ id: 'clinic:pricing', title: 'Tarifs du cabinet', category: 'FICHE_CABINET', text: clinic.pricing.map((p) => `${p.serviceName} : ${p.priceTND} TND${p.description ? ` (${p.description})` : ''}`).join('\n') });
    }
  }
  return { passages, documentsCount: docs.length + kb.length };
}

/* ───────────────────────── Agenda temps réel ───────────────────────── */

const AGENDA_RE = /\b(dispo|disponib|creneau|creneaux|libre|agenda|planning|rendez|rdv|horaire|pause|dejeuner|occupe|reserv)/;

async function resolvePractitioner(user, clinicId) {
  if (!user || mongoose.connection.readyState !== 1) return null;
  if (user.role === 'PRATICIEN' && typeof user.save === 'function') {
    return Doctor.findOne({ userId: user._id }).lean();
  }
  return Doctor.findOne({ tenantId: clinicId, status: 'ACTIVE' }).lean();
}

async function agendaAnswer(question, doctor, now) {
  const t = normalizeText(question);
  if (!doctor || !AGENDA_RE.test(t)) return null;
  const schedule = await InternalSchedule.findOne({ doctorId: doctor._id }).lean();
  const week = schedule?.weeklyWorkingHours?.length ? schedule.weeklyWorkingHours : DEFAULT_WEEKLY_HOURS;
  const duration = schedule?.appointmentDuration || doctor.appointmentDuration || 30;
  const source = `Agenda de ${doctor.name} (temps réel)`;
  const today = getCabinetNow(now).date;
  const date = parseDateFromText(question, now);
  const time = parseTimeFromText(question);

  // « Un patient demande jeudi à 13h » → vérification du créneau précis
  if (date && time) {
    const day = await loadPractitionerDay(doctor, date, { now });
    const check = checkTimeInDay(day, time, duration);
    if (check.free) {
      return { text: `Oui : ${formatDateFr(date)} à ${time} est libre dans l’agenda de ${doctor.name} (consultation de ${duration} min). Vous pouvez confirmer ce rendez-vous.`, source };
    }
    const target = Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
    const alternatives = day.slots.filter((s) => s.available)
      .map((s) => ({ s, gap: Math.abs(Number(s.start.slice(0, 2)) * 60 + Number(s.start.slice(3)) - target) }))
      .sort((a, b) => a.gap - b.gap).slice(0, 3).map((x) => x.s.start).sort();
    return {
      text: `Non : ${formatDateFr(date)} à ${time} n’est pas possible — ${check.reason}.${alternatives.length ? `\nCréneaux libres les plus proches ce jour-là : ${alternatives.join(', ')}.` : ' Aucun autre créneau libre ce jour-là.'}`,
      source,
    };
  }

  // Liste des rendez-vous (« mes rendez-vous demain », « RDV aujourd'hui »)
  if (/\b(mes rendez|mes rdv|rdv (de |d')?aujourd|rendez-vous (de |d')?aujourd|programme|planning)\b/.test(t) || (/\b(rdv|rendez)/.test(t) && date && !/dispo|libre|creneau/.test(t))) {
    const d = date || today;
    const apts = await Appointment.find({ doctorId: doctor._id, date: d, status: { $in: ['SCHEDULED', 'CONFIRMED'] } }).sort({ 'timeSlot.start': 1 }).lean();
    return {
      text: apts.length
        ? `${apts.length} rendez-vous le ${formatDateFr(d)} :\n${apts.map((a) => `• ${a.timeSlot?.start} — ${a.patient?.name || 'Patient'}${a.reason ? ` (${a.reason})` : ''}`).join('\n')}`
        : `Aucun rendez-vous confirmé le ${formatDateFr(d)}.`,
      source,
    };
  }

  // Horaires / pause
  if (/horaire|pause|dejeuner/.test(t) && !/creneau|dispo|libre/.test(t)) {
    const holidays = (schedule?.holidays || []).filter((h) => h.end >= today);
    return {
      text: `Horaires de consultation de ${doctor.name} (durée ${duration} min) :\n${describeWeek(week)}${holidays.length ? `\nAbsences prévues : ${holidays.map((h) => `${h.title || 'Absence'} du ${h.start} au ${h.end}`).join(', ')}` : ''}\nAucun rendez-vous n’est proposé pendant les pauses.`,
      source,
    };
  }

  // Créneaux libres (date demandée, sinon les 3 prochains jours ouvrés)
  const days = [];
  for (let i = 0, d = date || today; i < (date ? 1 : 10) && days.length < (date ? 1 : 3); i++, d = addDays(d, 1)) {
    const day = await loadPractitionerDay(doctor, d, { now });
    const free = day.slots.filter((s) => s.available).map((s) => s.start);
    if (date || free.length) days.push({ d, free, reason: day.closed ? day.reason : null });
  }
  if (!days.length) return { text: `Aucun créneau libre dans les 10 prochains jours pour ${doctor.name}.`, source };
  return {
    text: `Créneaux libres de ${doctor.name} :\n${days.map(({ d, free, reason }) => `• ${formatDateFr(d)} : ${free.length ? free.slice(0, 8).join(', ') + (free.length > 8 ? ` (+${free.length - 8})` : '') : reason || 'complet'}`).join('\n')}`,
    source,
  };
}

/* ───────────────────────── Point d'entrée ───────────────────────── */

/**
 * @returns {Promise<{ answer: string, sources: {title: string, excerpt: string, score: number}[], confidence: number, grounded: boolean, mode: string }>}
 */
export async function answerQuestion({ question, clinicId, user, now = new Date() }) {
  const q = String(question || '').trim().slice(0, 1000);
  const [{ passages, documentsCount }, doctor] = await Promise.all([loadCorpus(clinicId), resolvePractitioner(user, clinicId)]);
  const agenda = await agendaAnswer(q, doctor, now).catch((e) => {
    console.warn('[RAG] Agenda indisponible :', e.message);
    return null;
  });

  const hits = search(buildIndex(passages), q, { limit: 4 });
  const top = hits[0]?.score || 0;
  // On ne garde que les passages proches du meilleur (évite les réponses hors sujet)
  const relevant = hits.filter((h) => h.score >= Math.max(1.2, top * 0.45) && h.matched.length > 0).slice(0, 3);

  const parts = [];
  if (agenda) parts.push(agenda.text);
  const seen = new Set();
  for (const h of relevant) {
    if (agenda && h.category === 'FICHE_CABINET' && h.id === 'clinic:hours') continue; // l'agenda praticien est plus précis
    const key = h.docId || h.id;
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(`D’après « ${h.title} » : ${bestSentences(h.text, q)}`);
  }

  const sources = [
    ...(agenda ? [{ title: agenda.source, excerpt: '', score: 1 }] : []),
    ...relevant.filter((h) => !(agenda && h.id === 'clinic:hours')).map((h) => ({ title: h.title, excerpt: h.text.slice(0, 220), score: Math.round(h.score * 100) / 100 })),
  ].filter((s, i, arr) => arr.findIndex((x) => x.title === s.title) === i);

  if (!parts.length) {
    return {
      answer: `Je ne trouve pas cette information dans les ${documentsCount} document(s) certifié(s) du cabinet. Pour que l’assistant puisse y répondre, ajoutez-la dans « Documents ».`,
      sources: [],
      confidence: 0,
      grounded: false,
      mode: 'RAG_EXTRACTIF',
    };
  }
  return {
    answer: parts.join('\n\n'),
    sources,
    confidence: agenda ? 0.95 : Math.min(0.95, 0.5 + top / 20),
    grounded: true,
    mode: 'RAG_EXTRACTIF',
    documentsCount,
  };
}
