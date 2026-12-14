/**
 * Captures d'écran de l'éditeur n8n pour le rapport (images/r2_n8n_*.png).
 *
 * Prérequis :
 *   - n8n lancé, workflows importés et publiés (node n8n/import-workflows.js) ;
 *   - backend (:5000) et service d'analyse (:8000) lancés, pour que les exécutions aboutissent ;
 *   - compte propriétaire n8n : N8N_EMAIL et N8N_PASSWORD.
 *
 * Usage :
 *   N8N_EMAIL=... N8N_PASSWORD=... node rapport/rapport_pfe/outils/captures_n8n.mjs [--scenarios] [nom1 nom2 ...]
 *   --scenarios : envoie d'abord deux e-mails de démonstration au webhook d'ingestion
 *                 (demande de rendez-vous, puis urgence) pour peupler l'historique des exécutions.
 *                 Le backend ne répond pas par Gmail (autoSend absent) : la réponse reste un brouillon.
 *   N8N_URL (défaut http://localhost:5678).
 *
 * Attention : le workflow 0 est exécuté (4 scénarios simulés) et les e-mails de démonstration
 * créent des rendez-vous : utiliser une base de démonstration, pas la base de production.
 */
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const IMAGES = path.resolve(HERE, '..', 'images');
const { chromium } = await import(pathToFileURL(path.join(ROOT, 'quality', 'node_modules', 'playwright', 'index.mjs')).href);

const N8N = (process.env.N8N_URL || 'http://localhost:5678').replace(/\/$/, '');
const EMAIL = process.env.N8N_EMAIL;
const PASSWORD = process.env.N8N_PASSWORD;
if (!EMAIL || !PASSWORD) {
  console.error('N8N_EMAIL et N8N_PASSWORD (compte propriétaire n8n) sont requis.');
  process.exit(1);
}

const args = process.argv.slice(2);
const scenarios = args.includes('--scenarios');
const only = new Set(args.filter((a) => !a.startsWith('--')));
const wanted = (name) => only.size === 0 || only.has(name);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Identifiants fixés dans n8n/build-workflows.js
const WF = {
  test: 'MasterRunAll0001',
  ingestion: '4d9McL2J7pagy5Df',
  rappel: 'w55mWLlk6GBvxuVQ',
  agenda: 'gHsvnnDjW4SBALov',
  urgence: 'p61YDYKHJlnFgNRN',
  journal: 'EmailEvents00001',
};

async function ingest(mail) {
  const res = await fetch(`${N8N}/webhook/ingest-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(mail),
  });
  const data = await res.json().catch(() => null);
  console.log(`→ webhook ingest-email (${mail.senderName}) : ${res.status} ${data?.decision || ''}`);
}

if (scenarios) {
  await ingest({
    senderEmail: 'sami.gharbi@exemple.tn', senderName: 'Sami Gharbi', subject: 'Demande de rendez-vous',
    body: 'Bonjour, je souhaite un rendez-vous avec le Dr Nadia Trabelsi mercredi prochain à 15h pour une consultation de contrôle. Merci.',
  });
  await ingest({
    senderEmail: 'leila.mansour@exemple.tn', senderName: 'Leila Mansour', subject: 'Urgent',
    body: 'Bonjour, mon père a une douleur thoracique intense et du mal à respirer depuis vingt minutes.',
  });
  await pause(4000); // laisser les workflows déclenchés par le backend se terminer
}

// n8n marque ses éléments avec data-test-id (et non data-testid, attendu par getByTestId)
const byTestId = (page, id) => page.locator(`[data-test-id="${id}"]`);

async function shot(page, name, clip) {
  if (!wanted(name)) return;
  await page.mouse.move(720, 897); // barre « Logs » : aucune infobulle
  await pause(500);
  await page.screenshot({ path: path.join(IMAGES, `${name}.png`), ...(clip ? { clip } : {}) });
  console.log(`✔ ${name}.png`);
}

/** Ferme l'encart « Production Checklist » de n8n (lien puis confirmation), qui masquerait le canevas */
async function dismissPopups(page) {
  const label = /Ignore for all workflows|Ignorer pour tous/i;
  const link = page.getByText(label).first();
  if (!(await link.isVisible().catch(() => false))) return;
  await link.click().catch(() => {});
  await pause(500);
  await page.getByRole('button', { name: label }).last().click({ timeout: 3000 }).catch(() => {});
  await pause(500);
}

async function fit(page) {
  await byTestId(page, 'zoom-to-fit').click({ timeout: 3000 }).catch(() => {});
  await pause(700);
}

async function openWorkflow(page, id) {
  await page.goto(`${N8N}/workflow/${id}`);
  await page.waitForLoadState('networkidle');
  await pause(2500);
  await dismissPopups(page);
  await fit(page);
}

/** Exécutions réussies du workflow d'ingestion, de la plus récente à la plus ancienne */
async function ingestionExecutions(page) {
  const r = await page.evaluate(async () => {
    const res = await fetch('/rest/executions?limit=50', { headers: { 'browser-id': localStorage.getItem('n8n-browserId') || '' } });
    return res.json();
  });
  const list = r?.data?.results || r?.data || [];
  return list.filter((e) => e.workflowId === WF.ingestion && e.status === 'success').map((e) => e.id);
}

async function openExecution(page, id) {
  await page.goto(`${N8N}/workflow/${WF.ingestion}/executions/${id}`);
  await page.waitForLoadState('networkidle').catch(() => {}); // l'actualisation automatique peut maintenir le réseau actif
  await pause(3000);
  await dismissPopups(page);
  await pause(500);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: 'fr-FR' });
const page = await context.newPage();
page.setDefaultTimeout(15000);
page.on('dialog', (d) => d.accept());
const step = async (label, fn) => {
  try { await fn(); } catch (e) { console.log(`✖ ${label} : ${e.message.split('\n')[0]}`); }
};

// Connexion
await page.goto(`${N8N}/signin`);
await page.waitForLoadState('networkidle');
await page.locator('input[name=emailOrLdapLoginId]').fill(EMAIL);
await page.locator('input[type=password]').fill(PASSWORD);
await page.locator('input[type=password]').press('Enter');
await page.waitForURL(/\/home\//, { timeout: 20000 });

// Workflow 0 exécuté manuellement : tous les nœuds passent au vert
await step('test de bout en bout', async () => {
  if (!wanted('r2_n8n_test')) return;
  await openWorkflow(page, WF.test);
  await byTestId(page, 'execute-workflow-button').click();
  await pause(10000); // santé du backend + 4 scénarios simulés
  await fit(page);
  await shot(page, 'r2_n8n_test');
});

// Canevas de chaque workflow
for (const [key, name] of [['ingestion', 'r2_n8n_ingestion'], ['rappel', 'r2_n8n_rappel'], ['agenda', 'r2_n8n_agenda'],
  ['urgence', 'r2_n8n_urgence'], ['journal', 'r2_n8n_journal']]) {
  await step(name, async () => {
    if (!wanted(name)) return;
    await openWorkflow(page, WF[key]);
    if (key === 'journal') { // nœuds superposés dans la définition : rangement automatique, non enregistré
      await byTestId(page, 'tidy-up-button').click({ timeout: 3000 }).catch(() => {});
      await pause(800);
      await fit(page);
    }
    await shot(page, name);
  });
}

// Exécutions réelles du workflow d'ingestion (envoyées avec --scenarios : RDV puis urgence)
await step('exécutions ingestion', async () => {
  if (!['r2_n8n_execution', 'r2_n8n_noeud_api', 'r2_n8n_resultat'].some(wanted)) return;
  const ids = await ingestionExecutions(page);
  if (ids.length === 0) throw new Error("aucune exécution du workflow d'ingestion (lancer avec --scenarios)");
  // La plus récente : e-mail d'urgence, la branche « true » déclenche l'escalade
  if (wanted('r2_n8n_execution')) {
    await openExecution(page, ids[0]);
    await shot(page, 'r2_n8n_execution');
  }
  // La précédente : demande de rendez-vous ; panneau du nœud qui appelle l'API (entrée, paramètres, sortie),
  // puis du nœud « Résultat » (décision, praticien, brouillon de réponse)
  for (const [name, node] of [['r2_n8n_noeud_api', 'Backend'], ['r2_n8n_resultat', 'Résultat']]) {
    if (!wanted(name) || !ids[1]) continue;
    await openExecution(page, ids[1]);
    await page.locator('[data-test-id="canvas-node"]').filter({ hasText: node }).first().dblclick();
    await pause(2500);
    await shot(page, name);
    await page.keyboard.press('Escape');
  }
});

// Liste des workflows et historique des exécutions, sous les compteurs « Overview » (mis à jour en différé par n8n)
const BELOW_OVERVIEW = { x: 42, y: 250, width: 1398, height: 650 };
await step('liste des workflows', async () => {
  if (!wanted('r2_n8n_workflows')) return;
  await page.goto(`${N8N}/home/workflows`);
  await page.waitForLoadState('networkidle');
  await pause(2000);
  await shot(page, 'r2_n8n_workflows', BELOW_OVERVIEW);
});
await step('historique des exécutions', async () => {
  if (!wanted('r2_n8n_executions')) return;
  await page.goto(`${N8N}/home/executions`);
  await page.waitForLoadState('networkidle');
  await pause(2500);
  await shot(page, 'r2_n8n_executions', BELOW_OVERVIEW);
});

await browser.close();
