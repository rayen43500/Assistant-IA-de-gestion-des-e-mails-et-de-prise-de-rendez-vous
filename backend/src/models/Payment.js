import mongoose from 'mongoose';

/**
 * Paiement d'un abonnement. Toujours en mode TEST (simulation, Stripe test, PayPal sandbox) :
 * aucune carte réelle n'est jamais débitée et aucun numéro de carte complet n'est stocké.
 */
const PaymentSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
  subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', index: true },
  invoiceNumber: { type: String, unique: true, sparse: true },
  description: String,
  amountTND: { type: Number, required: true, min: 0 },
  // Montant réellement envoyé au prestataire (Stripe / PayPal ne gèrent pas le TND)
  chargedAmount: Number,
  chargedCurrency: { type: String, default: 'TND' },
  provider: { type: String, enum: ['SIMULATION', 'STRIPE', 'PAYPAL'], required: true, index: true },
  mode: { type: String, enum: ['TEST'], default: 'TEST' },
  status: { type: String, enum: ['PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED', 'CANCELED'], default: 'PENDING', index: true },
  providerRef: String,       // id de session Stripe / commande PayPal / transaction simulée
  providerCaptureId: String, // PayPal : id de capture (pour le remboursement)
  card: { brand: String, last4: String, expMonth: Number, expYear: Number },
  failureCode: String,
  failureMessage: String,
  paidAt: Date,
  refundedAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export default mongoose.model('Payment', PaymentSchema);
