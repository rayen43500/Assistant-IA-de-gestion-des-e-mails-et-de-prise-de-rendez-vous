import crypto from 'crypto';

/**
 * Protège les routes appelées par n8n / services internes (ingestion, rappels, synchro agenda).
 *
 * Si INTERNAL_API_KEY est défini, l'en-tête `x-internal-key` doit correspondre.
 * En production, INTERNAL_API_KEY est obligatoire (sinon 503) : ces routes déclenchent
 * des envois d'e-mails et des réservations.
 */
/** Comparaison à temps constant de deux secrets */
function sameSecret(given, expected) {
  const a = Buffer.from(String(given || ''));
  const b = Buffer.from(String(expected || ''));
  return a.length === b.length && b.length > 0 && crypto.timingSafeEqual(a, b);
}

export function internalOnly(req, res, next) {
  const expected = process.env.INTERNAL_API_KEY;
  if (!expected) {
    if (process.env.NODE_ENV === 'production') {
      return res.status(503).json({ message: 'INTERNAL_API_KEY non configurée sur le serveur.' });
    }
    return next(); // développement local
  }
  if (!sameSecret(req.headers['x-internal-key'], expected)) {
    return res.status(401).json({ message: 'Clé interne invalide.' });
  }
  next();
}

/**
 * Notifications Gmail (Google Cloud Pub/Sub en mode push ou service interne).
 * Acceptées si l'une des preuves suivantes est valide :
 *   - en-tête `x-internal-key` égal à INTERNAL_API_KEY (service interne, n8n) ;
 *   - paramètre `?token=` égal à GMAIL_WEBHOOK_TOKEN (jeton secret placé dans l'URL
 *     de l'abonnement push Pub/Sub, qui ne permet pas d'ajouter d'en-tête).
 * Sans aucun secret configuré : refus en production, accès libre en développement local.
 */
export function gmailWebhookAuth(req, res, next) {
  const internalKey = process.env.INTERNAL_API_KEY;
  const webhookToken = process.env.GMAIL_WEBHOOK_TOKEN;
  if (!internalKey && !webhookToken) {
    if (process.env.NODE_ENV === 'production') {
      return res.status(503).json({ message: 'Aucun secret configuré pour les notifications Gmail.' });
    }
    return next();
  }
  if (sameSecret(req.headers['x-internal-key'], internalKey) || sameSecret(req.query?.token, webhookToken)) {
    return next();
  }
  return res.status(401).json({ message: 'Notification Gmail non authentifiée.' });
}

/**
 * Accès autorisé soit par la clé interne (n8n), soit par un utilisateur connecté.
 */
export async function internalOrUser(req, res, next) {
  const expected = process.env.INTERNAL_API_KEY;
  if (expected && req.headers['x-internal-key']) return internalOnly(req, res, next);
  if (!expected && process.env.NODE_ENV !== 'production' && !req.headers.authorization) return next();
  const { protect } = await import('./auth.js');
  return protect(req, res, next);
}
