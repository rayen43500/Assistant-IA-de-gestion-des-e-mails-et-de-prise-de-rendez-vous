/**
 * Facturation de la plateforme — MODE TEST UNIQUEMENT.
 *
 *  - SIMULATION : prestataire intégré, cartes de test (aucun compte requis)
 *  - STRIPE     : Stripe Checkout en mode test (clé sk_test_… dans STRIPE_SECRET_KEY)
 *  - PAYPAL     : PayPal sandbox (PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET)
 *
 * Les clés de production (sk_live_…, PayPal live) sont refusées : aucun argent réel n'est jamais débité.
 */
import crypto from 'crypto';

export const PLANS = Object.freeze({
  STARTER: {
    id: 'STARTER', name: 'Starter', monthlyTND: 89, yearlyTND: 890, maxPractitioners: 1,
    features: ['1 praticien titulaire', 'Jusqu’à 300 e-mails traités / mois', 'Synchronisation Google Calendar', 'Réservation en ligne des patients'],
  },
  PRO: {
    id: 'PRO', name: 'Professionnel', monthlyTND: 189, yearlyTND: 1890, maxPractitioners: 3,
    features: ['Jusqu’à 3 praticiens + secrétariat', 'Tri et classification IA illimités', 'Rappels automatiques 24 h', 'Copilote IA sur vos documents'],
  },
  ENTERPRISE: {
    id: 'ENTERPRISE', name: 'Entreprise', monthlyTND: 390, yearlyTND: 3900, maxPractitioners: 20,
    features: ['Jusqu’à 20 praticiens', 'Multi-sites', 'Support prioritaire', 'Journal d’audit et exports'],
  },
});

export const TRIAL_DAYS = 14;
export const TND_PER_EUR = Number(process.env.TND_PER_EUR) || 3.4;

export function planPrice(plan, cycle = 'MONTHLY') {
  const p = PLANS[plan];
  if (!p) throw Object.assign(new Error('Formule inconnue.'), { status: 400 });
  return cycle === 'YEARLY' ? p.yearlyTND : p.monthlyTND;
}

export function addPeriod(from, cycle) {
  const d = new Date(from);
  if (cycle === 'YEARLY') d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

export const tndToEur = (tnd) => Math.round((tnd / TND_PER_EUR) * 100) / 100;

export function newInvoiceNumber(date = new Date()) {
  const ym = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  return `FAC-${ym}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

/* ───────────────────────── Prestataire SIMULATION ───────────────────────── */

/** Cartes de test (mêmes conventions que Stripe) */
export const TEST_CARDS = Object.freeze([
  { number: '4242424242424242', brand: 'Visa', outcome: 'SUCCEEDED', label: 'Paiement accepté' },
  { number: '5555555555554444', brand: 'Mastercard', outcome: 'SUCCEEDED', label: 'Paiement accepté' },
  { number: '4000000000000002', brand: 'Visa', outcome: 'card_declined', label: 'Carte refusée' },
  { number: '4000000000009995', brand: 'Visa', outcome: 'insufficient_funds', label: 'Solde insuffisant' },
  { number: '4000000000000069', brand: 'Visa', outcome: 'expired_card', label: 'Carte expirée' },
  { number: '4000000000000127', brand: 'Visa', outcome: 'incorrect_cvc', label: 'CVC incorrect' },
]);

const FAILURE_MESSAGES = {
  card_declined: 'La carte a été refusée par la banque émettrice.',
  insufficient_funds: 'Solde insuffisant sur la carte.',
  expired_card: 'La carte est expirée.',
  incorrect_cvc: 'Le code de sécurité (CVC) est incorrect.',
  invalid_number: 'Numéro de carte invalide.',
  invalid_expiry: 'Date d’expiration invalide ou dépassée.',
  invalid_cvc: 'Le CVC doit comporter 3 ou 4 chiffres.',
  not_test_card: 'Mode test : utilisez uniquement une carte de test (ex. 4242 4242 4242 4242).',
};

export function luhnValid(num) {
  let sum = 0;
  let dbl = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]);
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    dbl = !dbl;
  }
  return num.length >= 12 && sum % 10 === 0;
}

/**
 * Traite un paiement simulé. Ne conserve jamais le numéro complet (4 derniers chiffres seulement).
 * @returns {{ status: 'SUCCEEDED'|'FAILED', card, failureCode?, failureMessage?, providerRef }}
 */
export function processSimulatedCard({ number, expMonth, expYear, cvc }, now = new Date()) {
  const digits = String(number || '').replace(/[\s-]/g, '');
  const fail = (code, card = null) => ({ status: 'FAILED', failureCode: code, failureMessage: FAILURE_MESSAGES[code], card, providerRef: `sim_${crypto.randomBytes(8).toString('hex')}` });

  if (!/^\d{12,19}$/.test(digits) || !luhnValid(digits)) return fail('invalid_number');
  const month = Number(expMonth);
  let year = Number(expYear);
  if (year < 100) year += 2000;
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  if (!(month >= 1 && month <= 12) || !year || endOfMonth < now) return fail('invalid_expiry');
  if (!/^\d{3,4}$/.test(String(cvc || ''))) return fail('invalid_cvc');

  const test = TEST_CARDS.find((c) => c.number === digits);
  const card = { brand: test?.brand || 'Carte', last4: digits.slice(-4), expMonth: month, expYear: year };
  if (!test) return fail('not_test_card', card);
  if (test.outcome !== 'SUCCEEDED') return fail(test.outcome, card);
  return { status: 'SUCCEEDED', card, providerRef: `sim_${crypto.randomBytes(8).toString('hex')}` };
}

/* ───────────────────────── Prestataire STRIPE (test) ───────────────────────── */

export function stripeConfig() {
  const key = process.env.STRIPE_SECRET_KEY || '';
  if (!key) return { configured: false, reason: 'STRIPE_SECRET_KEY non définie' };
  if (!key.startsWith('sk_test_')) return { configured: false, reason: 'Seules les clés de test sk_test_… sont acceptées' };
  return { configured: true, key };
}

async function stripeRequest(method, pathname, params) {
  const { configured, key, reason } = stripeConfig();
  if (!configured) throw Object.assign(new Error(`Stripe indisponible : ${reason}.`), { status: 400 });
  const res = await fetch(`https://api.stripe.com/v1${pathname}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params ? new URLSearchParams(params).toString() : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(`Stripe : ${data?.error?.message || res.status}`), { status: 502 });
  return data;
}

export async function stripeCreateCheckout({ payment, successUrl, cancelUrl, clinicName }) {
  return stripeRequest('POST', '/checkout/sessions', {
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(Math.round(payment.chargedAmount * 100)),
    'line_items[0][price_data][product_data][name]': payment.description,
    'line_items[0][price_data][product_data][description]': `${clinicName} — ${payment.amountTND} TND (mode test)`,
    client_reference_id: String(payment._id),
    'metadata[paymentId]': String(payment._id),
    success_url: successUrl,
    cancel_url: cancelUrl,
  });
}

export const stripeRetrieveSession = (id) => stripeRequest('GET', `/checkout/sessions/${encodeURIComponent(id)}?expand[]=payment_intent.latest_charge`);
export const stripeRefund = (paymentIntentId) => stripeRequest('POST', '/refunds', { payment_intent: paymentIntentId });

/* ───────────────────────── Prestataire PAYPAL (sandbox) ───────────────────────── */

const PAYPAL_API = 'https://api-m.sandbox.paypal.com'; // sandbox imposé : jamais l'API live

export function paypalConfig() {
  const id = process.env.PAYPAL_CLIENT_ID || '';
  const secret = process.env.PAYPAL_CLIENT_SECRET || '';
  if (!id || !secret) return { configured: false, reason: 'PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET non définis' };
  return { configured: true, id, secret };
}

async function paypalToken() {
  const { configured, id, secret, reason } = paypalConfig();
  if (!configured) throw Object.assign(new Error(`PayPal indisponible : ${reason}.`), { status: 400 });
  const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(`PayPal : ${data?.error_description || res.status}`), { status: 502 });
  return data.access_token;
}

async function paypalRequest(method, pathname, body) {
  const token = await paypalToken();
  const res = await fetch(`${PAYPAL_API}${pathname}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(`PayPal : ${data?.message || data?.details?.[0]?.description || res.status}`), { status: 502 });
  return data;
}

export async function paypalCreateOrder({ payment, returnUrl, cancelUrl }) {
  const order = await paypalRequest('POST', '/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      reference_id: String(payment._id),
      description: payment.description.slice(0, 127),
      amount: { currency_code: 'EUR', value: payment.chargedAmount.toFixed(2) },
    }],
    application_context: { return_url: returnUrl, cancel_url: cancelUrl, user_action: 'PAY_NOW', shipping_preference: 'NO_SHIPPING' },
  });
  const approve = order.links?.find((l) => l.rel === 'approve' || l.rel === 'payer-action')?.href;
  return { id: order.id, approveUrl: approve };
}

export const paypalCaptureOrder = (orderId) => paypalRequest('POST', `/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {});
export const paypalRefundCapture = (captureId) => paypalRequest('POST', `/v2/payments/captures/${encodeURIComponent(captureId)}/refund`, {});

export function providersStatus() {
  const s = stripeConfig();
  const p = paypalConfig();
  return {
    mode: 'TEST',
    currency: 'TND',
    tndPerEur: TND_PER_EUR,
    providers: [
      { id: 'SIMULATION', name: 'Simulation (cartes de test)', configured: true, detail: 'Intégré, aucun compte requis' },
      { id: 'STRIPE', name: 'Stripe — mode test', configured: s.configured, detail: s.configured ? 'Clé sk_test_ configurée' : s.reason },
      { id: 'PAYPAL', name: 'PayPal — sandbox', configured: p.configured, detail: p.configured ? 'Identifiants sandbox configurés' : p.reason },
    ],
    testCards: TEST_CARDS.map(({ number, brand, label }) => ({ number, brand, label })),
  };
}
