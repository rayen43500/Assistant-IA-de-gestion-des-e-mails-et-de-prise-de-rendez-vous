/**
 * Facturation (MODE TEST) — composants partagés entre la console Super Admin
 * et l'espace cabinet (praticien / administrateur).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CreditCard, X, CheckCircle2, XCircle, RefreshCw, FileText, Undo2, Plus, Crown, Clock, AlertTriangle,
  Wallet, TrendingUp, Building2, Ban, RotateCcw, Lock, FlaskConical,
} from 'lucide-react';
import { apiClient, apiErrorMessage } from '../../services/apiClient';
import { useAppStore } from '../../stores/useAppStore';

/* ───────────────────────── Types ───────────────────────── */

export interface Plan { id: string; name: string; monthlyTND: number; yearlyTND: number; maxPractitioners: number; features: string[] }
export interface Provider { id: 'SIMULATION' | 'STRIPE' | 'PAYPAL'; name: string; configured: boolean; detail: string }
export interface PlansInfo { plans: Plan[]; trialDays: number; mode: string; tndPerEur: number; providers: Provider[]; testCards: { number: string; brand: string; label: string }[] }
export interface Subscription {
  id: string; clinicId: string; clinic: string; plan: string; planName: string; billingCycle: 'MONTHLY' | 'YEARLY'; priceTND: number;
  status: 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED'; trialEndsAt?: string; currentPeriodStart?: string; currentPeriodEnd?: string;
  cancelAtPeriodEnd: boolean; canceledAt?: string; lastPaymentAt?: string; createdAt: string;
}
export interface Payment {
  id: string; clinicId: string; clinic: string; invoiceNumber: string; description: string; amountTND: number; chargedAmount?: number; chargedCurrency?: string;
  provider: 'SIMULATION' | 'STRIPE' | 'PAYPAL'; status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED' | 'CANCELED';
  providerRef?: string; card?: { brand: string; last4: string; expMonth: number; expYear: number } | null; failureMessage?: string; paidAt?: string; refundedAt?: string; createdAt: string;
}

/* ───────────────────────── Utilitaires ───────────────────────── */

export function useApi<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(url));
  const reload = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    try {
      const res = await apiClient.get(url);
      setData(res.data);
      setError(null);
    } catch (err: any) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [url]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, loading, reload };
}

export const tnd = (n?: number) => `${(n ?? 0).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} TND`;
export const fmtDay = (v?: string) => (v ? new Date(v).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—');
const fmtDateTime = (v?: string) => (v ? new Date(v).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');

const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`bg-white rounded-2xl border border-[#E5EAF2] shadow-xs ${className}`}>{children}</div>
);
const btn = 'px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors';
const btnPrimary = `${btn} bg-[#1F8073] hover:bg-blue-700 text-white`;
const btnGhost = `${btn} bg-white border border-[#E5EAF2] hover:bg-slate-50 text-slate-700`;
const inputCls = 'w-full px-3 py-2 bg-[#F7F9FC] border border-[#E5EAF2] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1F8073]';

export const TestModeBanner: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
    <FlaskConical className="w-4 h-4 shrink-0 mt-0.5" />
    <span>
      <b>Mode test</b> : aucun argent réel n’est débité.{!compact && ' Utilisez les cartes virtuelles de test (ex. Visa 4242 4242 4242 4242), Stripe en mode test ou le bac à sable PayPal.'}
    </span>
  </div>
);

const SUB_STATUS: Record<string, { label: string; cls: string }> = {
  TRIALING: { label: 'Essai gratuit', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  ACTIVE: { label: 'Actif', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  PAST_DUE: { label: 'Paiement en attente', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  CANCELED: { label: 'Résilié', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};
const PAY_STATUS: Record<string, { label: string; cls: string }> = {
  SUCCEEDED: { label: 'Réussi', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  FAILED: { label: 'Échoué', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  REFUNDED: { label: 'Remboursé', cls: 'bg-violet-50 text-violet-700 border-violet-200' },
  CANCELED: { label: 'Annulé', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};
export const PROVIDER_LABEL: Record<string, string> = { SIMULATION: 'Carte test', STRIPE: 'Stripe test', PAYPAL: 'PayPal sandbox' };

export const StatusPill: React.FC<{ status: string; kind?: 'sub' | 'pay' }> = ({ status, kind = 'sub' }) => {
  const s = (kind === 'sub' ? SUB_STATUS : PAY_STATUS)[status] || { label: status, cls: 'bg-slate-100 text-slate-600 border-slate-200' };
  return <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${s.cls}`}>{s.label}</span>;
};

/** Ouvre la facture HTML (récupérée avec le jeton d'authentification) dans un nouvel onglet */
export async function openInvoice(paymentId: string) {
  const win = window.open('', '_blank');
  try {
    const res = await apiClient.get(`/api/billing/payments/${paymentId}/invoice`, { responseType: 'text' });
    const url = URL.createObjectURL(new Blob([res.data], { type: 'text/html' }));
    if (win) win.location.href = url; else window.location.href = url;
  } catch (err: any) {
    win?.close();
    useAppStore.getState().showToast({ title: 'Facture indisponible', message: apiErrorMessage(err), type: 'danger' });
  }
}

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({ title, onClose, children, wide }) => (
  <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
    <div className={`bg-white rounded-2xl shadow-xl w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[92vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8EDF4]">
        <h2 className="text-sm font-black text-[#14213D]">{title}</h2>
        <button onClick={onClose} aria-label="Fermer" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-4 h-4" /></button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);

/* ───────────────────────── Choix de formule ───────────────────────── */

export const PlanPicker: React.FC<{
  plans: Plan[]; value: string; cycle: 'MONTHLY' | 'YEARLY'; onChange: (plan: string, cycle: 'MONTHLY' | 'YEARLY') => void; current?: string;
}> = ({ plans, value, cycle, onChange, current }) => (
  <div className="space-y-3">
    <div className="inline-flex p-1 bg-[#F7F9FC] rounded-xl border border-[#E5EAF2]">
      {(['MONTHLY', 'YEARLY'] as const).map((c) => (
        <button key={c} type="button" onClick={() => onChange(value, c)}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold ${cycle === c ? 'bg-[#1F8073] text-white' : 'text-slate-600'}`}>
          {c === 'MONTHLY' ? 'Mensuel' : 'Annuel (2 mois offerts)'}
        </button>
      ))}
    </div>
    <div className="grid sm:grid-cols-3 gap-3">
      {plans.map((p) => {
        const selected = p.id === value;
        return (
          <button key={p.id} type="button" onClick={() => onChange(p.id, cycle)}
            className={`text-left p-4 rounded-2xl border-2 transition-all ${selected ? 'border-[#1F8073] bg-blue-50/50' : 'border-[#E5EAF2] hover:border-blue-200'}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#14213D] flex items-center gap-1">{p.id === 'ENTERPRISE' && <Crown className="w-3.5 h-3.5 text-amber-500" />}{p.name}</span>
              {current === p.id && <span className="text-[9px] font-bold text-blue-600 uppercase">Actuelle</span>}
            </div>
            <div className="mt-2 text-lg font-black text-[#14213D]">{tnd(cycle === 'YEARLY' ? p.yearlyTND : p.monthlyTND)}</div>
            <div className="text-[10px] text-slate-500">{cycle === 'YEARLY' ? 'par an' : 'par mois'} · TTC</div>
            <ul className="mt-2 space-y-1">
              {p.features.map((f) => <li key={f} className="text-[10px] text-slate-600 flex gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0 mt-px" />{f}</li>)}
            </ul>
          </button>
        );
      })}
    </div>
  </div>
);

/* ───────────────────────── Paiement ───────────────────────── */

const fmtCardNumber = (v: string) => v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

export const CheckoutModal: React.FC<{
  subscription: Subscription; info: PlansInfo; returnTo: 'admin' | 'app'; onClose: () => void; onDone: () => void;
}> = ({ subscription, info, returnTo, onClose, onDone }) => {
  const { showToast } = useAppStore();
  const [provider, setProvider] = useState<Provider['id']>('SIMULATION');
  const [card, setCard] = useState({ number: '4242 4242 4242 4242', exp: '12/34', cvc: '123', name: 'Dr Test' });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string; payment?: Payment } | null>(null);
  const eur = (subscription.priceTND / info.tndPerEur).toFixed(2);
  const prov = info.providers.find((p) => p.id === provider);

  const pay = async () => {
    setBusy(true);
    setResult(null);
    try {
      const [mm, yy] = card.exp.split('/').map((s) => s.trim());
      const { data } = await apiClient.post('/api/billing/payments/checkout', {
        subscriptionId: subscription.id,
        provider,
        returnTo,
        card: provider === 'SIMULATION' ? { number: card.number, expMonth: Number(mm), expYear: Number(yy), cvc: card.cvc } : undefined,
      });
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl; // page de paiement test Stripe / PayPal
        return;
      }
      setResult({ ok: true, message: data.message, payment: data.payment });
      showToast({ title: 'Paiement accepté', message: `${tnd(subscription.priceTND)} — ${subscription.planName} (mode test)`, type: 'success' });
      onDone();
    } catch (err: any) {
      const payment = err?.response?.data?.payment;
      setResult({ ok: false, message: apiErrorMessage(err), payment });
      if (payment) onDone(); // le paiement échoué apparaît dans l'historique
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Régler l’abonnement — ${subscription.clinic || 'mon cabinet'}`} onClose={onClose}>
      <div className="space-y-4">
        <TestModeBanner compact />
        <div className="flex items-center justify-between p-3 rounded-xl bg-[#F7F9FC] border border-[#E8EDF4]">
          <div>
            <div className="text-xs font-bold text-[#14213D]">{subscription.planName} · {subscription.billingCycle === 'YEARLY' ? 'annuel' : 'mensuel'}</div>
            <div className="text-[10px] text-slate-500">Prochaine période : {subscription.billingCycle === 'YEARLY' ? '12 mois' : '1 mois'}</div>
          </div>
          <div className="text-right">
            <div className="text-base font-black text-[#14213D]">{tnd(subscription.priceTND)}</div>
            {provider !== 'SIMULATION' && <div className="text-[10px] text-slate-500">≈ {eur} € envoyés au prestataire</div>}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Moyen de paiement">
          {info.providers.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={provider === p.id} onClick={() => { setProvider(p.id); setResult(null); }}
              className={`p-3 rounded-xl border-2 text-left ${provider === p.id ? 'border-[#1F8073] bg-blue-50/50' : 'border-[#E5EAF2] hover:border-blue-200'}`}>
              <div className="text-[11px] font-black text-[#14213D]">{p.id === 'SIMULATION' ? 'Carte de test' : p.id === 'STRIPE' ? 'Stripe' : 'PayPal'}</div>
              <div className={`text-[9px] mt-0.5 ${p.configured ? 'text-emerald-600' : 'text-amber-600'}`}>{p.configured ? '● Disponible' : '● Non configuré'}</div>
            </button>
          ))}
        </div>

        {provider === 'SIMULATION' && (
          <div className="space-y-3">
            <div>
              <div className="text-[11px] font-bold text-slate-700 mb-1.5">Cartes virtuelles de test (cliquez pour remplir)</div>
              <div className="grid grid-cols-2 gap-1.5">
                {info.testCards.map((c) => {
                  const ok = c.label === 'Paiement accepté';
                  return (
                    <button key={c.number} type="button" onClick={() => setCard({ ...card, number: fmtCardNumber(c.number) })}
                      className={`text-left px-2.5 py-1.5 rounded-lg border text-[10px] ${card.number.replace(/\s/g, '') === c.number ? 'border-[#1F8073] bg-blue-50' : 'border-[#E5EAF2] hover:bg-slate-50'}`}>
                      <span className="font-mono text-[#14213D]">{c.brand} ···· {c.number.slice(-4)}</span>
                      <span className={`block ${ok ? 'text-emerald-600' : 'text-rose-600'}`}>{ok ? '✓' : '✗'} {c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Aperçu de la carte virtuelle */}
            <div className="relative h-36 rounded-2xl p-4 text-white bg-gradient-to-br from-[#144842] via-[#1F8073] to-[#384B6F] shadow-md overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold tracking-widest opacity-80">CARTE VIRTUELLE · TEST</span>
                <span className="text-sm font-black italic">{card.number.startsWith('5') ? 'Mastercard' : 'VISA'}</span>
              </div>
              <div className="mt-6 font-mono text-base tracking-widest">{card.number || '•••• •••• •••• ••••'}</div>
              <div className="mt-3 flex justify-between text-[10px] uppercase opacity-90"><span>{card.name || 'Titulaire'}</span><span>{card.exp || 'MM/AA'}</span></div>
            </div>
            <div className="grid grid-cols-6 gap-2">
              <label className="col-span-6 text-[11px] font-bold text-slate-700">Numéro de carte
                <input inputMode="numeric" autoComplete="off" value={card.number} onChange={(e) => setCard({ ...card, number: fmtCardNumber(e.target.value) })} className={`${inputCls} font-mono mt-1`} />
              </label>
              <label className="col-span-3 text-[11px] font-bold text-slate-700">Titulaire
                <input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} className={`${inputCls} mt-1`} />
              </label>
              <label className="col-span-2 text-[11px] font-bold text-slate-700">Expiration
                <input placeholder="MM/AA" value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} className={`${inputCls} font-mono mt-1`} />
              </label>
              <label className="col-span-1 text-[11px] font-bold text-slate-700">CVC
                <input inputMode="numeric" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })} className={`${inputCls} font-mono mt-1`} />
              </label>
            </div>
          </div>
        )}

        {provider !== 'SIMULATION' && (
          <div className="p-3 rounded-xl border border-[#E5EAF2] text-[11px] text-slate-600 space-y-1">
            {prov?.configured ? (
              <>
                <p>Vous allez être redirigé vers la page de paiement <b>{provider === 'STRIPE' ? 'Stripe Checkout (mode test)' : 'PayPal sandbox'}</b>, puis ramené ici automatiquement.</p>
                {provider === 'STRIPE'
                  ? <p>Carte à utiliser chez Stripe : <span className="font-mono">4242 4242 4242 4242</span>, date future, CVC quelconque.</p>
                  : <p>Connectez-vous avec un compte <b>acheteur sandbox</b> (developer.paypal.com &gt; Sandbox accounts).</p>}
              </>
            ) : (
              <p className="text-amber-700">
                {prov?.detail}. Ajoutez {provider === 'STRIPE' ? <code>STRIPE_SECRET_KEY=sk_test_…</code> : <><code>PAYPAL_CLIENT_ID</code> et <code>PAYPAL_CLIENT_SECRET</code> (sandbox)</>} dans <code>backend/.env</code> puis redémarrez le backend.
              </p>
            )}
          </div>
        )}

        {result && (
          <div className={`p-3 rounded-xl border text-[11px] flex gap-2 ${result.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`} role="status">
            {result.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
            <div>
              <b>{result.ok ? 'Paiement accepté' : 'Paiement refusé'}</b> — {result.message}
              {result.payment && <div className="opacity-80">Facture {result.payment.invoiceNumber}</div>}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          {result?.ok ? (
            <>
              {result.payment && <button className={btnGhost} onClick={() => openInvoice(result.payment!.id)}><FileText className="w-3.5 h-3.5" /> Voir la facture</button>}
              <button className={btnPrimary} onClick={onClose}>Terminer</button>
            </>
          ) : (
            <>
              <button className={btnGhost} onClick={onClose}>Annuler</button>
              <button className={btnPrimary} disabled={busy || !prov?.configured} onClick={pay}>
                <Lock className="w-3.5 h-3.5" /> {busy ? 'Traitement…' : provider === 'SIMULATION' ? `Payer ${tnd(subscription.priceTND)}` : `Continuer vers ${provider === 'STRIPE' ? 'Stripe' : 'PayPal'}`}
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

/* ───────────────────────── Modale souscription / changement de formule ───────────────────────── */

export const PlanModal: React.FC<{
  info: PlansInfo; mode: 'create' | 'change'; subscription?: Subscription; clinics?: { id: string; name: string }[];
  isSuper?: boolean; onClose: () => void; onDone: (sub: Subscription) => void;
}> = ({ info, mode, subscription, clinics, isSuper, onClose, onDone }) => {
  const { showToast } = useAppStore();
  const [plan, setPlan] = useState(subscription?.plan || 'PRO');
  const [cycle, setCycle] = useState<'MONTHLY' | 'YEARLY'>(subscription?.billingCycle || 'MONTHLY');
  const [clinicId, setClinicId] = useState(clinics?.[0]?.id || '');
  const [startTrial, setStartTrial] = useState(true);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const { data } = mode === 'create'
        ? await apiClient.post('/api/billing/subscriptions', { plan, billingCycle: cycle, clinicId: isSuper ? clinicId : undefined, startTrial })
        : await apiClient.patch(`/api/billing/subscriptions/${subscription!.id}`, { action: 'change_plan', plan, billingCycle: cycle });
      showToast({ title: mode === 'create' ? 'Abonnement créé' : 'Formule modifiée', message: `${data.planName} — ${tnd(data.priceTND)}`, type: 'success' });
      onDone(data);
    } catch (err: any) {
      showToast({ title: 'Opération impossible', message: apiErrorMessage(err), type: 'danger' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={mode === 'create' ? 'Nouvel abonnement' : `Changer de formule — ${subscription?.clinic || ''}`} onClose={onClose} wide>
      <div className="space-y-4">
        {mode === 'create' && isSuper && (
          <label className="block text-[11px] font-bold text-slate-700">Cabinet
            <select value={clinicId} onChange={(e) => setClinicId(e.target.value)} className={`${inputCls} mt-1`}>
              {!clinics?.length && <option value="">Tous les cabinets ont déjà un abonnement</option>}
              {clinics?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        )}
        <PlanPicker plans={info.plans} value={plan} cycle={cycle} current={subscription?.plan} onChange={(p, c) => { setPlan(p); setCycle(c); }} />
        {mode === 'create' && (
          isSuper ? (
            <label className="flex items-center gap-2 text-[11px] text-slate-700">
              <input type="checkbox" checked={startTrial} onChange={(e) => setStartTrial(e.target.checked)} />
              Démarrer par un essai gratuit de {info.trialDays} jours (décochez pour activer directement, sans paiement)
            </label>
          ) : (
            <p className="text-[11px] text-slate-500">Essai gratuit de {info.trialDays} jours, puis réglez par carte de test, Stripe ou PayPal.</p>
          )
        )}
        {mode === 'change' && <p className="text-[11px] text-slate-500">Le nouveau tarif s’applique au prochain paiement.</p>}
        <div className="flex justify-end gap-2">
          <button className={btnGhost} onClick={onClose}>Annuler</button>
          <button className={btnPrimary} disabled={busy || (mode === 'create' && isSuper && !clinicId)} onClick={submit}>
            {busy ? 'Enregistrement…' : mode === 'create' ? (isSuper && !startTrial ? 'Activer l’abonnement' : `Démarrer l’essai gratuit`) : 'Appliquer la formule'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

/* ───────────────────────── Tableau des paiements ───────────────────────── */

export const PaymentsTable: React.FC<{ payments: Payment[]; showClinic?: boolean; onRefund?: (p: Payment) => void }> = ({ payments, showClinic, onRefund }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-xs">
      <thead className="bg-[#F7F9FC] text-slate-500 text-left">
        <tr>{['Date', 'Facture', ...(showClinic ? ['Cabinet'] : []), 'Description', 'Moyen', 'Montant', 'Statut', ''].map((h) => <th key={h} className="p-3 font-semibold whitespace-nowrap">{h}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {payments.map((p) => (
          <tr key={p.id}>
            <td className="p-3 whitespace-nowrap text-slate-500">{fmtDateTime(p.paidAt || p.createdAt)}</td>
            <td className="p-3 font-mono text-[10px] text-[#14213D]">{p.invoiceNumber}</td>
            {showClinic && <td className="p-3 font-semibold text-[#14213D]">{p.clinic}</td>}
            <td className="p-3">{p.description}{p.failureMessage && p.status !== 'SUCCEEDED' && <div className="text-[10px] text-rose-600">{p.failureMessage}</div>}</td>
            <td className="p-3 whitespace-nowrap">{PROVIDER_LABEL[p.provider]}{p.card && <div className="text-[10px] text-slate-500 font-mono">{p.card.brand} ···· {p.card.last4}</div>}</td>
            <td className="p-3 font-mono whitespace-nowrap">{tnd(p.amountTND)}{p.chargedCurrency && p.chargedCurrency !== 'TND' && <div className="text-[10px] text-slate-400">{p.chargedAmount?.toFixed(2)} {p.chargedCurrency}</div>}</td>
            <td className="p-3"><StatusPill status={p.status} kind="pay" /></td>
            <td className="p-3">
              <div className="flex gap-1 justify-end">
                {(p.status === 'SUCCEEDED' || p.status === 'REFUNDED') && (
                  <button onClick={() => openInvoice(p.id)} title="Facture" aria-label={`Facture ${p.invoiceNumber}`} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"><FileText className="w-3.5 h-3.5" /></button>
                )}
                {onRefund && p.status === 'SUCCEEDED' && (
                  <button onClick={() => onRefund(p)} title="Rembourser" aria-label={`Rembourser ${p.invoiceNumber}`} className="p-1.5 rounded-lg hover:bg-violet-50 text-violet-600"><Undo2 className="w-3.5 h-3.5" /></button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ───────────────────────── Carte « abonnement courant » ───────────────────────── */

export const SubscriptionSummary: React.FC<{ sub: Subscription; onPay?: () => void; onChange?: () => void; onCancel?: () => void; onReactivate?: () => void }> = ({ sub, onPay, onChange, onCancel, onReactivate }) => {
  const daysLeft = sub.status === 'TRIALING' && sub.trialEndsAt ? Math.max(0, Math.ceil((new Date(sub.trialEndsAt).getTime() - Date.now()) / 86400000)) : null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-base font-black text-[#14213D]">{sub.planName}</span>
        <StatusPill status={sub.status} />
        {sub.cancelAtPeriodEnd && sub.status !== 'CANCELED' && <span className="text-[10px] font-bold text-rose-600">Résiliation à la fin de la période</span>}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
        <div><div className="text-slate-500">Tarif</div><div className="font-bold text-[#14213D]">{tnd(sub.priceTND)} / {sub.billingCycle === 'YEARLY' ? 'an' : 'mois'}</div></div>
        <div><div className="text-slate-500">{sub.status === 'TRIALING' ? 'Fin de l’essai' : 'Période en cours jusqu’au'}</div><div className="font-bold text-[#14213D]">{fmtDay(sub.status === 'TRIALING' ? sub.trialEndsAt : sub.currentPeriodEnd)}</div></div>
        <div><div className="text-slate-500">Dernier paiement</div><div className="font-bold text-[#14213D]">{fmtDay(sub.lastPaymentAt)}</div></div>
        <div><div className="text-slate-500">Client depuis</div><div className="font-bold text-[#14213D]">{fmtDay(sub.createdAt)}</div></div>
      </div>
      {daysLeft !== null && <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-[11px] text-sky-800 flex gap-1.5"><Clock className="w-3.5 h-3.5 shrink-0 mt-px" /> Il reste {daysLeft} jour(s) d’essai gratuit. Réglez maintenant pour activer l’abonnement.</div>}
      {sub.status === 'PAST_DUE' && <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex gap-1.5"><AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" /> Paiement attendu : réglez l’abonnement pour continuer à utiliser l’assistant IA.</div>}
      <div className="flex flex-wrap gap-2">
        {onPay && sub.status !== 'CANCELED' && <button className={btnPrimary} onClick={onPay}><CreditCard className="w-3.5 h-3.5" /> {sub.status === 'ACTIVE' ? 'Payer la période suivante' : 'Payer maintenant'}</button>}
        {onChange && sub.status !== 'CANCELED' && <button className={btnGhost} onClick={onChange}>Changer de formule</button>}
        {onCancel && sub.status !== 'CANCELED' && !sub.cancelAtPeriodEnd && <button className={`${btn} bg-white border border-rose-200 text-rose-700 hover:bg-rose-50`} onClick={onCancel}><Ban className="w-3.5 h-3.5" /> Résilier</button>}
        {onReactivate && (sub.cancelAtPeriodEnd || sub.status === 'CANCELED') && <button className={btnGhost} onClick={onReactivate}><RotateCcw className="w-3.5 h-3.5" /> Réactiver</button>}
      </div>
    </div>
  );
};

/* ═════════════════════════ Espace cabinet (praticien / admin) ═════════════════════════ */

export const ClinicBillingPanel: React.FC = () => {
  const { showToast } = useAppStore();
  const me = useApi<{ clinic: { id: string; name: string } | null; subscription: Subscription | null; payments: Payment[] }>('/api/billing/me');
  const info = useApi<PlansInfo>('/api/billing/plans');
  const [modal, setModal] = useState<null | 'create' | 'change' | 'pay'>(null);
  const sub = me.data?.subscription || null;

  const act = async (action: string, confirmText?: string) => {
    if (!sub || (confirmText && !window.confirm(confirmText))) return;
    try {
      await apiClient.patch(`/api/billing/subscriptions/${sub.id}`, { action });
      me.reload();
    } catch (err: any) {
      showToast({ title: 'Opération impossible', message: apiErrorMessage(err), type: 'danger' });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5EAF2] shadow-xs p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center"><Wallet className="w-5 h-5" /></div>
          <div>
            <h2 className="text-sm font-black text-[#14213D]">Abonnement & facturation</h2>
            <p className="text-[11px] text-slate-500">{me.data?.clinic?.name || 'Votre cabinet'} · paiement par carte virtuelle de test, Stripe ou PayPal</p>
          </div>
        </div>
        <button onClick={() => { me.reload(); info.reload(); }} className={btnGhost} aria-label="Actualiser la facturation"><RefreshCw className="w-3.5 h-3.5" /></button>
      </div>
      <TestModeBanner />

      {(me.loading && !me.data) || (info.loading && !info.data) ? (
        <p className="text-xs text-slate-400">Chargement…</p>
      ) : me.error || info.error ? (
        <p className="text-xs text-rose-600">{me.error || info.error}</p>
      ) : (
        <>
          {sub && sub.status !== 'CANCELED' ? (
            <SubscriptionSummary sub={sub}
              onPay={() => setModal('pay')}
              onChange={() => setModal('change')}
              onCancel={() => act('cancel', 'Résilier l’abonnement à la fin de la période en cours ?')}
              onReactivate={() => act('reactivate')} />
          ) : (
            <div className="space-y-3">
              {sub?.status === 'CANCELED' && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                  <span>Ancien abonnement {sub.planName} résilié le {fmtDay(sub.canceledAt)}.</span>
                  <button className={btnGhost} onClick={() => act('reactivate')}><RotateCcw className="w-3.5 h-3.5" /> Réactiver</button>
                </div>
              )}
              <p className="text-xs text-slate-600">Aucun abonnement en cours. Choisissez une formule : {info.data?.trialDays} jours d’essai gratuit.</p>
              <button className={btnPrimary} onClick={() => setModal('create')}><Plus className="w-3.5 h-3.5" /> Choisir une formule</button>
            </div>
          )}

          <div>
            <h3 className="text-xs font-black text-[#14213D] mb-2">Historique des paiements</h3>
            {me.data?.payments.length
              ? <div className="border border-[#E8EDF4] rounded-xl overflow-hidden"><PaymentsTable payments={me.data.payments} /></div>
              : <p className="text-[11px] text-slate-400">Aucun paiement pour le moment.</p>}
          </div>
        </>
      )}

      {info.data && modal === 'create' && <PlanModal info={info.data} mode="create" onClose={() => setModal(null)} onDone={() => { setModal(null); me.reload(); }} />}
      {info.data && sub && modal === 'change' && <PlanModal info={info.data} mode="change" subscription={sub} onClose={() => setModal(null)} onDone={() => { setModal(null); me.reload(); }} />}
      {info.data && sub && modal === 'pay' && <CheckoutModal subscription={{ ...sub, clinic: sub.clinic || me.data?.clinic?.name || '' }} info={info.data} returnTo="app" onClose={() => setModal(null)} onDone={() => me.reload()} />}
    </div>
  );
};

/* ═════════════════════════ Console Super Admin ═════════════════════════ */

const Kpi: React.FC<{ label: string; value: React.ReactNode; sub?: string; icon: React.ElementType; tone?: string }> = ({ label, value, sub, icon: Icon, tone = 'text-blue-600 bg-blue-50' }) => (
  <Card className="p-5">
    <div className="flex items-center justify-between">
      <span className="text-xs font-semibold text-slate-500">{label}</span>
      <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${tone}`}><Icon className="w-4 h-4" /></span>
    </div>
    <div className="text-2xl font-black text-[#14213D] mt-2">{value}</div>
    {sub && <div className="text-[11px] text-slate-500 mt-1">{sub}</div>}
  </Card>
);

const Header: React.FC<{ title: string; subtitle: string; onRefresh: () => void; action?: React.ReactNode }> = ({ title, subtitle, onRefresh, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h1 className="text-xl font-black text-[#14213D] tracking-tight">{title}</h1>
      <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
    </div>
    <div className="flex items-center gap-2">
      <button onClick={onRefresh} className={btnGhost}><RefreshCw className="w-3.5 h-3.5" /> Actualiser</button>
      {action}
    </div>
  </div>
);

const ProvidersCard: React.FC<{ info: PlansInfo }> = ({ info }) => (
  <Card className="p-5 space-y-3">
    <h2 className="text-sm font-black text-[#14213D]">Prestataires de paiement (mode test)</h2>
    {info.providers.map((p) => (
      <div key={p.id} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#F7F9FC] border border-[#E8EDF4]">
        <div>
          <div className="text-xs font-bold text-[#14213D]">{p.name}</div>
          <div className="text-[10px] text-slate-500">{p.detail}</div>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${p.configured ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>{p.configured ? 'Prêt' : 'À configurer'}</span>
      </div>
    ))}
    <p className="text-[10px] text-slate-400">Stripe : <code>STRIPE_SECRET_KEY=sk_test_…</code> · PayPal : <code>PAYPAL_CLIENT_ID</code> / <code>PAYPAL_CLIENT_SECRET</code> (sandbox) dans backend/.env. Les clés de production sont refusées.</p>
  </Card>
);

export const RealAdminSubscriptions: React.FC = () => {
  const { showToast } = useAppStore();
  const [status, setStatus] = useState('');
  const subs = useApi<Subscription[]>(`/api/billing/subscriptions${status ? `?status=${status}` : ''}`);
  const overview = useApi<any>('/api/billing/overview');
  const info = useApi<PlansInfo>('/api/billing/plans');
  const clinics = useApi<any[]>('/api/admin/clinics');
  const [modal, setModal] = useState<null | { kind: 'create' } | { kind: 'change' | 'pay'; sub: Subscription }>(null);
  const reloadAll = () => { subs.reload(); overview.reload(); clinics.reload(); };

  const freeClinics = useMemo(() => {
    const taken = new Set((subs.data || []).filter((s) => s.status !== 'CANCELED').map((s) => s.clinicId));
    return (clinics.data || []).filter((c) => !taken.has(c.id)).map((c) => ({ id: c.id, name: c.name }));
  }, [subs.data, clinics.data]);

  const act = async (sub: Subscription, action: string, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    try {
      await apiClient.patch(`/api/billing/subscriptions/${sub.id}`, { action });
      showToast({ title: 'Abonnement mis à jour', message: sub.clinic, type: 'success' });
      reloadAll();
    } catch (err: any) {
      showToast({ title: 'Opération impossible', message: apiErrorMessage(err), type: 'danger' });
    }
  };
  const o = overview.data;

  return (
    <div className="space-y-6">
      <Header title="Abonnements" subtitle="Formules souscrites par les cabinets — essais, activations, résiliations" onRefresh={reloadAll}
        action={<button className={btnPrimary} onClick={() => setModal({ kind: 'create' })}><Plus className="w-3.5 h-3.5" /> Nouvel abonnement</button>} />
      <TestModeBanner />
      {o && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Kpi label="Revenu mensuel récurrent" value={tnd(o.mrrTND)} sub={`${tnd(o.arrTND)} / an`} icon={TrendingUp} tone="text-emerald-600 bg-emerald-50" />
          <Kpi label="Abonnements actifs" value={o.subscriptions.byStatus.ACTIVE} sub={`Starter ${o.subscriptions.byPlan.STARTER} · Pro ${o.subscriptions.byPlan.PRO} · Entreprise ${o.subscriptions.byPlan.ENTERPRISE}`} icon={CheckCircle2} />
          <Kpi label="Essais en cours" value={o.subscriptions.byStatus.TRIALING} sub={`${o.subscriptions.byStatus.PAST_DUE} en attente de paiement`} icon={Clock} tone="text-sky-600 bg-sky-50" />
          <Kpi label="Cabinets sans abonnement" value={o.clinics.withoutSubscription} sub={`${o.clinics.total} cabinet(s) au total`} icon={Building2} tone="text-amber-600 bg-amber-50" />
        </div>
      )}

      {info.data && (
        <Card className="p-5">
          <h2 className="text-sm font-black text-[#14213D] mb-3">Catalogue des formules</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {info.data.plans.map((p) => (
              <div key={p.id} className="p-4 rounded-xl border border-[#E5EAF2] bg-[#F7F9FC]">
                <div className="text-xs font-black text-[#14213D]">{p.name}</div>
                <div className="text-sm font-black text-[#1F8073] mt-1">{tnd(p.monthlyTND)} <span className="text-[10px] text-slate-500 font-semibold">/ mois</span></div>
                <div className="text-[10px] text-slate-500">ou {tnd(p.yearlyTND)} / an · {p.maxPractitioners} praticien(s) max.</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <div className="flex flex-wrap items-center gap-2 p-4 border-b border-[#E8EDF4]">
          {[['', 'Tous'], ['ACTIVE', 'Actifs'], ['TRIALING', 'Essais'], ['PAST_DUE', 'Impayés'], ['CANCELED', 'Résiliés']].map(([v, l]) => (
            <button key={v} onClick={() => setStatus(v)} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold ${status === v ? 'bg-[#14213D] text-white' : 'bg-[#F7F9FC] text-slate-600 hover:bg-slate-100'}`}>{l}</button>
          ))}
        </div>
        {subs.loading && !subs.data ? <p className="p-6 text-xs text-slate-400 text-center">Chargement…</p>
          : subs.error ? <p className="p-6 text-xs text-rose-600">{subs.error}</p>
          : !subs.data?.length ? (
            <div className="p-8 text-center space-y-2">
              <CreditCard className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">Aucun abonnement{status ? ' pour ce filtre' : ''}. Créez-en un ou laissez un praticien souscrire depuis ses Paramètres.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#F7F9FC] text-slate-500 text-left">
                  <tr>{['Cabinet', 'Formule', 'Tarif', 'Statut', 'Échéance', 'Dernier paiement', 'Actions'].map((h) => <th key={h} className="p-3 font-semibold whitespace-nowrap">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subs.data.map((s) => (
                    <tr key={s.id}>
                      <td className="p-3 font-bold text-[#14213D]">{s.clinic}</td>
                      <td className="p-3">{s.planName}<div className="text-[10px] text-slate-400">{s.billingCycle === 'YEARLY' ? 'Annuel' : 'Mensuel'}</div></td>
                      <td className="p-3 font-mono whitespace-nowrap">{tnd(s.priceTND)}</td>
                      <td className="p-3"><StatusPill status={s.status} />{s.cancelAtPeriodEnd && s.status !== 'CANCELED' && <div className="text-[9px] text-rose-600 mt-0.5">fin de période</div>}</td>
                      <td className="p-3 whitespace-nowrap text-slate-600">{fmtDay(s.status === 'TRIALING' ? s.trialEndsAt : s.status === 'CANCELED' ? s.canceledAt : s.currentPeriodEnd)}</td>
                      <td className="p-3 whitespace-nowrap text-slate-600">{fmtDay(s.lastPaymentAt)}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {s.status !== 'CANCELED' && <button className="px-2 py-1 rounded-lg bg-[#1F8073] text-white text-[10px] font-bold hover:bg-blue-700" onClick={() => setModal({ kind: 'pay', sub: s })}>Encaisser</button>}
                          {s.status !== 'CANCELED' && <button className="px-2 py-1 rounded-lg border border-[#E5EAF2] text-[10px] font-bold hover:bg-slate-50" onClick={() => setModal({ kind: 'change', sub: s })}>Formule</button>}
                          {s.status !== 'CANCELED' && !s.cancelAtPeriodEnd && <button className="px-2 py-1 rounded-lg border border-[#E5EAF2] text-[10px] font-bold hover:bg-slate-50" onClick={() => act(s, 'cancel', `Résilier l’abonnement de ${s.clinic} à la fin de la période ?`)}>Résilier</button>}
                          {(s.cancelAtPeriodEnd || s.status === 'CANCELED') && <button className="px-2 py-1 rounded-lg border border-[#E5EAF2] text-[10px] font-bold hover:bg-slate-50" onClick={() => act(s, 'reactivate')}>Réactiver</button>}
                          {s.status !== 'CANCELED' && <button className="px-2 py-1 rounded-lg border border-rose-200 text-rose-700 text-[10px] font-bold hover:bg-rose-50" onClick={() => act(s, 'cancel_now', `Résilier IMMÉDIATEMENT l’abonnement de ${s.clinic} ?`)}>Résilier maintenant</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </Card>

      {info.data && modal?.kind === 'create' && <PlanModal info={info.data} mode="create" isSuper clinics={freeClinics} onClose={() => setModal(null)} onDone={() => { setModal(null); reloadAll(); }} />}
      {info.data && modal?.kind === 'change' && <PlanModal info={info.data} mode="change" subscription={modal.sub} onClose={() => setModal(null)} onDone={() => { setModal(null); reloadAll(); }} />}
      {info.data && modal?.kind === 'pay' && <CheckoutModal subscription={modal.sub} info={info.data} returnTo="admin" onClose={() => setModal(null)} onDone={reloadAll} />}
    </div>
  );
};

export const RealAdminPayments: React.FC = () => {
  const { showToast } = useAppStore();
  const [status, setStatus] = useState('');
  const [provider, setProvider] = useState('');
  const qs = new URLSearchParams({ ...(status ? { status } : {}), ...(provider ? { provider } : {}) }).toString();
  const payments = useApi<Payment[]>(`/api/billing/payments${qs ? `?${qs}` : ''}`);
  const overview = useApi<any>('/api/billing/overview');
  const info = useApi<PlansInfo>('/api/billing/plans');
  const reloadAll = () => { payments.reload(); overview.reload(); };
  const o = overview.data;
  const maxRev = Math.max(1, ...(o?.revenueByMonth || []).map((m: any) => m.amountTND));

  const refund = async (p: Payment) => {
    if (!window.confirm(`Rembourser ${tnd(p.amountTND)} à ${p.clinic} (facture ${p.invoiceNumber}) ?`)) return;
    try {
      await apiClient.post(`/api/billing/payments/${p.id}/refund`);
      showToast({ title: 'Paiement remboursé', message: `${p.invoiceNumber} — ${tnd(p.amountTND)}`, type: 'success' });
      reloadAll();
    } catch (err: any) {
      showToast({ title: 'Remboursement impossible', message: apiErrorMessage(err), type: 'danger' });
    }
  };

  return (
    <div className="space-y-6">
      <Header title="Paiements" subtitle="Transactions des cabinets (cartes de test, Stripe test, PayPal sandbox)" onRefresh={reloadAll} />
      <TestModeBanner />
      {o && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Kpi label="Encaissé ce mois-ci" value={tnd(o.payments.monthRevenueTND)} icon={Wallet} tone="text-emerald-600 bg-emerald-50" />
          <Kpi label="Paiements réussis" value={o.payments.succeeded} sub={o.payments.successRate === null ? 'Aucune transaction' : `Taux de réussite ${o.payments.successRate} %`} icon={CheckCircle2} />
          <Kpi label="Paiements échoués" value={o.payments.failed} sub={`${o.payments.pending} en attente`} icon={XCircle} tone="text-rose-600 bg-rose-50" />
          <Kpi label="Remboursé" value={tnd(o.payments.refundedTND)} icon={Undo2} tone="text-violet-600 bg-violet-50" />
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {o && (
          <Card className="p-5 lg:col-span-2">
            <h2 className="text-sm font-black text-[#14213D] mb-4">Encaissements des 6 derniers mois</h2>
            <div className="h-40 flex items-end gap-3">
              {o.revenueByMonth.map((m: any) => (
                <div key={m.month} className="flex-1 h-full flex flex-col items-center justify-end gap-1" title={tnd(m.amountTND)}>
                  <span className="text-[10px] font-mono text-slate-500">{m.amountTND ? Math.round(m.amountTND) : ''}</span>
                  <div className="w-full rounded-t-md bg-emerald-500" style={{ height: `${Math.max(2, (m.amountTND / maxRev) * 100)}%`, opacity: m.amountTND ? 1 : 0.25 }} />
                  <span className="text-[10px] text-slate-500 capitalize">{m.label}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
        {info.data && <ProvidersCard info={info.data} />}
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-2 p-4 border-b border-[#E8EDF4]">
          <select aria-label="Filtrer par statut" value={status} onChange={(e) => setStatus(e.target.value)} className="px-2.5 py-1.5 border border-[#E5EAF2] rounded-lg bg-white text-xs">
            <option value="">Tous les statuts</option>
            <option value="SUCCEEDED">Réussis</option>
            <option value="FAILED">Échoués</option>
            <option value="PENDING">En attente</option>
            <option value="REFUNDED">Remboursés</option>
            <option value="CANCELED">Annulés</option>
          </select>
          <select aria-label="Filtrer par prestataire" value={provider} onChange={(e) => setProvider(e.target.value)} className="px-2.5 py-1.5 border border-[#E5EAF2] rounded-lg bg-white text-xs">
            <option value="">Tous les moyens</option>
            <option value="SIMULATION">Carte de test</option>
            <option value="STRIPE">Stripe test</option>
            <option value="PAYPAL">PayPal sandbox</option>
          </select>
          <span className="text-[11px] text-slate-500 ml-auto">{payments.data?.length ?? 0} transaction(s)</span>
        </div>
        {payments.loading && !payments.data ? <p className="p-6 text-xs text-slate-400 text-center">Chargement…</p>
          : payments.error ? <p className="p-6 text-xs text-rose-600">{payments.error}</p>
          : !payments.data?.length ? <p className="p-8 text-xs text-slate-500 text-center">Aucun paiement. Encaissez un abonnement depuis l’onglet Abonnements avec une carte de test.</p>
          : <PaymentsTable payments={payments.data} showClinic onRefund={refund} />}
      </Card>
    </div>
  );
};
