/**
 * Captures d'écran du rapport (images/*.png), prises sur l'application lancée en local.
 *
 * Prérequis : `npm start` à la racine du dépôt (frontend :5173, backend :5000, IA :8000).
 * Usage     : node rapport/rapport_pfe/outils/captures.mjs [nom1 nom2 ...]
 *             (sans argument : toutes les captures)
 */
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const IMAGES = path.resolve(HERE, '..', 'images');
const { chromium } = await import(pathToFileURL(path.join(ROOT, 'quality', 'node_modules', 'playwright', 'index.mjs')).href);

const FRONT = process.env.FRONT_URL || 'http://localhost:5173';
const API = process.env.API_URL || 'http://localhost:5000';
const PWD = 'Password123!';
const ACCOUNTS = { admin: 'admin@medilaw.ai', praticien: 'dr.bensalem@cabinet-ai.tn' };

const only = new Set(process.argv.slice(2));
const wanted = (name) => only.size === 0 || only.has(name);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, url, token, body) {
  const res = await fetch(API + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => null) };
}
const apiLogin = async (email) => (await api('POST', '/api/auth/login', null, { email, password: PWD })).data.token;

/** Données de démonstration nécessaires à certains écrans (abonnement, paiements, lien de gestion) */
async function prepareData() {
  const dr = await apiLogin(ACCOUNTS.praticien);
  const me = (await api('GET', '/api/billing/me', dr)).data;
  let sub = me?.subscription;
  if (!sub || sub.status === 'CANCELED') sub = (await api('POST', '/api/billing/subscriptions', dr, { plan: 'PRO', billingCycle: 'MONTHLY' })).data;
  if (!me?.payments?.length) {
    const pay = (number) => api('POST', '/api/billing/payments/checkout', dr, {
      subscriptionId: sub.id, provider: 'SIMULATION', card: { number, expMonth: 12, expYear: 2034, cvc: '123' },
    });
    await pay('4000000000000002'); // refusée
    await pay('4242424242424242'); // acceptée
  }

  // Rendez-vous réservé sans compte, pour l'écran de gestion par lien sécurisé
  const raw = (await api('GET', '/api/public/doctors')).data;
  const doctors = Array.isArray(raw) ? raw : raw?.doctors || [];
  const doctor = doctors.find((d) => /Nadia/.test(d.name)) || doctors[0];
  let token = null;
  for (let i = 1; i <= 14 && doctor && !token; i++) {
    const d = new Date(Date.now() + i * 86400000);
    const date = d.toISOString().slice(0, 10);
    const av = (await api('GET', `/api/public/doctors/${doctor.id || doctor._id}/availability?date=${date}`)).data;
    const slot = av?.slots?.find((s) => s.available);
    if (!slot) continue;
    const r = await api('POST', '/api/public/bookings', null, {
      doctorId: doctor.id || doctor._id, date, startTime: slot.start,
      patientName: 'Sana Ben Amor', patientEmail: 'sana.benamor@exemple.tn', patientPhone: '+216 22 456 789',
      reason: 'Consultation de contrôle',
    });
    token = r.data?.managementToken || r.data?.token || r.data?.booking?.managementToken || null;
  }
  return { token };
}

async function login(page, email) {
  await page.goto(FRONT);
  await page.evaluate(() => localStorage.clear());
  await page.goto(FRONT);
  await page.getByRole('button', { name: /Connexion Professionnel/i }).first().click();
  await page.locator('input[type=email]').fill(email);
  await page.locator('input[type=password]').fill(PWD);
  await page.locator('input[type=password]').press('Enter');
  await page.waitForLoadState('networkidle');
  await pause(1200);
}

async function nav(page, label) {
  await page.getByRole('button', { name: new RegExp(`^\\s*${label}`) }).first().click({ timeout: 10000 });
  await page.waitForLoadState('networkidle');
  await pause(1200);
}

async function shot(page, name, opts = {}) {
  if (!wanted(name)) return;
  await page.mouse.move(0, 0);
  await pause(400);
  await page.screenshot({ path: path.join(IMAGES, `${name}.png`), ...opts });
  console.log(`✔ ${name}.png`);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: 'fr-FR' });
const page = await context.newPage();
page.on('dialog', (d) => d.accept());
const step = async (label, fn) => {
  try { await fn(); } catch (e) { console.log(`✖ ${label} : ${e.message.split('\n')[0]}`); }
};

const { token } = await prepareData();

// ── Public ──────────────────────────────────────────────────────────
await step('accueil', async () => {
  await page.goto(FRONT);
  await page.evaluate(() => localStorage.clear());
  await page.goto(FRONT);
  await page.waitForLoadState('networkidle');
  await shot(page, 'r1_accueil');
});
await step('connexion', async () => {
  await page.getByRole('button', { name: /Connexion Professionnel/i }).first().click();
  await pause(600);
  await page.locator('input[type=email]').fill(ACCOUNTS.praticien);
  await shot(page, 'r1_connexion');
  await page.keyboard.press('Escape');
});
await step('configuration', async () => {
  await page.goto(FRONT);
  await page.getByRole('button', { name: /Créer mon cabinet/i }).first().click();
  await pause(800);
  await shot(page, 'r1_configuration');
});
await step('réservation', async () => {
  await page.goto(FRONT);
  await page.getByRole('button', { name: /Prendre rendez-vous/i }).first().click();
  await page.getByText(/Trouver un médecin/i).first().click();
  await pause(800);
  const card = page.locator('div.rounded-3xl').filter({ hasText: 'Dr. Nadia Trabelsi' })
    .filter({ has: page.getByRole('button', { name: /Prendre RDV/ }) }).last();
  await card.getByRole('button', { name: /Prendre RDV/ }).click();
  await page.getByRole('button', { name: /créneaux/ }).first().click();
  await pause(1200);
  await shot(page, 'r2_reservation');
});
await step('gestion par lien', async () => {
  if (!token) throw new Error('aucun jeton de gestion obtenu');
  // Parcours réel : lien reçu dans l'e-mail de confirmation
  await page.goto(FRONT);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${FRONT}/?token=${encodeURIComponent(token)}`);
  await page.waitForLoadState('networkidle');
  await pause(2500);
  await shot(page, 'r2_gestion_lien');
});

// ── Praticien ───────────────────────────────────────────────────────
await step('praticien', async () => {
  await login(page, ACCOUNTS.praticien);
  await shot(page, 'r1_validation');
  await nav(page, 'E-mails'); await shot(page, 'r1_boite_reception');
  await nav(page, 'Rendez-vous'); await shot(page, 'r2_agenda');
  await nav(page, 'Disponibilités'); await shot(page, 'r2_disponibilites');
  await nav(page, 'Patients'); await shot(page, 'r2_patients');
  await nav(page, 'Documents'); await shot(page, 'r3_documents');
  await nav(page, 'Assistant IA');
  await page.getByRole('button', { name: /patient demande un rendez-vous jeudi/i }).first().click();
  await pause(2500);
  await page.getByRole('button', { name: /tarifs de consultation/i }).first().click();
  await pause(2500);
  await shot(page, 'r3_assistant');
  await nav(page, 'Paramètres');
  await shot(page, 'r3_parametres');
  await page.getByRole('button', { name: /^Intégrations/ }).first().click(); await pause(800);
  await shot(page, 'r2_integrations');
  await page.getByRole('button', { name: /^Abonnement$/ }).first().click(); await pause(1500);
  await page.getByRole('button', { name: /Payer/ }).first().click(); await pause(1000);
  await shot(page, 'r3_abonnement');
  await page.keyboard.press('Escape');
});

// ── Super administrateur ────────────────────────────────────────────
await step('super-admin', async () => {
  await login(page, ACCOUNTS.admin);
  await pause(1500);
  await shot(page, 'r1_superadmin');
  await nav(page, 'Cabinets'); await shot(page, 'r1_cabinets');
  await nav(page, 'Abonnements'); await shot(page, 'r3_abonnements_admin');
  await nav(page, 'Paiements'); await shot(page, 'r3_paiements');
  await nav(page, 'Sécurité'); await shot(page, 'r3_audit');
  await nav(page, 'Paramètres'); await shot(page, 'r3_boite_centrale');
});

// ── Espace patient ──────────────────────────────────────────────────
await step('espace patient', async () => {
  await page.goto(FRONT);
  await page.evaluate(() => localStorage.clear());
  await page.goto(FRONT);
  await page.getByRole('button', { name: /Prendre rendez-vous/i }).first().click();
  await pause(1200);
  await shot(page, 'r2_espace_patient');
  await page.getByText(/Trouver un médecin/i).first().click();
  await pause(1200);
  await shot(page, 'r2_recherche');
});

await browser.close();
