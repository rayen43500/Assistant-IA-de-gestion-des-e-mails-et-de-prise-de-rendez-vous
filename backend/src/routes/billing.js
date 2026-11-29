/**
 * Abonnements & paiements — MODE TEST UNIQUEMENT.
 *
 *  SUPER_ADMIN       : tous les cabinets (attribution de formule, remboursement, résiliation immédiate)
 *  ADMIN / PRATICIEN : abonnement de son propre cabinet (souscription, paiement, changement de formule)
 *
 * Prestataires : SIMULATION (cartes de test), STRIPE (Checkout, clé sk_test_), PAYPAL (sandbox).
 */
import express from 'express';
import mongoose from 'mongoose';
import Clinic from '../models/Clinic.js';
import Subscription from '../models/Subscription.js';
import Payment from '../models/Payment.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateObjectIdParam } from '../middleware/validateId.js';
import {
  PLANS, TRIAL_DAYS, planPrice, addPeriod, tndToEur, newInvoiceNumber,
  processSimulatedCard, providersStatus, stripeConfig, paypalConfig,
  stripeCreateCheckout, stripeRetrieveSession, stripeRefund,
  paypalCreateOrder, paypalCaptureOrder, paypalRefundCapture,
} from '../services/billingService.js';

const router = express.Router();
router.param('id', validateObjectIdParam);

const ACTIVE_STATUSES = ['TRIALING', 'ACTIVE', 'PAST_DUE'];
const CYCLES = ['MONTHLY', 'YEARLY'];
const isSuper = (req) => req.user?.role === 'SUPER_ADMIN';
const frontendUrl = () => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
const backendBase = (req) => (process.env.PUBLIC_API_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
const cycleLabel = (c) => (c === 'YEARLY' ? 'annuel' : 'mensuel');

const audit = (req, clinicId, action, resourceId, details) => AuditLog.create({
  clinicId, userId: req?.user?._id, action, resource: 'Billing', resourceId: String(resourceId), details,
}).catch(() => {});

const httpError = (status, message) => Object.assign(new Error(message), { status });
const send = (res, error) => res.status(error.status || 500).json({ message: error.message });

/**
 * Met à jour les statuts échus (essai terminé, période expirée) : appelé avant chaque lecture.
 */
export async function syncSubscriptionStatuses(now = new Date()) {
  await Promise.all([
    Subscription.updateMany({ status: 'TRIALING', trialEndsAt: { $lt: now } }, { $set: { status: 'PAST_DUE' } }),
    Subscription.updateMany({ status: { $in: ['ACTIVE', 'PAST_DUE'] }, cancelAtPeriodEnd: true, currentPeriodEnd: { $lt: now } }, { $set: { status: 'CANCELED', canceledAt: now } }),
    Subscription.updateMany({ status: 'ACTIVE', cancelAtPeriodEnd: { $ne: true }, currentPeriodEnd: { $lt: now } }, { $set: { status: 'PAST_DUE' } }),
  ]);
}

/** Active (ou prolonge) l'abonnement après un paiement réussi. */
export async function activateAfterPayment(payment, now = new Date()) {
  const sub = await Subscription.findById(payment.subscriptionId);
  if (!sub) return null;
  const stillRunning = sub.status === 'ACTIVE' && sub.currentPeriodEnd && sub.currentPeriodEnd > now;
  const start = stillRunning ? sub.currentPeriodEnd : now;
  sub.status = 'ACTIVE';
  sub.currentPeriodStart = start;
  sub.currentPeriodEnd = addPeriod(start, sub.billingCycle);
  sub.lastPaymentAt = now;
  sub.cancelAtPeriodEnd = false;
  sub.canceledAt = undefined;
  sub.trialEndsAt = undefined;
  await sub.save();
  return sub;
}

function serializeSub(s) {
  const plan = PLANS[s.plan];
  return {
    id: String(s._id),
    clinicId: String(s.clinicId?._id || s.clinicId),
    clinic: s.clinicId?.name || '',
    plan: s.plan,
    planName: plan?.name || s.plan,
    billingCycle: s.billingCycle,
    priceTND: s.priceTND,
    status: s.status,
    trialEndsAt: s.trialEndsAt,
    currentPeriodStart: s.currentPeriodStart,
    currentPeriodEnd: s.currentPeriodEnd,
    cancelAtPeriodEnd: Boolean(s.cancelAtPeriodEnd),
    canceledAt: s.canceledAt,
    lastPaymentAt: s.lastPaymentAt,
    createdAt: s.createdAt,
  };
}

function serializePayment(p) {
  return {
    id: String(p._id),
    clinicId: String(p.clinicId?._id || p.clinicId),
    clinic: p.clinicId?.name || '',
    subscriptionId: p.subscriptionId ? String(p.subscriptionId) : null,
    invoiceNumber: p.invoiceNumber,
    description: p.description,
    amountTND: p.amountTND,
    chargedAmount: p.chargedAmount,
    chargedCurrency: p.chargedCurrency,
    provider: p.provider,
    mode: p.mode,
    status: p.status,
    providerRef: p.providerRef,
    card: p.card?.last4 ? p.card : null,
    failureCode: p.failureCode,
    failureMessage: p.failureMessage,
    paidAt: p.paidAt,
    refundedAt: p.refundedAt,
    createdAt: p.createdAt,
  };
}

/** Abonnement accessible par l'utilisateur (Super admin : tous ; sinon : son cabinet). */
async function loadSubscription(req, id) {
  const sub = await Subscription.findById(id);
  if (!sub) throw httpError(404, 'Abonnement introuvable.');
  if (!isSuper(req) && String(sub.clinicId) !== String(req.clinicId)) throw httpError(404, 'Abonnement introuvable.');
  return sub;
}

/* ═════════════ Retours des prestataires (redirection navigateur, sans jeton) ═════════════
   Sûr : l'état du paiement est toujours relu auprès de Stripe / PayPal, jamais déduit de l'URL. */

const backTo = (res, ret, status, extra = {}) => {
  const params = new URLSearchParams({ billing: status, ret: ret === 'app' ? 'app' : 'admin', ...extra });
  res.redirect(`${frontendUrl()}/?${params.toString()}`);
};

router.get('/stripe/return', async (req, res) => {
  const ret = String(req.query.ret || 'admin');
  try {
    const sessionId = String(req.query.session_id || '');
    if (!/^cs_test_[A-Za-z0-9]+$/.test(sessionId)) return backTo(res, ret, 'failed');
    const payment = await Payment.findOne({ provider: 'STRIPE', providerRef: sessionId });
    if (!payment) return backTo(res, ret, 'failed');
    if (payment.status === 'SUCCEEDED') return backTo(res, ret, 'success', { invoice: payment.invoiceNumber });

    const session = await stripeRetrieveSession(sessionId);
    if (session.payment_status === 'paid') {
      const charge = session.payment_intent?.latest_charge;
      payment.status = 'SUCCEEDED';
      payment.paidAt = new Date();
      payment.providerCaptureId = session.payment_intent?.id || session.payment_intent;
      if (charge?.payment_method_details?.card) {
        const c = charge.payment_method_details.card;
        payment.card = { brand: c.brand, last4: c.last4, expMonth: c.exp_month, expYear: c.exp_year };
      }
      await payment.save();
      await activateAfterPayment(payment);
      await audit(null, payment.clinicId, 'PAYMENT_SUCCEEDED', payment._id, { provider: 'STRIPE', amountTND: payment.amountTND });
      return backTo(res, ret, 'success', { invoice: payment.invoiceNumber });
    }
    payment.status = 'FAILED';
    payment.failureMessage = `Paiement Stripe non abouti (${session.payment_status}).`;
    await payment.save();
    return backTo(res, ret, 'failed');
  } catch (e) {
    console.error('[Billing] Retour Stripe :', e.message);
    return backTo(res, ret, 'failed');
  }
});

router.get('/stripe/cancel', async (req, res) => {
  const ret = String(req.query.ret || 'admin');
  const id = String(req.query.payment || '');
  if (mongoose.isValidObjectId(id)) {
    await Payment.updateOne({ _id: id, provider: 'STRIPE', status: 'PENDING' }, { $set: { status: 'CANCELED', failureMessage: 'Paiement annulé par l’utilisateur.' } }).catch(() => {});
  }
  backTo(res, ret, 'cancel');
});

router.get('/paypal/return', async (req, res) => {
  const ret = String(req.query.ret || 'admin');
  try {
    const orderId = String(req.query.token || '');
    if (!/^[A-Z0-9]{10,40}$/.test(orderId)) return backTo(res, ret, 'failed');
    const payment = await Payment.findOne({ provider: 'PAYPAL', providerRef: orderId });
    if (!payment) return backTo(res, ret, 'failed');
    if (payment.status === 'SUCCEEDED') return backTo(res, ret, 'success', { invoice: payment.invoiceNumber });

    const capture = await paypalCaptureOrder(orderId);
    const cap = capture.purchase_units?.[0]?.payments?.captures?.[0];
    if (capture.status === 'COMPLETED' && cap?.status === 'COMPLETED') {
      payment.status = 'SUCCEEDED';
      payment.paidAt = new Date();
      payment.providerCaptureId = cap.id;
      await payment.save();
      await activateAfterPayment(payment);
      await audit(null, payment.clinicId, 'PAYMENT_SUCCEEDED', payment._id, { provider: 'PAYPAL', amountTND: payment.amountTND });
      return backTo(res, ret, 'success', { invoice: payment.invoiceNumber });
    }
    payment.status = 'FAILED';
    payment.failureMessage = `Capture PayPal non aboutie (${capture.status}).`;
    await payment.save();
    return backTo(res, ret, 'failed');
  } catch (e) {
    console.error('[Billing] Retour PayPal :', e.message);
    return backTo(res, ret, 'failed');
  }
});

router.get('/paypal/cancel', async (req, res) => {
  const ret = String(req.query.ret || 'admin');
  const orderId = String(req.query.token || '');
  if (/^[A-Z0-9]{10,40}$/.test(orderId)) {
    await Payment.updateOne({ provider: 'PAYPAL', providerRef: orderId, status: 'PENDING' }, { $set: { status: 'CANCELED', failureMessage: 'Paiement annulé par l’utilisateur.' } }).catch(() => {});
  }
  backTo(res, ret, 'cancel');
});

/* ═════════════════════════ Routes authentifiées ═════════════════════════ */

router.use(protect, authorize('SUPER_ADMIN', 'ADMIN', 'PRATICIEN'));

router.get('/plans', (req, res) => {
  res.json({ plans: Object.values(PLANS), trialDays: TRIAL_DAYS, ...providersStatus() });
});

/** Espace cabinet : mon abonnement + mes paiements */
router.get('/me', async (req, res) => {
  try {
    await syncSubscriptionStatuses();
    const [clinic, sub, payments] = await Promise.all([
      Clinic.findById(req.clinicId).select('name').lean(),
      Subscription.findOne({ clinicId: req.clinicId }).sort({ createdAt: -1 }).lean(),
      Payment.find({ clinicId: req.clinicId }).sort({ createdAt: -1 }).limit(50).lean(),
    ]);
    res.json({
      clinic: clinic ? { id: String(clinic._id), name: clinic.name } : null,
      subscription: sub ? serializeSub(sub) : null,
      payments: payments.map(serializePayment),
    });
  } catch (error) {
    send(res, error);
  }
});

/** Tableau de bord facturation (Super admin) */
router.get('/overview', authorize('SUPER_ADMIN'), async (req, res) => {
  try {
    await syncSubscriptionStatuses();
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [subs, clinicsCount, payments] = await Promise.all([
      Subscription.find({}).lean(),
      Clinic.countDocuments(),
      Payment.find({ createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) } }).lean(),
    ]);
    const byStatus = { TRIALING: 0, ACTIVE: 0, PAST_DUE: 0, CANCELED: 0 };
    const byPlan = { STARTER: 0, PRO: 0, ENTERPRISE: 0 };
    let mrr = 0;
    for (const s of subs) {
      byStatus[s.status] = (byStatus[s.status] || 0) + 1;
      if (s.status === 'ACTIVE') {
        byPlan[s.plan] = (byPlan[s.plan] || 0) + 1;
        mrr += s.billingCycle === 'YEARLY' ? s.priceTND / 12 : s.priceTND;
      }
    }
    const succeeded = payments.filter((p) => p.status === 'SUCCEEDED');
    const settled = payments.filter((p) => ['SUCCEEDED', 'FAILED', 'REFUNDED'].includes(p.status));
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleDateString('fr-FR', { month: 'short' }) };
    });
    const revenueByMonth = months.map(({ key, label }) => ({
      month: key,
      label,
      amountTND: succeeded.filter((p) => p.paidAt && `${p.paidAt.getFullYear()}-${String(p.paidAt.getMonth() + 1).padStart(2, '0')}` === key).reduce((a, p) => a + p.amountTND, 0),
    }));
    const activeClinicIds = new Set(subs.filter((s) => ACTIVE_STATUSES.includes(s.status)).map((s) => String(s.clinicId)));

    res.json({
      mode: 'TEST',
      mrrTND: Math.round(mrr * 100) / 100,
      arrTND: Math.round(mrr * 12 * 100) / 100,
      subscriptions: { total: subs.length, byStatus, byPlan },
      clinics: { total: clinicsCount, withoutSubscription: Math.max(0, clinicsCount - activeClinicIds.size) },
      payments: {
        monthRevenueTND: succeeded.filter((p) => p.paidAt >= monthStart).reduce((a, p) => a + p.amountTND, 0),
        refundedTND: payments.filter((p) => p.status === 'REFUNDED').reduce((a, p) => a + p.amountTND, 0),
        succeeded: succeeded.length,
        failed: payments.filter((p) => p.status === 'FAILED').length,
        pending: payments.filter((p) => p.status === 'PENDING').length,
        successRate: settled.length ? Math.round((succeeded.length + payments.filter((p) => p.status === 'REFUNDED').length) / settled.length * 100) : null,
      },
      revenueByMonth,
    });
  } catch (error) {
    send(res, error);
  }
});

/** Liste des abonnements (Super admin : tous ; sinon : son cabinet) */
router.get('/subscriptions', async (req, res) => {
  try {
    await syncSubscriptionStatuses();
    const filter = isSuper(req) ? {} : { clinicId: req.clinicId };
    if (req.query.status && ['TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED'].includes(String(req.query.status))) filter.status = String(req.query.status);
    const subs = await Subscription.find(filter).sort({ createdAt: -1 }).populate('clinicId', 'name').lean();
    res.json(subs.map(serializeSub));
  } catch (error) {
    send(res, error);
  }
});

/** Souscription : démarre un essai gratuit (ou active directement si le Super admin le demande) */
router.post('/subscriptions', async (req, res) => {
  try {
    const { plan, billingCycle = 'MONTHLY', clinicId, startTrial = true } = req.body || {};
    if (!PLANS[plan]) throw httpError(400, 'Formule inconnue (STARTER, PRO ou ENTERPRISE).');
    if (!CYCLES.includes(billingCycle)) throw httpError(400, 'Cycle de facturation invalide (MONTHLY ou YEARLY).');
    const targetClinic = isSuper(req) && clinicId ? String(clinicId) : String(req.clinicId || '');
    if (!mongoose.isValidObjectId(targetClinic)) throw httpError(400, 'Cabinet invalide.');
    if (!(await Clinic.exists({ _id: targetClinic }))) throw httpError(404, 'Cabinet introuvable.');
    if (await Subscription.exists({ clinicId: targetClinic, status: { $in: ACTIVE_STATUSES } })) {
      throw httpError(409, 'Ce cabinet a déjà un abonnement en cours : changez de formule plutôt que d’en créer un nouveau.');
    }
    const now = new Date();
    // Seul le Super admin peut activer sans paiement (geste commercial) ; sinon essai gratuit
    const activateNow = isSuper(req) && startTrial === false;
    const sub = await Subscription.create({
      clinicId: targetClinic,
      plan,
      billingCycle,
      priceTND: planPrice(plan, billingCycle),
      status: activateNow ? 'ACTIVE' : 'TRIALING',
      trialEndsAt: activateNow ? undefined : new Date(now.getTime() + TRIAL_DAYS * 86400000),
      currentPeriodStart: now,
      currentPeriodEnd: activateNow ? addPeriod(now, billingCycle) : new Date(now.getTime() + TRIAL_DAYS * 86400000),
      createdBy: req.user._id,
    });
    await audit(req, targetClinic, 'SUBSCRIPTION_CREATED', sub._id, { plan, billingCycle, status: sub.status });
    res.status(201).json(serializeSub(sub));
  } catch (error) {
    send(res, error);
  }
});

/** Actions : change_plan, cancel (fin de période), reactivate, cancel_now (Super admin) */
router.patch('/subscriptions/:id', async (req, res) => {
  try {
    const sub = await loadSubscription(req, req.params.id);
    const { action, plan, billingCycle } = req.body || {};
    if (sub.status === 'CANCELED' && action !== 'reactivate') throw httpError(409, 'Abonnement résilié : réactivez-le d’abord.');

    switch (action) {
      case 'change_plan': {
        if (!PLANS[plan]) throw httpError(400, 'Formule inconnue.');
        const cycle = billingCycle || sub.billingCycle;
        if (!CYCLES.includes(cycle)) throw httpError(400, 'Cycle de facturation invalide.');
        sub.plan = plan;
        sub.billingCycle = cycle;
        sub.priceTND = planPrice(plan, cycle);
        break;
      }
      case 'cancel':
        sub.cancelAtPeriodEnd = true;
        break;
      case 'reactivate':
        if (sub.status === 'CANCELED') {
          if (await Subscription.exists({ clinicId: sub.clinicId, status: { $in: ACTIVE_STATUSES }, _id: { $ne: sub._id } })) {
            throw httpError(409, 'Ce cabinet a déjà un autre abonnement en cours.');
          }
          sub.status = 'PAST_DUE'; // à régler pour redevenir actif
          sub.canceledAt = undefined;
        }
        sub.cancelAtPeriodEnd = false;
        break;
      case 'cancel_now':
        if (!isSuper(req)) throw httpError(403, 'Seul le Super admin peut résilier immédiatement.');
        sub.status = 'CANCELED';
        sub.canceledAt = new Date();
        sub.cancelAtPeriodEnd = false;
        break;
      default:
        throw httpError(400, 'Action inconnue (change_plan, cancel, reactivate, cancel_now).');
    }
    await sub.save();
    await audit(req, sub.clinicId, `SUBSCRIPTION_${String(action).toUpperCase()}`, sub._id, { plan: sub.plan, billingCycle: sub.billingCycle, status: sub.status });
    const populated = await Subscription.findById(sub._id).populate('clinicId', 'name').lean();
    res.json(serializeSub(populated));
  } catch (error) {
    send(res, error);
  }
});

/** Historique des paiements */
router.get('/payments', async (req, res) => {
  try {
    const filter = isSuper(req) ? {} : { clinicId: req.clinicId };
    if (req.query.status && ['PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED', 'CANCELED'].includes(String(req.query.status))) filter.status = String(req.query.status);
    if (req.query.provider && ['SIMULATION', 'STRIPE', 'PAYPAL'].includes(String(req.query.provider))) filter.provider = String(req.query.provider);
    const payments = await Payment.find(filter).sort({ createdAt: -1 }).limit(Math.min(Number(req.query.limit) || 200, 500)).populate('clinicId', 'name').lean();
    res.json(payments.map(serializePayment));
  } catch (error) {
    send(res, error);
  }
});

/**
 * Paiement de l'abonnement.
 *  SIMULATION → réponse immédiate (carte de test)
 *  STRIPE / PAYPAL → { redirectUrl } vers la page de paiement test du prestataire
 */
router.post('/payments/checkout', async (req, res) => {
  try {
    const { subscriptionId, provider, card, returnTo } = req.body || {};
    if (!mongoose.isValidObjectId(String(subscriptionId || ''))) throw httpError(400, 'Abonnement invalide.');
    if (!['SIMULATION', 'STRIPE', 'PAYPAL'].includes(provider)) throw httpError(400, 'Prestataire invalide (SIMULATION, STRIPE ou PAYPAL).');
    const providerCfg = provider === 'STRIPE' ? stripeConfig() : provider === 'PAYPAL' ? paypalConfig() : { configured: true };
    if (!providerCfg.configured) throw httpError(400, `${provider === 'STRIPE' ? 'Stripe' : 'PayPal'} indisponible : ${providerCfg.reason}.`);
    const sub = await loadSubscription(req, subscriptionId);
    if (sub.status === 'CANCELED') throw httpError(409, 'Abonnement résilié : réactivez-le avant de payer.');
    const ret = returnTo === 'app' ? 'app' : 'admin';
    const clinic = await Clinic.findById(sub.clinicId).select('name').lean();

    const payment = new Payment({
      clinicId: sub.clinicId,
      subscriptionId: sub._id,
      invoiceNumber: newInvoiceNumber(),
      description: `Abonnement ${PLANS[sub.plan].name} — ${cycleLabel(sub.billingCycle)}`,
      amountTND: sub.priceTND,
      provider,
      chargedAmount: provider === 'SIMULATION' ? sub.priceTND : tndToEur(sub.priceTND),
      chargedCurrency: provider === 'SIMULATION' ? 'TND' : 'EUR',
      createdBy: req.user._id,
    });

    if (provider === 'SIMULATION') {
      if (!card || typeof card !== 'object') throw httpError(400, 'Coordonnées de la carte de test manquantes.');
      const result = processSimulatedCard(card);
      payment.providerRef = result.providerRef;
      payment.card = result.card || undefined;
      payment.status = result.status;
      if (result.status === 'SUCCEEDED') {
        payment.paidAt = new Date();
      } else {
        payment.failureCode = result.failureCode;
        payment.failureMessage = result.failureMessage;
      }
      await payment.save();
      let subscription = sub;
      if (result.status === 'SUCCEEDED') subscription = await activateAfterPayment(payment);
      await audit(req, sub.clinicId, result.status === 'SUCCEEDED' ? 'PAYMENT_SUCCEEDED' : 'PAYMENT_FAILED', payment._id, {
        provider, amountTND: payment.amountTND, card: payment.card?.last4 ? `${payment.card.brand} •••• ${payment.card.last4}` : undefined, failureCode: payment.failureCode,
      });
      return res.status(result.status === 'SUCCEEDED' ? 201 : 402).json({
        payment: serializePayment(payment),
        subscription: serializeSub(subscription),
        message: result.status === 'SUCCEEDED' ? 'Paiement accepté (mode test).' : result.failureMessage,
      });
    }

    await payment.save(); // PENDING : finalisé au retour du prestataire
    const base = backendBase(req);
    try {
      if (provider === 'STRIPE') {
        const session = await stripeCreateCheckout({
          payment,
          clinicName: clinic?.name || 'Cabinet',
          successUrl: `${base}/api/billing/stripe/return?session_id={CHECKOUT_SESSION_ID}&ret=${ret}`,
          cancelUrl: `${base}/api/billing/stripe/cancel?payment=${payment._id}&ret=${ret}`,
        });
        payment.providerRef = session.id;
        await payment.save();
        return res.json({ payment: serializePayment(payment), redirectUrl: session.url });
      }
      const order = await paypalCreateOrder({
        payment,
        returnUrl: `${base}/api/billing/paypal/return?ret=${ret}`,
        cancelUrl: `${base}/api/billing/paypal/cancel?ret=${ret}`,
      });
      payment.providerRef = order.id;
      await payment.save();
      return res.json({ payment: serializePayment(payment), redirectUrl: order.approveUrl });
    } catch (providerError) {
      payment.status = 'FAILED';
      payment.failureMessage = providerError.message;
      await payment.save();
      throw providerError;
    }
  } catch (error) {
    send(res, error);
  }
});

/** Remboursement (Super admin) */
router.post('/payments/:id/refund', authorize('SUPER_ADMIN'), async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) throw httpError(404, 'Paiement introuvable.');
    if (payment.status !== 'SUCCEEDED') throw httpError(409, 'Seul un paiement réussi peut être remboursé.');
    if (payment.provider === 'STRIPE') {
      if (!payment.providerCaptureId) throw httpError(409, 'Référence Stripe manquante : remboursement impossible.');
      await stripeRefund(payment.providerCaptureId);
    } else if (payment.provider === 'PAYPAL') {
      if (!payment.providerCaptureId) throw httpError(409, 'Référence PayPal manquante : remboursement impossible.');
      await paypalRefundCapture(payment.providerCaptureId);
    }
    payment.status = 'REFUNDED';
    payment.refundedAt = new Date();
    await payment.save();
    await audit(req, payment.clinicId, 'PAYMENT_REFUNDED', payment._id, { provider: payment.provider, amountTND: payment.amountTND });
    const populated = await Payment.findById(payment._id).populate('clinicId', 'name').lean();
    res.json(serializePayment(populated));
  } catch (error) {
    send(res, error);
  }
});

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Facture HTML imprimable */
router.get('/payments/:id/invoice', async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('clinicId', 'name address email phone').lean();
    if (!payment || (!isSuper(req) && String(payment.clinicId?._id) !== String(req.clinicId))) throw httpError(404, 'Paiement introuvable.');
    if (!['SUCCEEDED', 'REFUNDED'].includes(payment.status)) throw httpError(409, 'Aucune facture : le paiement n’a pas abouti.');
    const c = payment.clinicId || {};
    const date = new Date(payment.paidAt || payment.createdAt).toLocaleDateString('fr-FR');
    const ht = payment.amountTND / 1.19;
    const money = (n) => `${n.toFixed(3)} TND`;
    const providerLabel = { SIMULATION: 'Carte de test (simulation)', STRIPE: 'Stripe (mode test)', PAYPAL: 'PayPal (sandbox)' }[payment.provider];
    res.type('html').send(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Facture ${esc(payment.invoiceNumber)}</title>
<style>body{font-family:Arial,sans-serif;color:#14213D;max-width:720px;margin:40px auto;padding:0 20px}h1{margin:0;font-size:22px}
.muted{color:#64748b;font-size:12px}table{width:100%;border-collapse:collapse;margin-top:24px;font-size:13px}td,th{padding:10px;border-bottom:1px solid #e5eaf2;text-align:left}
.r{text-align:right}.tag{display:inline-block;padding:3px 8px;border-radius:6px;background:#fef3c7;color:#92400e;font-size:11px;font-weight:bold}
.refund{background:#fee2e2;color:#991b1b}@media print{.noprint{display:none}}</style></head><body>
<div style="display:flex;justify-content:space-between;align-items:flex-start"><div><h1>MediLaw AI</h1><div class="muted">Plateforme SaaS de gestion des e-mails et rendez-vous</div></div>
<div style="text-align:right"><b>FACTURE ${esc(payment.invoiceNumber)}</b><div class="muted">Date : ${esc(date)}</div><span class="tag">MODE TEST — aucun débit réel</span>${payment.status === 'REFUNDED' ? ' <span class="tag refund">REMBOURSÉE</span>' : ''}</div></div>
<div style="margin-top:28px"><div class="muted">Facturé à</div><b>${esc(c.name)}</b><div class="muted">${esc([c.address?.street, c.address?.city, c.address?.country].filter(Boolean).join(', '))}</div><div class="muted">${esc(c.email || '')} ${esc(c.phone || '')}</div></div>
<table><thead><tr><th>Désignation</th><th class="r">Montant</th></tr></thead><tbody>
<tr><td>${esc(payment.description)}</td><td class="r">${money(ht)}</td></tr>
<tr><td class="r">TVA 19 %</td><td class="r">${money(payment.amountTND - ht)}</td></tr>
<tr><td class="r"><b>Total TTC</b></td><td class="r"><b>${money(payment.amountTND)}</b></td></tr></tbody></table>
<p class="muted" style="margin-top:20px">Moyen de paiement : ${esc(providerLabel)}${payment.card?.last4 ? ` — ${esc(payment.card.brand)} •••• ${esc(payment.card.last4)}` : ''}${payment.chargedCurrency !== 'TND' ? ` — montant transmis au prestataire : ${esc(payment.chargedAmount?.toFixed(2))} ${esc(payment.chargedCurrency)}` : ''}<br>Référence : ${esc(payment.providerRef)}</p>
<button class="noprint" onclick="window.print()" style="margin-top:16px;padding:8px 14px">Imprimer / PDF</button></body></html>`);
  } catch (error) {
    send(res, error);
  }
});

export default router;
