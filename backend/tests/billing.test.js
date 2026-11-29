/**
 * Facturation (mode test) : cartes de test, garde-fous Stripe/PayPal, cycle de vie des abonnements.
 * La partie MongoDB est ignorée automatiquement si la base n'est pas joignable.
 */
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Clinic from '../src/models/Clinic.js';
import Subscription from '../src/models/Subscription.js';
import Payment from '../src/models/Payment.js';
import {
  processSimulatedCard, luhnValid, planPrice, addPeriod, tndToEur, stripeConfig, paypalConfig, newInvoiceNumber,
} from '../src/services/billingService.js';
import { activateAfterPayment, syncSubscriptionStatuses } from '../src/routes/billing.js';

const NOW = new Date('2026-11-29T10:00:00Z');
const card = (number, extra = {}) => ({ number, expMonth: 12, expYear: 2034, cvc: '123', ...extra });

describe('Cartes de test (prestataire SIMULATION)', () => {
  test('Visa 4242 et Mastercard 5555 sont acceptées, seuls les 4 derniers chiffres sont conservés', () => {
    const r = processSimulatedCard(card('4242 4242 4242 4242'), NOW);
    assert.equal(r.status, 'SUCCEEDED');
    assert.deepEqual(r.card, { brand: 'Visa', last4: '4242', expMonth: 12, expYear: 2034 });
    assert.ok(!JSON.stringify(r).includes('4242424242424242'));
    assert.equal(processSimulatedCard(card('5555555555554444'), NOW).status, 'SUCCEEDED');
  });

  test('les cartes de refus renvoient le bon code', () => {
    for (const [num, code] of [['4000000000000002', 'card_declined'], ['4000000000009995', 'insufficient_funds'], ['4000000000000069', 'expired_card'], ['4000000000000127', 'incorrect_cvc']]) {
      const r = processSimulatedCard(card(num), NOW);
      assert.equal(r.status, 'FAILED');
      assert.equal(r.failureCode, code);
      assert.ok(r.failureMessage);
    }
  });

  test('validation : Luhn, date expirée, CVC, carte réelle refusée en mode test', () => {
    assert.equal(luhnValid('4242424242424242'), true);
    assert.equal(luhnValid('4242424242424241'), false);
    assert.equal(processSimulatedCard(card('4242424242424241'), NOW).failureCode, 'invalid_number');
    assert.equal(processSimulatedCard(card('4242424242424242', { expMonth: 10, expYear: 2026 }), NOW).failureCode, 'invalid_expiry');
    assert.equal(processSimulatedCard(card('4242424242424242', { cvc: '1' }), NOW).failureCode, 'invalid_cvc');
    assert.equal(processSimulatedCard(card('4111111111111111'), NOW).failureCode, 'not_test_card');
  });
});

describe('Tarifs et garde-fous des prestataires', () => {
  test('prix, périodes, conversion et numéro de facture', () => {
    assert.equal(planPrice('PRO', 'MONTHLY'), 189);
    assert.equal(planPrice('PRO', 'YEARLY'), 1890);
    assert.throws(() => planPrice('GOLD'), /Formule inconnue/);
    assert.equal(addPeriod('2026-01-31T00:00:00Z', 'YEARLY').getFullYear(), 2027);
    assert.equal(tndToEur(340), 100);
    assert.match(newInvoiceNumber(NOW), /^FAC-202611-[0-9A-F]{6}$/);
  });

  test('Stripe : seules les clés sk_test_ sont acceptées ; PayPal exige les identifiants sandbox', () => {
    const saved = { s: process.env.STRIPE_SECRET_KEY, id: process.env.PAYPAL_CLIENT_ID, sec: process.env.PAYPAL_CLIENT_SECRET };
    process.env.STRIPE_SECRET_KEY = 'sk_live_abc';
    assert.equal(stripeConfig().configured, false);
    process.env.STRIPE_SECRET_KEY = 'sk_test_abc';
    assert.equal(stripeConfig().configured, true);
    delete process.env.PAYPAL_CLIENT_ID;
    assert.equal(paypalConfig().configured, false);
    for (const [k, v] of [['STRIPE_SECRET_KEY', saved.s], ['PAYPAL_CLIENT_ID', saved.id], ['PAYPAL_CLIENT_SECRET', saved.sec]]) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  });
});

const URI = process.env.MONGO_BILLING_TEST_URI || 'mongodb://127.0.0.1:27017/ai_cabinet_billing_test';
let connected = false;
let clinic;

before(async () => {
  try {
    await mongoose.connect(URI, { serverSelectionTimeoutMS: 1500 });
    connected = true;
  } catch {
    return;
  }
  await mongoose.connection.db.dropDatabase();
  await Subscription.syncIndexes();
  clinic = await Clinic.create({ name: 'Cabinet Facturation', type: 'MEDICAL' });
});

after(async () => {
  if (!connected) return;
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});

describe('Cycle de vie des abonnements (MongoDB)', () => {
  test('un paiement réussi active l’essai, puis prolonge la période en cours', async (t) => {
    if (!connected) return t.skip('MongoDB indisponible');
    const sub = await Subscription.create({ clinicId: clinic._id, plan: 'PRO', billingCycle: 'MONTHLY', priceTND: 189, status: 'TRIALING', trialEndsAt: new Date(NOW.getTime() + 14 * 86400000) });
    const pay = await Payment.create({ clinicId: clinic._id, subscriptionId: sub._id, amountTND: 189, provider: 'SIMULATION', status: 'SUCCEEDED' });

    const first = await activateAfterPayment(pay, NOW);
    assert.equal(first.status, 'ACTIVE');
    assert.equal(first.currentPeriodEnd.toISOString(), addPeriod(NOW, 'MONTHLY').toISOString());
    assert.equal(first.trialEndsAt, undefined);

    const second = await activateAfterPayment(pay, NOW);
    assert.equal(second.currentPeriodEnd.toISOString(), addPeriod(addPeriod(NOW, 'MONTHLY'), 'MONTHLY').toISOString(), 'période prolongée, pas réinitialisée');
  });

  test('un seul abonnement en cours par cabinet (index unique partiel)', async (t) => {
    if (!connected) return t.skip('MongoDB indisponible');
    await assert.rejects(Subscription.create({ clinicId: clinic._id, plan: 'STARTER', priceTND: 89, status: 'TRIALING' }), /duplicate key/);
  });

  test('statuts échus : essai expiré → PAST_DUE, résiliation en fin de période → CANCELED', async (t) => {
    if (!connected) return t.skip('MongoDB indisponible');
    const other = await Clinic.create({ name: 'Cabinet 2', type: 'MEDICAL' });
    const third = await Clinic.create({ name: 'Cabinet 3', type: 'MEDICAL' });
    const trial = await Subscription.create({ clinicId: other._id, plan: 'STARTER', priceTND: 89, status: 'TRIALING', trialEndsAt: new Date(NOW.getTime() - 1000) });
    const ending = await Subscription.create({ clinicId: third._id, plan: 'PRO', priceTND: 189, status: 'ACTIVE', cancelAtPeriodEnd: true, currentPeriodEnd: new Date(NOW.getTime() - 1000) });
    await syncSubscriptionStatuses(NOW);
    assert.equal((await Subscription.findById(trial._id)).status, 'PAST_DUE');
    assert.equal((await Subscription.findById(ending._id)).status, 'CANCELED');
  });
});
