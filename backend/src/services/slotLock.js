/**
 * Verrou en mémoire par praticien et par jour.
 *
 * La vérification « créneau libre ? » puis la création d'un rendez-vous ne sont pas atomiques :
 * deux requêtes simultanées peuvent toutes deux constater que le créneau est libre. Ce verrou
 * exécute ces deux étapes l'une après l'autre pour un même praticien et un même jour, au sein
 * d'une instance de l'API. Les index uniques de la collection des rendez-vous restent la
 * protection finale (plusieurs instances, accès direct à la base).
 */
const queues = new Map();

/**
 * Attend son tour puis renvoie la fonction de libération (appelable plusieurs fois sans effet).
 */
export async function acquireSlotLock(doctorId, date) {
  const key = `${doctorId}|${date}`;
  const previous = queues.get(key) || Promise.resolve();
  let resolveCurrent;
  const current = new Promise((resolve) => { resolveCurrent = resolve; });
  const tail = previous.then(() => current);
  queues.set(key, tail);
  await previous;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    resolveCurrent();
    if (queues.get(key) === tail) queues.delete(key);
  };
}

export async function withSlotLock(doctorId, date, fn) {
  const release = await acquireSlotLock(doctorId, date);
  try {
    return await fn();
  } finally {
    release();
  }
}
