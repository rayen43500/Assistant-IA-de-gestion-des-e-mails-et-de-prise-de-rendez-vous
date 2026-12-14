/**
 * Captures de supervision et de qualité pour le chapitre 6 :
 *   images/r3_metriques.png : fin de la page /metrics de l'API (format Prometheus, compteur http_requests_total) ;
 *   images/r3_playwright.png : rapport HTML Playwright de la dernière campagne qualité locale
 *                              (quality/reports/e2e-html, produit par `node quality/run-all.js e2e`).
 *
 * Prérequis : backend lancé (API_URL, défaut http://localhost:5000).
 * Usage     : node rapport/rapport_pfe/outils/captures_qualite.mjs [r3_metriques r3_playwright]
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const IMAGES = path.resolve(HERE, '..', 'images');
const { chromium } = await import(pathToFileURL(path.join(ROOT, 'quality', 'node_modules', 'playwright', 'index.mjs')).href);

const API = (process.env.API_URL || 'http://localhost:5000').replace(/\/$/, '');
const only = new Set(process.argv.slice(2));
const wanted = (name) => only.size === 0 || only.has(name);

const browser = await chromium.launch();
const step = async (label, fn) => {
  try { await fn(); } catch (e) { console.log(`✖ ${label} : ${e.message.split('\n')[0]}`); }
};

await step('métriques', async () => {
  if (!wanted('r3_metriques')) return;
  const page = await browser.newPage({ viewport: { width: 1200, height: 560 }, deviceScaleFactor: 1.5 });
  await page.goto(`${API}/metrics`);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(IMAGES, 'r3_metriques.png') });
  console.log('✔ r3_metriques.png');
  await page.close();
});

await step('rapport Playwright', async () => {
  if (!wanted('r3_playwright')) return;
  const report = path.join(ROOT, 'quality', 'reports', 'e2e-html', 'index.html');
  if (!fs.existsSync(report)) throw new Error('rapport absent : lancer `node quality/run-all.js e2e`');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  await page.goto(pathToFileURL(report).href);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(IMAGES, 'r3_playwright.png') });
  console.log('✔ r3_playwright.png');
  await page.close();
});

await browser.close();
