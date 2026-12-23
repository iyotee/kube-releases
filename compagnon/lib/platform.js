// Ce que permet le navigateur : Web Bluetooth, contexte sécurisé, iPhone ou iPad. Fonctions pures (testées en Node)
// : la page leur passe navigator et window.

export const LANGUAGES = Object.freeze(["fr", "en", "id"]);

/** Vrai pour un iPhone, un iPod ou un iPad (y compris l'iPad qui se présente comme un Mac). */
export function isAppleMobile(userAgent = "", maxTouchPoints = 0) {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

/**
 * Prise en charge du Bluetooth par la page. Rend { ok, reason } avec reason :
 * - "ok" : Web Bluetooth présent dans un contexte sécurisé ;
 * - "insecure" : page servie hors HTTPS (Web Bluetooth et WebCrypto l'exigent) ;
 * - "ios" : iPhone ou iPad sans Web Bluetooth (Safari, Chrome ou Firefox d'iOS) : un navigateur iOS qui le
 *   prend en charge est nécessaire (Bluefy, par exemple) ;
 * - "unsupported" : autre navigateur sans Web Bluetooth (Firefox, Safari du Mac) : Chrome ou Edge.
 */
export function bluetoothSupport({ hasBluetooth = false, secure = true, userAgent = "", maxTouchPoints = 0 } = {}) {
  if (!secure) return { ok: false, reason: "insecure" };
  if (hasBluetooth) return { ok: true, reason: "ok" };
  if (isAppleMobile(userAgent, maxTouchPoints)) return { ok: false, reason: "ios" };
  return { ok: false, reason: "unsupported" };
}

/**
 * Langue de la page : celle choisie (gardée dans le navigateur), sinon la première langue du navigateur parmi le
 * français, l'anglais et l'indonésien (« in » est l'ancien code de l'indonésien), sinon le français.
 */
export function pickLanguage(saved, browserLanguages = []) {
  if (LANGUAGES.includes(saved)) return saved;
  for (const l of browserLanguages) {
    const base = String(l).toLowerCase().split(/[-_]/)[0];
    const code = base === "in" ? "id" : base;
    if (LANGUAGES.includes(code)) return code;
  }
  return "fr";
}
