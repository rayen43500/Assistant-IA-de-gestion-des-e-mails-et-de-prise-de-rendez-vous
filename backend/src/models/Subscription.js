import mongoose from 'mongoose';

/**
 * Abonnement d'un cabinet à une formule de la plateforme.
 * Cycle de vie : TRIALING → ACTIVE ⇄ PAST_DUE → CANCELED
 */
const SubscriptionSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
  plan: { type: String, enum: ['STARTER', 'PRO', 'ENTERPRISE'], required: true },
  billingCycle: { type: String, enum: ['MONTHLY', 'YEARLY'], default: 'MONTHLY' },
  priceTND: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED'], default: 'TRIALING', index: true },
  trialEndsAt: Date,
  currentPeriodStart: Date,
  currentPeriodEnd: Date,
  cancelAtPeriodEnd: { type: Boolean, default: false },
  canceledAt: Date,
  lastPaymentAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Un seul abonnement non résilié par cabinet
SubscriptionSchema.index(
  { clinicId: 1 },
  { name: 'one_open_subscription_per_clinic', unique: true, partialFilterExpression: { status: { $in: ['TRIALING', 'ACTIVE', 'PAST_DUE'] } } },
);

export default mongoose.model('Subscription', SubscriptionSchema);
