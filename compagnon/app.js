// Kūbe Compagnon web : la page. Branche le lien Web Bluetooth (lib/ble.js) sur la session (lib/session.js), le
// magasin signé (lib/store.js) et l'envoi des paquets (lib/pack_transfer.js), et dessine les quatre onglets.
// Aucune bibliothèque ; les données de la montre et du magasin ne sont jamais lues comme du HTML (textContent seulement).
import { WatchLink } from "./lib/ble.js";
import { sha256Hex } from "./lib/crypto.js";
import { STRINGS, translate } from "./lib/i18n.js";
import { PackTransfer } from "./lib/pack_transfer.js";
import { bluetoothSupport, LANGUAGES, pickLanguage } from "./lib/platform.js";
import { ELEMENTS, parseWatchLine } from "./lib/protocol.js";
import { FIND_PHONE_MAX_MS, WatchSession } from "./lib/session.js";
import {
  MAX_PACK_SIZE, STORE_URL, canSend, decideOffer, hasKey, keyFromHex, packDescription, packName, readStore,
} from "./lib/store.js";
import { THEMES, css, effectiveTheme, themeById, uiColors } from "./lib/themes.js";
import { Weather } from "./lib/weather.js";

// --- Réglages de la page (gardés dans ce navigateur seulement) -------------------------------------------------

const PREFS_KEY = "kube.compagnon.prefs";
const prefs = Object.assign(
  { lang: null, themeId: null, followWatch: false, shareBattery: true, sendTime: true, watchTheme: null, weather: null },
  safeJson(localStorage.getItem(PREFS_KEY)),
);
const savePrefs = () => localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));

function safeJson(s) {
  try {
    const v = JSON.parse(s ?? "null");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

let lang = pickLanguage(prefs.lang, navigator.languages ?? [navigator.language ?? "fr"]);
const t = (key, ...args) => translate(lang, key, ...args);

// --- État ----------------------------------------------------------------------------------------------------

const support = bluetoothSupport({
  hasBluetooth: !!navigator.bluetooth,
  secure: window.isSecureContext,
  userAgent: navigator.userAgent,
  maxTouchPoints: navigator.maxTouchPoints ?? 0,
});
let bluetoothOn = true;
const TABS = ["watch", "themes", "store", "settings"];
let tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "watch";
let notice = null;              // { key, args, kind } : message bref sous l'en-tête
let config = { version: "", storePublicKey: "", packMirror: "" };
let store = { status: "idle" }; // idle, unsigned, loading, offline, nocrypto, error, ok
let job = null;                 // envoi d'un paquet en cours ou terminé
let phoneBattery = null;        // { percent, charging } de cet appareil, si le navigateur le donne
let batterySupported = typeof navigator.getBattery === "function";
let forgetArmed = false;
let installPrompt = null;

const session = new WatchSession();
session.shareBattery = prefs.shareBattery;
session.sendTime = prefs.sendTime;
session.setWeatherPlace(validPlace(prefs.weather));
let weatherBusy = false;
let weatherLast = null;          // heure du dernier envoi réussi (Date)
let citySearch = { query: "", status: "idle", results: [], error: "" };   // idle, loading, done, error

const link = new WatchLink({
  onState: () => render(),
  onReady: () => {
    notice = null;
    sendAll(session.linkReady(phoneBattery)).then(pushWeather);
    if (job?.transfer && !job.transfer.finished) sendAll(job.transfer.onLinkBack(Date.now()));
    render();
  },
  onLost: () => {
    session.linkLost();
    job?.transfer?.onLinkLost(Date.now());
    render();
  },
  onLine: (line) => onWatchLine(line),
  onError: (kind, err) => {
    notice = { key: { cancelled: "watch.cancelled", notFound: "watch.not_found", pairing: "watch.pairing_refused" }[kind]
      ?? "watch.error", args: [String(err?.message || err?.name || kind)], kind: kind === "cancelled" ? "info" : "err" };
    render();
  },
});

// --- Lien avec la montre --------------------------------------------------------------------------------------

async function sendAll(lines) {
  for (const l of lines) {
    const ok = await link.send(l);
    if (!ok && l.includes('"kubeBattery"')) session.batteryNotSent();
  }
}

// --- Météo de la ville choisie (Open-Meteo), à la connexion puis toutes les 30 min, page ouverte ---------------

function validPlace(p) {
  return p && typeof p.name === "string" && Number.isFinite(p.lat) && Number.isFinite(p.lon)
    ? { name: p.name, label: typeof p.label === "string" ? p.label : p.name, lat: p.lat, lon: p.lon }
    : null;
}

async function pushWeather() {
  if (weatherBusy || !session.weatherDue(Date.now())) return;
  weatherBusy = true;
  try {
    const r = await fetch(session.weatherUrl(), { cache: "no-store" });
    const lines = session.weatherReceived(r.ok ? await r.json() : null, Date.now());
    for (const l of lines) {
      if (await link.send(l)) weatherLast = new Date();
      else session.weatherFailed(Date.now());
    }
  } catch {
    session.weatherFailed(Date.now());
  } finally {
    weatherBusy = false;
  }
  if (tab === "settings") render();
}
setInterval(pushWeather, 60 * 1000);

async function searchCity(query) {
  const q = query.trim();
  if (!q) return;
  citySearch = { query: q, status: "loading", results: [], error: "" };
  render();
  try {
    const r = await fetch(Weather.geocodeUrl(q, lang), { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    citySearch = { query: q, status: "done", results: Weather.places(await r.json()), error: "" };
  } catch (e) {
    citySearch = { query: q, status: "error", results: [], error: String(e?.message || e) };
  }
  render();
}

function chooseCity(place) {
  prefs.weather = place;
  savePrefs();
  session.setWeatherPlace(validPlace(place));
  citySearch = { query: "", status: "idle", results: [], error: "" };
  weatherLast = null;
  pushWeather();
  render();
}

function onWatchLine(line) {
  const m = parseWatchLine(line);
  if (!m) return;
  for (const e of session.receive(m)) {
    if (e.send) sendAll([e.send]);
    if (e.ring) ringer.start();
    if (e.silence) ringer.stop(false);
    if (e.pack && job?.transfer) {
      sendAll(job.transfer.onMessage(e.pack, Date.now()));
      jobProgress();
    }
  }
  if (m.type === "theme") {
    prefs.watchTheme = { id: m.id, accent: m.accent };
    savePrefs();
    applyTheme();
  }
  render();
}

// --- Trouver mon téléphone : son, vibration et titre clignotant, page ouverte seulement -----------------------

let audioCtx = null;
function unlockAudio() {
  // Un contexte audio ne démarre qu'après un geste : le premier clic de la page le prépare.
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!audioCtx && AC) audioCtx = new AC();
  audioCtx?.resume?.();
}

const ringer = {
  timer: null,
  until: 0,
  start() {
    this.stop(false, true);
    this.until = Date.now() + FIND_PHONE_MAX_MS;
    const beep = () => {
      if (Date.now() >= this.until) return this.stop(true);
      if (audioCtx) {
        for (const at of [0, 0.25, 0.5]) {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.frequency.value = 1760;
          g.gain.value = 0.25;
          o.connect(g).connect(audioCtx.destination);
          o.start(audioCtx.currentTime + at);
          o.stop(audioCtx.currentTime + at + 0.15);
        }
      }
      navigator.vibrate?.([150, 100, 150, 100, 150]);
      document.title = document.title.startsWith("• ") ? t("app.name") : "• " + t("find_phone.title");
    };
    beep();
    this.timer = setInterval(beep, 1200);
    render();
  },
  /** fromHere : arrêt décidé ici (bouton, délai) : la montre est prévenue. */
  stop(fromHere, quiet = false) {
    clearInterval(this.timer);
    this.timer = null;
    navigator.vibrate?.(0);
    document.title = t("app.name");
    if (fromHere) sendAll(session.stopFindingPhone());
    if (!quiet) render();
  },
};

// --- Batterie de cet appareil (Battery Status API, Chrome et Edge) --------------------------------------------

async function watchBattery() {
  if (!batterySupported) return;
  try {
    const b = await navigator.getBattery();
    const read = () => {
      phoneBattery = { percent: Math.round(b.level * 100), charging: b.charging };
      sendAll(session.phoneBattery(phoneBattery));
    };
    b.addEventListener("levelchange", read);
    b.addEventListener("chargingchange", read);
    read();
  } catch {
    batterySupported = false;
  }
}

// --- Magasin ---------------------------------------------------------------------------------------------------

async function loadConfig() {
  try {
    const r = await fetch("config.json", { cache: "no-cache" });
    if (r.ok) config = Object.assign(config, await r.json());
  } catch {
    // Hors ligne au premier lancement : magasin fermé, le reste marche.
  }
}

async function loadStore() {
  const key = keyFromHex(config.storePublicKey);
  if (!hasKey(key)) {
    store = { status: "unsigned" };
    return render();
  }
  store = { status: "loading" };
  render();
  let text;
  try {
    const r = await fetch(STORE_URL, { cache: "no-cache" });
    if (!r.ok) throw new Error(String(r.status));
    text = await r.text();
  } catch {
    store = { status: "offline" };
    return render();
  }
  try {
    const res = await readStore(text, key);
    store = res.ok ? { status: "ok", index: res.ok } : { status: "error", error: res.error };
  } catch {
    store = { status: "nocrypto" };
  }
  render();
}

/** Téléchargement avec progression ; null si le navigateur ne peut pas lire le fichier (CORS, réseau). */
async function download(p) {
  const urls = [p.url];
  if (config.packMirror) {
    try {
      urls.push(new URL(p.url.split("/").pop(), new URL(config.packMirror, location.href)).href);
    } catch {
      // Miroir mal écrit dans config.json : ignoré.
    }
  }
  for (const u of urls) {
    try {
      const r = await fetch(u, { cache: "no-cache" });
      if (!r.ok || !r.body) continue;
      const reader = r.body.getReader();
      const parts = [];
      let n = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        n += value.length;
        job.progress = Math.min(1, n / p.size);
        renderJob();
        if (n > p.size) break;   // plus gros qu'annoncé : la vérification le refusera
      }
      const out = new Uint8Array(n);
      let o = 0;
      for (const part of parts) {
        out.set(part, o);
        o += part.length;
      }
      return out;
    } catch {
      // Essai suivant.
    }
  }
  return null;
}

let tickTimer = null;
let wakeLock = null;

async function sendPack(p) {
  if (job && !job.done) return;
  unlockAudio();
  job = { entry: p, stage: "download", progress: 0, done: false, message: null, ok: false, transfer: null };
  render();
  const bytes = await download(p);
  if (!bytes) {
    job.stage = "manual";
    return render();
  }
  await verifyAndSend(bytes);
}

async function verifyAndSend(bytes) {
  const p = job.entry;
  job.stage = "verify";
  render();
  if (bytes.length !== p.size || (await sha256Hex(bytes)) !== p.sha256) return finishJob("store.err.verify", false);
  const tr = new PackTransfer({ id: p.id, kind: p.kind, versionCode: p.versionCode, sha256: p.sha256, data: bytes });
  job.transfer = tr;
  job.stage = "send";
  const now = Date.now();
  const first = tr.start(now);
  if (link.state === "ready") sendAll(first);
  else tr.onLinkLost(now);   // begin repartira au retour du lien
  try {
    wakeLock = await navigator.wakeLock?.request("screen");
  } catch {
    wakeLock = null;
  }
  tickTimer = setInterval(() => {
    sendAll(tr.onTick(Date.now()));
    jobProgress();
  }, 500);
  render();
}

function jobProgress() {
  const tr = job?.transfer;
  if (!tr) return;
  if (tr.finished && !job.done) {
    if (tr.phase === "done") finishJob("store.done", true);
    else if (tr.phase === "cancelled") finishJob("store.cancelled", false);
    else finishJob("store.err." + tr.failure, false);
    return;
  }
  renderJob();
}

function finishJob(key, ok) {
  clearInterval(tickTimer);
  tickTimer = null;
  wakeLock?.release?.();
  wakeLock = null;
  job.done = true;
  job.ok = ok;
  job.message = key;
  render();
}

function cancelJob() {
  if (!job || job.done) return;
  if (job.transfer) {
    sendAll(job.transfer.cancel());
    jobProgress();
  } else {
    finishJob("store.cancelled", false);
  }
}

// --- Thème de la page -----------------------------------------------------------------------------------------

const FONTS = {
  cormorant: "Georgia, 'Times New Roman', serif",
  vt323: "ui-monospace, 'Cascadia Mono', Consolas, 'Courier New', monospace",
  pressStart: "ui-monospace, 'Cascadia Mono', Consolas, 'Courier New', monospace",
};
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

function currentTheme() {
  return effectiveTheme(prefs.themeId, prefs.followWatch, session.state.theme ?? prefs.watchTheme);
}

function applyTheme() {
  const th = currentTheme();
  const c = uiColors(th);
  const s = document.documentElement.style;
  const vars = {
    bg: c.background, surface: c.surface, "surface-high": c.surfaceHigh, text: c.text, dim: c.textDim,
    brand: c.brand, brand2: c.brand2, "brand-text": c.brandText, "on-brand": c.onBrand, danger: c.danger, ok: c.ok,
    warn: c.warn, outline: c.outline,
  };
  for (const [k, v] of Object.entries(vars)) s.setProperty("--" + k, css(v));
  s.setProperty("--radius", `${Math.round(th.radius * 0.9)}px`);
  s.setProperty("--font", FONTS[th.font] ?? SANS);
  s.setProperty("--digits", FONTS[th.digits] ?? SANS);
  document.documentElement.dataset.tiles = th.tiles;
  document.documentElement.dataset.light = String(th.light);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", css(c.background));
}

// --- Dessin ----------------------------------------------------------------------------------------------------

/** Élément DOM ; attrs : text, class, on<événement>, autres attributs ; enfants : nœuds ou textes. */
function h(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "checked" || k === "disabled" || k === "selected") e[k] = !!v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    e.append(c instanceof Node ? c : String(c));
  }
  return e;
}

const card = (...children) => h("section", { class: "card" }, ...children);
const title = (key, ...args) => h("h2", { text: t(key, ...args) });
const para = (key, cls = "", ...args) => h("p", { class: cls, text: t(key, ...args) });
const button = (key, onclick, cls = "btn", disabled = false) =>
  h("button", { class: cls, type: "button", disabled, onclick: (ev) => { unlockAudio(); onclick(ev); }, text: t(key) });

function toggle(key, subKey, checked, onchange, disabled = false) {
  const id = "sw-" + key.replace(/\W/g, "-");
  return h("div", { class: "row toggle" },
    h("label", { for: id },
      h("span", { class: "label", text: t(key) }),
      subKey ? h("span", { class: "sub", text: t(subKey) }) : null),
    h("input", { id, type: "checkbox", role: "switch", checked, disabled, onchange: (e) => onchange(e.target.checked) }));
}

function stateKey() {
  return { idle: "state.no_watch", choosing: "state.choosing", connecting: "state.connecting", ready: "state.connected",
    lost: "state.lost" }[link.state];
}

function renderHeader() {
  const hd = document.getElementById("header");
  const ready = link.state === "ready";
  hd.replaceChildren(
    h("div", { class: "brand" },
      h("img", { src: "icon.svg", alt: "", width: 32, height: 32 }),
      h("div", {}, h("h1", { text: t("app.name") }), h("p", { class: "tagline", text: t("app.tagline") }))),
    h("span", { class: "pill " + (ready ? "on" : link.state === "lost" ? "warn" : ""), role: "status", text: t(stateKey()) }),
  );
  const nav = document.getElementById("nav");
  nav.replaceChildren(...TABS.map((id) => h("a", {
    href: "#" + id, class: id === tab ? "on" : "", "aria-current": id === tab ? "page" : null,
    onclick: (e) => { e.preventDefault(); setTab(id); },
  }, h("span", { class: "ico ico-" + id, "aria-hidden": "true" }), h("span", { text: t("nav." + id) }))));
}

function setTab(id) {
  tab = id;
  history.replaceState(null, "", "#" + id);
  if (id === "store" && store.status === "idle") loadStore();
  render();
  window.scrollTo(0, 0);
}

function supportCard() {
  if (support.ok && bluetoothOn) return null;
  if (!support.ok && support.reason === "ios") {
    return h("section", { class: "card alert" }, title("support.ios_title"), para("support.ios_text"),
      para("support.ios_native", "dim"), para("support.ios_wifi", "dim"));
  }
  if (!support.ok) {
    const k = support.reason === "insecure" ? "insecure" : "unsupported";
    return h("section", { class: "card alert" }, title(`support.${k}_title`), para(`support.${k}_text`));
  }
  return h("section", { class: "card alert" }, title("support.off_title"), para("support.off_text"));
}

function openOnlyCard() {
  return h("section", { class: "card note" }, h("h3", { text: t("open_only.title") }), para("open_only.text", "dim"));
}

function findPhoneBanner() {
  if (!session.state.findingPhone) return null;
  return h("section", { class: "card ring", role: "alert" }, title("find_phone.title"), para("find_phone.text"),
    button("find_phone.stop", () => ringer.stop(true), "btn danger"));
}

function noticeLine() {
  if (!notice) return null;
  return h("p", { class: "notice " + notice.kind, role: "status", text: t(notice.key, ...(notice.args ?? [])) });
}

function gauge(key, value) {
  return h("div", { class: "gauge" },
    h("span", { class: "dim", text: t(key) }),
    h("span", { class: "bar" }, h("span", { style: `width:${value}%` })),
    h("span", { class: "num", text: `${value}` }));
}

function kubelingCard() {
  const k = session.state.kubeling;
  if (k === "unknown") {
    return card(title("kubeling.section"), h("h3", { text: t("kubeling.empty_title") }), para("kubeling.empty_text", "dim"));
  }
  if (k === "none") return card(title("kubeling.section"), para("kubeling.none", "dim"));
  const el = k.element;
  return card(
    title("kubeling.section"),
    h("div", { class: "ling-head" },
      h("span", { class: "ling-dot", style: `background:${css(el ? ELEMENTS[el] : 0x888888)}` }),
      h("div", {},
        h("h3", { text: k.name }),
        h("p", { class: "dim" },
          [t("kubeling.level", k.level), k.stage ? t("kubeling.stage", k.stage) : null, el ? t("element." + el) : null,
            t("mood." + k.mood)].filter(Boolean).join(" · ")))),
    gauge("kubeling.hunger", k.hunger), gauge("kubeling.joy", k.joy), gauge("kubeling.energy", k.energy),
    gauge("kubeling.hygiene", k.hygiene),
  );
}

function stat(labelKey, value, sub) {
  return h("div", { class: "stat" }, h("span", { class: "dim", text: t(labelKey) }), h("strong", { text: value }),
    sub ? h("span", { class: "sub", text: sub }) : null);
}

function viewWatch() {
  const st = session.state;
  const out = [supportCard(), findPhoneBanner(), noticeLine()];
  const canBt = support.ok && bluetoothOn;
  const conn = card(
    h("div", { class: "conn" },
      h("div", {}, h("h2", { text: t(stateKey()) }), link.deviceName ? h("p", { class: "dim", text: link.deviceName }) : null),
      h("div", { class: "actions" },
        link.state === "ready" || link.state === "lost" || link.state === "connecting"
          ? button("watch.disconnect", () => link.disconnect(), "btn ghost")
          : null,
        link.state === "idle" && link.device ? button("watch.reconnect", () => link.connect(), "btn") : null,
        link.state === "idle" || link.state === "lost"
          ? button("watch.connect", () => link.choose(), link.device ? "btn ghost" : "btn", !canBt)
          : null)),
    link.state === "lost" ? para("watch.lost_text", "dim") : null,
  );
  out.push(conn);
  if (link.state !== "ready" && !st.linked) {
    out.push(card(title("watch.steps_title"),
      h("ol", { class: "steps" }, ["watch.step1", "watch.step2", "watch.step3"].map((k) => h("li", { text: t(k) }))),
      para("watch.one_link", "dim"), para("watch.computer", "dim")));
  }
  if (st.linked) {
    const th = st.theme ? themeById(st.theme.id) : null;
    out.push(h("section", { class: "grid stats" },
      stat("home.battery", st.battery ? `${st.battery.percent} %` : "—", st.battery?.charging ? t("home.charging") : null),
      stat("home.system", st.firmware ? `Kūbe OS ${st.firmware}` : t("home.system_unknown")),
      th ? stat("nav.themes", t("theme." + th.id)) : null,
      stat(st.stepsToday ? "home.steps_today" : "home.steps", st.steps.toLocaleString(lang))));
    out.push(card(title("home.actions"), h("div", { class: "actions wrap" },
      st.findingWatch
        ? button("home.stop_find_watch", () => { sendAll(session.setFindWatch(false)); render(); }, "btn danger")
        : button("home.find_watch", () => { sendAll(session.setFindWatch(true)); render(); }),
      button("home.set_time", async () => {
        await sendAll(session.timeNow());
        notice = { key: "home.time_sent", kind: "info" };
        render();
      }, "btn ghost"))));
  }
  out.push(kubelingCard(), openOnlyCard());
  return out;
}

function viewThemes() {
  const watch = session.state.theme ?? prefs.watchTheme;
  const wt = watch ? themeById(watch.id) : null;
  const followText = !prefs.followWatch ? t("themes.follow_off")
    : wt ? t("themes.follow_on", t("theme." + wt.id)) : t("themes.follow_waiting");
  const current = currentTheme().id;
  return [
    card(title("themes.title"), para("themes.subtitle", "dim"),
      toggle("themes.follow", null, prefs.followWatch, (v) => { prefs.followWatch = v; savePrefs(); applyTheme(); render(); }),
      h("p", { class: "dim small", text: followText })),
    h("section", { class: "grid themes" }, THEMES.map((th) => {
      const c = uiColors(th);
      const chosen = (prefs.themeId ?? "kube") === th.id;
      return h("button", {
        type: "button", class: "theme" + (current === th.id ? " current" : ""), "aria-pressed": String(chosen),
        style: `background:${css(c.surface)};color:${css(c.text)};border-color:${css(current === th.id ? c.brand : c.outline)};` +
          `border-radius:${Math.round(th.radius * 0.9)}px`,
        onclick: () => { prefs.themeId = th.id; prefs.followWatch = false; savePrefs(); applyTheme(); render(); },
      },
      h("span", { class: "swatch", style: `background:${css(c.background)}` },
        h("span", { class: "ring", style: `border-color:${css(c.brand)}` }),
        h("span", { class: "dots" }, th.appColors.slice(0, 4).map((a) => h("i", { style: `background:${css(a)}` })))),
      h("span", { class: "name", text: t("theme." + th.id) }),
      h("span", { class: "tags" },
        th.light ? h("em", { text: t("themes.light") }) : null,
        chosen ? h("em", { style: `background:${css(c.brand)};color:${css(c.onBrand)}`, text: t("themes.chosen") }) : null));
    })),
  ];
}

function renderJob() {
  const box = document.getElementById("job");
  if (box) box.replaceChildren(...jobContent());
}

function jobContent() {
  if (!job) return [];
  const p = job.entry;
  const name = h("h3", { text: packName(p, lang) });
  if (job.done) {
    return [name, h("p", { class: job.ok ? "ok" : "err", text: t(job.message) }),
      button("store.ok", () => { job = null; render(); }, "btn ghost")];
  }
  if (job.stage === "manual") {
    const pick = h("input", { type: "file", accept: ".kpack,application/octet-stream", class: "file",
      onchange: async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (f.size > MAX_PACK_SIZE) return finishJob("store.err.verify", false);
        await verifyAndSend(new Uint8Array(await f.arrayBuffer()));
      } });
    return [name, h("p", { class: "warn", text: t("store.manual_title") }), para("store.manual_text", "dim"),
      h("div", { class: "actions wrap" },
        h("a", { class: "btn ghost", href: p.url, download: p.url.split("/").pop(), rel: "noopener", text: t("store.manual_download") }),
        h("label", { class: "btn" }, t("store.manual_pick"), pick)),
      button("store.cancel", cancelJob, "btn ghost")];
  }
  const tr = job.transfer;
  let line;
  let value;
  if (job.stage === "download") {
    value = job.progress;
    line = t("store.downloading", Math.round(job.progress * 100));
  } else if (job.stage === "verify") {
    line = t("store.verifying");
  } else if (tr.phase === "waitingLink") {
    value = tr.progress;
    line = t("store.waiting_link");
  } else if (tr.phase === "finishing" || tr.phase === "checking") {
    value = 1;
    line = t("store.finishing");
  } else {
    value = tr.progress;
    line = t("store.sending", Math.round(tr.progress * 100));
  }
  return [name, h("p", { text: line }),
    h("progress", value === undefined ? {} : { max: 1, value: String(value) }),
    para("store.keep_open", "dim small"),
    button("store.cancel", cancelJob, "btn ghost")];
}

const SECTIONS = [["plateforme-monde", "store.section_plat"], ["kubelings-region", "store.section_ling"]];

function packCard(p) {
  const st = session.state;
  const installed = st.installedPacks && Object.hasOwn(st.installedPacks, p.id) ? st.installedPacks[p.id] : null;
  const d = decideOffer(p, installed, session.osCode, st.sdMounted);
  const badge = { update: "store.badge_update", upToDate: "store.badge_uptodate", needsNewerOS: "store.badge_old_os",
    needsSd: "store.badge_sd" }[d.offer];
  const busy = job && !job.done;
  const linked = st.linked;
  const sizeText = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(p.size / 1024 / 1024) + " Mo";
  return card(
    h("div", { class: "pack-head" }, h("h3", { text: packName(p, lang) }), badge ? h("span", { class: "badge", text: t(badge) }) : null),
    packDescription(p, lang) ? h("p", { text: packDescription(p, lang) }) : null,
    h("p", { class: "dim small", text: t("store.meta", p.version, sizeText) }),
    d.offer === "upToDate" ? para("store.uptodate_text", "ok small") : null,
    d.offer === "needsNewerOS" ? para("store.needs_os", "warn small") : null,
    d.offer === "needsSd" ? para("store.needs_sd", "warn small") : null,
    d.sdWarning ? para("store.sd_warning", "warn small") : null,
    canSend(d.offer)
      ? h("div", { class: "actions" },
        button(d.offer === "update" ? "store.update" : "store.send", () => sendPack(p), "btn", !linked || busy),
        !linked ? para("store.needs_watch", "dim small") : busy ? para("store.busy_other", "dim small") : null)
      : null,
  );
}

function viewStore() {
  const out = [card(title("store.title"), para("store.subtitle", "dim"),
    store.status === "ok" || store.status === "offline" || store.status === "error"
      ? button("store.reload", loadStore, "btn ghost small") : null)];
  if (job) out.push(h("section", { class: "card job", id: "job" }, ...jobContent()));
  const msg = (tk, xk) => out.push(card(h("h3", { text: t(tk) }), xk ? para(xk, "dim") : null));
  switch (store.status) {
    case "idle":
    case "loading": msg("store.loading"); break;
    case "unsigned": msg("store.unsigned_title", "store.unsigned_text"); break;
    case "offline": msg("store.offline_title", "store.offline_text"); break;
    case "nocrypto": msg("store.badsig_title", "store.no_crypto"); break;
    case "error":
      if (store.error === "badIndex") msg("store.badsig_title", "store.bad_index");
      else msg("store.badsig_title", "store.badsig_text");
      break;
    case "ok": {
      const packs = store.index.packs;
      if (packs.length === 0) msg("store.empty_title", "store.empty_text");
      const known = new Set(SECTIONS.map(([k]) => k));
      for (const [kind, key] of [...SECTIONS, [null, "store.section_other"]]) {
        const list = packs.filter((p) => (kind ? p.kind === kind : !known.has(p.kind)));
        if (list.length === 0) continue;
        out.push(h("h2", { class: "section", text: t(key) }), ...list.map(packCard));
      }
      break;
    }
  }
  out.push(card(h("h3", { text: t("store.how_title") }),
    h("ol", { class: "steps" }, ["store.how_1", "store.how_2", "store.how_3"].map((k) => h("li", { text: t(k) }))),
    para("open_only.text", "dim small")));
  return out;
}

function viewSettings() {
  const names = { fr: "Français", en: "English", id: "Bahasa Indonesia" };
  return [
    card(title("settings.section_page"),
      h("div", { class: "row" }, h("label", { for: "lang", class: "label", text: t("settings.language") }),
        h("select", { id: "lang", onchange: (e) => { lang = e.target.value; prefs.lang = lang; savePrefs(); render(); } },
          LANGUAGES.map((l) => h("option", { value: l, selected: l === lang, text: names[l] }))))),
    card(title("settings.section_sharing"),
      toggle("settings.battery", batterySupported ? "settings.battery_sub" : "settings.battery_unavailable",
        prefs.shareBattery && batterySupported, (v) => {
          prefs.shareBattery = v;
          session.shareBattery = v;
          savePrefs();
          if (v) sendAll(session.phoneBattery(phoneBattery));
        }, !batterySupported),
      toggle("settings.time", "settings.time_sub", prefs.sendTime, (v) => {
        prefs.sendTime = v;
        session.sendTime = v;
        savePrefs();
      })),
    weatherCard(),
    card(title("settings.section_watch"),
      link.deviceName ? h("div", { class: "row" }, h("span", { class: "label", text: t("settings.watch_name") }), h("span", { text: link.deviceName })) : null,
      button(forgetArmed ? "settings.forget_confirm" : "settings.forget", async () => {
        if (!forgetArmed) {
          forgetArmed = true;
          setTimeout(() => { forgetArmed = false; render(); }, 4000);
          return render();
        }
        forgetArmed = false;
        if (job && !job.done) cancelJob();
        await link.forget();
        session.forget();
        prefs.watchTheme = null;
        savePrefs();
        notice = { key: "settings.forget_done", kind: "info" };
        applyTheme();
        setTab("watch");
      }, "btn danger ghost", !link.device && !link.rememberedId)),
    card(title("settings.section_install"), para("settings.install_text", "dim"),
      installPrompt ? button("settings.install", async () => { installPrompt.prompt(); installPrompt = null; render(); }) : null),
    card(title("settings.section_other"), para("settings.other_android", "dim"), para("settings.other_iphone", "dim")),
    openOnlyCard(),
    card(title("settings.section_about"), h("p", { text: t("settings.about_version", config.version || "—") }),
      para("settings.licence", "dim"), para("settings.privacy", "dim")),
  ];
}

function weatherCard() {
  const place = session.weatherPlace;
  const input = h("input", { id: "city", type: "search", value: citySearch.query, autocomplete: "address-level2",
    placeholder: t("settings.weather_placeholder"), onkeydown: (e) => { if (e.key === "Enter") searchCity(e.target.value); } });
  const results = citySearch.status === "loading" ? para("settings.weather_loading", "dim")
    : citySearch.status === "error" ? para("settings.weather_error", "err", citySearch.error)
      : citySearch.status === "done" && !citySearch.results.length ? para("settings.weather_no_result", "dim")
        : citySearch.results.map((p) => h("div", { class: "row" }, h("span", { class: "label", text: p.label }),
          button("settings.weather_choose", () => chooseCity(p), "btn ghost")));
  return card(title("settings.section_weather"), para("settings.weather_text", "dim"),
    h("div", { class: "row" }, h("span", { class: "label", text: t("settings.weather_city") }),
      h("span", { text: place ? place.label : t("settings.weather_none") })),
    place && weatherLast
      ? para("settings.weather_last", "dim", weatherLast.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }))
      : null,
    h("div", { class: "row" }, h("label", { for: "city", class: "label", text: t("settings.weather_search_label") }),
      h("div", { class: "actions" }, input, button("settings.weather_search", () => searchCity(input.value)))),
    results,
    place ? button("settings.weather_remove", () => chooseCity(null), "btn danger ghost") : null);
}

const VIEWS = { watch: viewWatch, themes: viewThemes, store: viewStore, settings: viewSettings };

function render() {
  document.documentElement.lang = lang;
  if (!ringer.timer) document.title = t("app.name");
  renderHeader();
  document.getElementById("main").replaceChildren(...VIEWS[tab]().flat().filter(Boolean));
}

// --- Démarrage -------------------------------------------------------------------------------------------------

window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if (TABS.includes(id) && id !== tab) setTab(id);
});
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  if (tab === "settings") render();
});
document.addEventListener("pointerdown", unlockAudio, { once: true });

async function start() {
  // Langues vérifiées par les tests ; ici seulement un garde-fou si un texte manquait.
  if (!STRINGS[lang]) lang = "fr";
  applyTheme();
  render();
  await loadConfig();
  if (tab === "store") loadStore();
  render();
  if (support.ok) {
    try {
      bluetoothOn = await navigator.bluetooth.getAvailability?.() ?? true;
      navigator.bluetooth.addEventListener?.("availabilitychanged", (e) => { bluetoothOn = !!e.value; render(); });
    } catch {
      bluetoothOn = true;
    }
    watchBattery();
    if (bluetoothOn) link.restore();
  }
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  render();
}

start();
