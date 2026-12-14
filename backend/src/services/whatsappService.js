/**
 * WhatsApp Business : appels réels à l'API WhatsApp Cloud de Meta (Graph API).
 *
 * - verifyWhatsAppCredentials : vérifie, avant de déclarer l'intégration connectée, que l'identifiant
 *   du numéro (phoneNumberId) et le jeton d'accès sont acceptés par Meta ;
 * - sendWhatsAppText : envoie un message texte (alerte d'urgence au praticien d'astreinte).
 *
 * WHATSAPP_GRAPH_URL permet de viser une autre version de l'API (défaut : v21.0).
 */
const GRAPH_URL = () => (process.env.WHATSAPP_GRAPH_URL || 'https://graph.facebook.com/v21.0').replace(/\/+$/, '');
const TIMEOUT_MS = 10000;

async function graphRequest(method, pathname, accessToken, body) {
  const res = await fetch(`${GRAPH_URL()}/${pathname}`, {
    method,
    headers: { Authorization: `Bearer ${accessToken}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

/** Numéro au format attendu par Meta : chiffres uniquement, indicatif pays compris (ex. 21698123456) */
export function normalizeWhatsAppNumber(phone = '') {
  return String(phone).replace(/[^\d]/g, '');
}

/**
 * @returns {Promise<{ ok: boolean, displayPhoneNumber?: string, verifiedName?: string, reason?: string }>}
 */
export async function verifyWhatsAppCredentials({ phoneNumberId, accessToken }) {
  if (!phoneNumberId || !accessToken) {
    return { ok: false, reason: 'MISSING_CREDENTIALS' };
  }
  if (!/^\d+$/.test(String(phoneNumberId))) {
    return { ok: false, reason: 'INVALID_PHONE_NUMBER_ID' };
  }
  try {
    const r = await graphRequest('GET', `${phoneNumberId}?fields=display_phone_number,verified_name`, accessToken);
    if (!r.ok) return { ok: false, reason: r.data?.error?.message || `META_HTTP_${r.status}` };
    return { ok: true, displayPhoneNumber: r.data.display_phone_number, verifiedName: r.data.verified_name };
  } catch (e) {
    return { ok: false, reason: `META_UNREACHABLE: ${e.message}` };
  }
}

/**
 * @returns {Promise<{ sent: boolean, messageId?: string, reason?: string }>}
 */
export async function sendWhatsAppText({ phoneNumberId, accessToken, to, text }) {
  const recipient = normalizeWhatsAppNumber(to);
  if (!phoneNumberId || !accessToken) return { sent: false, reason: 'WHATSAPP_NOT_CONFIGURED' };
  if (recipient.length < 8) return { sent: false, reason: 'INVALID_RECIPIENT' };
  try {
    const r = await graphRequest('POST', `${phoneNumberId}/messages`, accessToken, {
      messaging_product: 'whatsapp',
      to: recipient,
      type: 'text',
      text: { preview_url: false, body: String(text || '').slice(0, 4096) },
    });
    if (!r.ok) return { sent: false, reason: r.data?.error?.message || `META_HTTP_${r.status}` };
    return { sent: true, messageId: r.data?.messages?.[0]?.id };
  } catch (e) {
    return { sent: false, reason: `META_UNREACHABLE: ${e.message}` };
  }
}
