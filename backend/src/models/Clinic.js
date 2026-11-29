import mongoose from 'mongoose';

const ClinicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['MEDICAL', 'JURIDIQUE'],
    required: true,
    default: 'MEDICAL',
  },
  specialty: {
    type: String,
    default: 'Généraliste',
  },
  address: {
    street: String,
    city: { type: String, default: 'Tunis' },
    country: { type: String, default: 'Tunisie' },
  },
  phone: String,
  email: String,
  openingHours: {
    monday: { open: { type: String, default: '08:30' }, close: { type: String, default: '17:30' }, closed: { type: Boolean, default: false } },
    tuesday: { open: { type: String, default: '08:30' }, close: { type: String, default: '17:30' }, closed: { type: Boolean, default: false } },
    wednesday: { open: { type: String, default: '08:30' }, close: { type: String, default: '17:30' }, closed: { type: Boolean, default: false } },
    thursday: { open: { type: String, default: '08:30' }, close: { type: String, default: '17:30' }, closed: { type: Boolean, default: false } },
    friday: { open: { type: String, default: '08:30' }, close: { type: String, default: '17:30' }, closed: { type: Boolean, default: false } },
    saturday: { open: { type: String, default: '08:30' }, close: { type: String, default: '13:00' }, closed: { type: Boolean, default: false } },
    sunday: { closed: { type: Boolean, default: true } },
  },
  pricing: [{
    serviceName: String,
    priceTND: Number,
    description: String,
  }],
  // Date d'ajout des documents certifiés de départ (base RAG) : ajoutés une seule fois
  knowledgeDefaultsAt: Date,
  aiSettings: {
    autonomyLevel: {
      type: String,
      enum: ['HUMAN_IN_THE_LOOP', 'SEMI_AUTONOMOUS', 'FULL_AUTONOMOUS'],
      default: 'HUMAN_IN_THE_LOOP', // Sécurité par défaut imposée par le CDC
    },
    confidenceThreshold: {
      type: Number,
      default: 0.85,
    },
    emergencyEscalationPhone: String,
    emergencyEscalationEmail: String,
  },
  integrationsConfig: {
    googleWorkspace: {
      clientId: { type: String, default: '' },
      encryptedClientSecret: { type: String, default: '' },
      redirectUri: { type: String, default: '' },
      gmailEnabled: { type: Boolean, default: true },
      calendarEnabled: { type: Boolean, default: true },
      isConfigured: { type: Boolean, default: false }
    },
    whatsapp: {
      phoneNumber: { type: String, default: '' },
      encryptedAccessToken: { type: String, default: '' },
      businessAccountId: { type: String, default: '' },
      phoneNumberId: { type: String, default: '' },
      enabled: { type: Boolean, default: true },
      isConfigured: { type: Boolean, default: false }
    }
  },
}, { timestamps: true });

export default mongoose.model('Clinic', ClinicSchema);
