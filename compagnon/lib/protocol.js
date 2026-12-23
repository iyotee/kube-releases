// Protocole de la montre Kūbe pour le compagnon web : portage de KubeLink (companion/ios/KubeLink, Protocol/) et des
// fichiers Kotlin de l'app Android (protocol/PhoneToWatch.kt, WatchMessage.kt, LinkUtils.kt). Mêmes trames, octet
// pour octet ; mêmes vecteurs de test (companion/vectors/protocol.json). Aucune dépendance au navigateur.
//
// Téléphone → montre : trames « Bangle.js » (\x10 en tête, \n en fin, ASCII seulement), lues par
// src/services/logic/gb_proto.cpp. Montre → téléphone : lignes JSON strictes {"t":…} (svc::GbDispatcher).

/** UUID du service UART Nordic de la montre (src/services/logic/ble_adv.h), en minuscules pour Web Bluetooth. */
export const NordicUart = Object.freeze({
  service: "6e400001-b5a3-f393-e0a9-e50e24dcca9e",
  /** Écrit par le téléphone. */
  rx: "6e400002-b5a3-f393-e0a9-e50e24dcca9e",
  /** Notifié par la montre. */
  tx: "6e400003-b5a3-f393-e0a9-e50e24dcca9e",
  /** Nom BLE de la montre (kBleDeviceName du firmware) : « Kūbe » depuis le 2026-12-23 (ū = U+016B). */
  deviceName: "K\u016Bbe",
  /** Même nom en ASCII. */
  deviceNameAscii: "Kube",
  /** Nom des firmwares d'avant le 2026-12-23, reconnu comme préfixe (le système peut aussi le garder en cache). */
  legacyDeviceName: "Bangle.js Kube",
  deviceNames: Object.freeze(["K\u016Bbe", "Kube", "Bangle.js Kube"]),

  /** « Kūbe » ou « Kube », seuls ou suivis d'une espace (« Kūbe de Léa »), ou « Bangle.js Kube… ». */
  isKubeName(name) {
    if (typeof name !== "string") return false;
    if (name.startsWith(this.legacyDeviceName)) return true;
    return [this.deviceName, this.deviceNameAscii].some((n) => name === n || name.startsWith(n + " "));
  },

  /** Vrai si le nom ou les services annoncés désignent une montre Kūbe. */
  isKubeWatch(name, advertisedServices = []) {
    if (this.isKubeName(name)) return true;
    return advertisedServices.some((u) => String(u).toLowerCase() === this.service);
  },

  /**
   * Filtres de navigator.bluetooth.requestDevice : mêmes noms qu'isKubeName, ou le service UART Nordic (dans l'annonce
   * en mode Android, dans la réponse au scan en mode iPhone).
   */
  requestFilters() {
    const out = [];
    for (const n of [this.deviceName, this.deviceNameAscii]) out.push({ name: n }, { namePrefix: n + " " });
    out.push({ namePrefix: this.legacyDeviceName }, { services: [this.service] });
    return out;
  },
});

const HEX = "0123456789abcdef";

/** Chaîne JSON entre guillemets, en ASCII seulement : tout caractère non ASCII devient \uXXXX (unités UTF-16). */
export function quote(s) {
  let b = '"';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 0x22) b += '\\"';
    else if (c === 0x5c) b += "\\\\";
    else if (c === 0x0a) b += "\\n";
    else if (c === 0x0d) b += "\\r";
    else if (c === 0x09) b += "\\t";
    else if (c < 0x20 || c >= 0x7f) b += "\\u" + HEX[(c >> 12) & 15] + HEX[(c >> 8) & 15] + HEX[(c >> 4) & 15] + HEX[c & 15];
    else b += s[i];
  }
  return b + '"';
}

const ELLIPSIS = "\u2026";

/**
 * Coupe `s` à `max` unités UTF-16 au plus, points de suspension compris, sans couper une paire de substituts.
 * La montre recoupe elle-même ses champs : ceci borne seulement la taille de la ligne.
 */
export function clip(s, max) {
  if (s.length <= max) return s;
  if (max <= 0) return "";
  let end = max - 1;
  if (end > 0) {
    const c = s.charCodeAt(end - 1);
    if (c >= 0xd800 && c <= 0xdbff) end -= 1;
  }
  return s.slice(0, end) + ELLIPSIS;
}

const START = "\x10";
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const nonEmpty = (s) => (typeof s === "string" && s.length > 0 ? s : null);

/** Arrondi « demi vers le haut » : floor(x + 0,5), le même dans les trois compagnons (Kotlin et Swift arrondissent
 *  autrement les demis négatifs). */
export const roundHalfUp = (x) => Math.floor(x + 0.5);

/** °C → kelvins entiers (trame weather) : la montre retire 273,15 et retombe sur le degré arrondi. */
export function kelvin(celsius) {
  return roundHalfUp(celsius) + 273;
}

/** Code météo WMO (Open-Meteo) → code OpenWeatherMap (lu par la montre) ; inconnu : 803 (nuageux). */
export function wmoToOwm(code) {
  if (code === 0) return 800;
  if (code === 1 || code === 2) return 801;
  if (code === 3) return 804;
  if (code === 45 || code === 48) return 741;
  if (code >= 51 && code <= 57) return 300;
  if (code >= 61 && code <= 67) return 500;
  if (code >= 80 && code <= 82) return 521;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 600;
  if (code >= 95 && code <= 99) return 211;
  return 803;
}

/** GB({"t":…,…}) ; un champ null ou undefined est omis. Valeurs : chaîne, entier (number ou bigint), booléen. */
function gb(type, fields) {
  let b = START + 'GB({"t":' + quote(type);
  for (const [k, v] of fields) {
    if (v === null || v === undefined) continue;
    b += "," + quote(k) + ":";
    if (typeof v === "string") b += quote(v);
    else if (typeof v === "boolean") b += v ? "true" : "false";
    else if (typeof v === "bigint") b += v.toString();
    else b += String(Math.trunc(v));
  }
  return b + "})\n";
}

/** Base64 standard d'octets (Uint8Array ou tableau), sans dépendre de Buffer ni de btoa. */
export function base64(bytes, from = 0, len = bytes.length - from) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  const end = from + len;
  let i = from;
  for (; i + 2 < end; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += A[(n >> 18) & 63] + A[(n >> 12) & 63] + A[(n >> 6) & 63] + A[n & 63];
  }
  if (i < end) {
    const rest = end - i;
    const n = (bytes[i] << 16) | ((rest > 1 ? bytes[i + 1] : 0) << 8);
    out += A[(n >> 18) & 63] + A[(n >> 12) & 63] + (rest > 1 ? A[(n >> 6) & 63] : "=") + "=";
  }
  return out;
}

/** Trames téléphone → montre, identiques à PhoneToWatch.kt et PhoneToWatch.swift. */
export const PhoneToWatch = Object.freeze({
  // Bornes en unités UTF-16, avant échappement : la ligne reste sous 2 048 octets.
  maxApp: 24,
  maxTitle: 48,
  maxBody: 200,
  maxName: 48,
  maxTrack: 64,
  maxPlace: 24,
  /** Octets bruts au plus par bloc d'un paquet (la ligne base64 reste sous 2 048 octets). */
  packChunk: 1024,

  /**
   * Décalage en heures, en écriture décimale simple (5.5, -3.75, 1) : la montre le relit par strtod. Six décimales
   * au plus, arrondi « demi vers l'extérieur », zéros finaux retirés (BigDecimal de Kotlin).
   */
  tzHours(minutes) {
    const num = BigInt(Math.trunc(minutes)) * 1000000n;
    let q = num / 60n;
    const r = num % 60n;
    const absR = r < 0n ? -r : r;
    if (absR * 2n >= 60n) q += num < 0n ? -1n : 1n;
    const neg = q < 0n;
    const a = neg ? -q : q;
    const whole = a / 1000000n;
    let frac = (a % 1000000n).toString().padStart(6, "0").replace(/0+$/, "");
    const body = frac.length === 0 ? whole.toString() : `${whole}.${frac}`;
    return neg ? "-" + body : body;
  },

  setTime(epochSeconds, tzOffsetMinutes) {
    return `${START}setTime(${Math.trunc(epochSeconds)});E.setTimeZone(${this.tzHours(tzOffsetMinutes)});\n`;
  },

  notify(id, app, title, body, sender = null) {
    return gb("notify", [
      ["id", id],
      ["src", clip(app, this.maxApp)],
      ["title", clip(title, this.maxTitle)],
      ["body", clip(body, this.maxBody)],
      ["sender", nonEmpty(sender) && clip(sender, this.maxName)],
    ]);
  },

  notifyRemove(id) {
    return gb("notify-", [["id", id]]);
  },

  /** cmd : "incoming", "outgoing", "start" ou "end". */
  call(cmd, name, number) {
    return gb("call", [
      ["cmd", cmd],
      ["name", nonEmpty(name) && clip(name, this.maxName)],
      ["number", nonEmpty(number) && clip(number, this.maxName)],
    ]);
  },

  musicInfo(artist, album, track, durationS) {
    return gb("musicinfo", [
      ["artist", clip(artist ?? "", this.maxName)],
      ["album", nonEmpty(album) && clip(album, this.maxName)],
      ["track", clip(track ?? "", this.maxTrack)],
      ["dur", typeof durationS === "number" && durationS > 0 ? durationS : null],
    ]);
  },

  musicState(playing, positionS) {
    return gb("musicstate", [["state", playing ? "play" : "pause"], ["position", Math.max(0, positionS)]]);
  },

  /** Trouver ma montre : la montre sonne tant que n vaut true. */
  find(on) {
    return gb("find", [["n", !!on]]);
  },

  vibrate() {
    return gb("vibrate", [["n", 1]]);
  },

  /**
   * Météo (trame weather de Gadgetbridge, lue par gb_proto.cpp) : températures en °C (kelvins entiers sur le fil),
   * humidité et probabilité de pluie en %, code WMO, vent en km/h, lieu. Un argument null est omis ; seule la
   * température actuelle est obligatoire.
   */
  weather(tempC, hiC, loC, humidity, rainPct, wmoCode, windKmh, place) {
    const opt = (v, f) => (typeof v === "number" && Number.isFinite(v) ? f(v) : null);
    const pct = (v) => clamp(roundHalfUp(v), 0, 100);
    return gb("weather", [
      ["temp", kelvin(tempC)],
      ["hi", opt(hiC, kelvin)],
      ["lo", opt(loC, kelvin)],
      ["hum", opt(humidity, pct)],
      ["rain", opt(rainPct, pct)],
      ["code", opt(wmoCode, wmoToOwm)],
      ["wind", opt(windKmh, (w) => Math.max(0, roundHalfUp(w)))],
      ["loc", nonEmpty(place) && clip(place, this.maxPlace)],
    ]);
  },

  // --- Messages propres à Kūbe (gb_proto.cpp) ---

  /** Batterie du téléphone (kubeBattery), affichée par la montre. */
  phoneBattery(percent, charging) {
    return gb("kubeBattery", [["bat", clamp(Math.round(percent), 0, 100)], ["chg", !!charging]]);
  },

  /** La sonnerie « Trouver mon téléphone » a été coupée sur le téléphone (kubeFindPhone). */
  findPhoneEnded() {
    return gb("kubeFindPhone", [["n", false]]);
  },

  // --- Paquets du magasin (kubePack) : envoi par blocs avec reprise, voir pack_transfer.js ---

  packBegin(id, kind, versionCode, size, sha256) {
    return gb("kubePack", [
      ["op", "begin"], ["id", id], ["kind", kind], ["vc", versionCode], ["size", size], ["sha256", sha256],
    ]);
  },

  /** Bloc de `len` octets de `data` à partir de `from`, envoyé à l'offset `offset` du paquet. */
  packData(offset, data, from = 0, len = data.length - from) {
    if (len < 0 || len > this.packChunk) throw new RangeError(`bloc trop gros : ${len}`);
    return gb("kubePack", [["op", "data"], ["o", offset], ["d", base64(data, from, len)]]);
  },

  packEnd() {
    return gb("kubePack", [["op", "end"]]);
  },

  packAbort() {
    return gb("kubePack", [["op", "abort"]]);
  },

  packList() {
    return gb("kubePack", [["op", "list"]]);
  },
});

// --- Montre → téléphone ----------------------------------------------------------------------------------------

/** Commandes de musique de la montre (svc::GbMusic, même ordre). */
export const MUSIC_COMMANDS = Object.freeze(["play", "pause", "playpause", "next", "previous", "volumeup", "volumedown"]);
/** Humeurs du Kūbeling (Mood du firmware). */
export const MOODS = Object.freeze(["happy", "ok", "sad", "sick", "sleeping"]);
/** Éléments d'un Kūbeling (Element du firmware, même ordre) et leur couleur de base dans les compagnons. */
export const ELEMENTS = Object.freeze({
  maree: 0x2fa8e0, echo: 0x9b7bff, braise: 0xff7a3d, givre: 0x7fd8f0, seve: 0x5cc96b, prisme: 0xf06ac8,
});
/** Codes d'erreur d'un transfert de paquet (`{"t":"kubePack","st":"err","e":…}`) ; un autre code vaut "unknown". */
export const PACK_ERRORS = Object.freeze(["proto", "id", "size", "space", "sha", "io", "busy"]);

const SPECIES_RE = /^[a-z0-9_-]{0,31}$/;

function str(m, k) {
  const v = m[k];
  if (v === undefined || v === null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return "";
}

/** Entier lu comme en Swift et en Kotlin : un nombre décimal est tronqué ; autre chose : null. */
function int(m, k) {
  const v = m[k];
  if (typeof v !== "number" || Number.isNaN(v)) return null;
  return Math.trunc(v);
}

function flag(m, k) {
  const v = m[k];
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") return v === "true" || v === "1";
  return false;
}

const unknown = (t) => ({ type: "unknown", t });

/**
 * Lit une ligne de la montre. Rend null si ce n'est pas un objet JSON avec un « t » texte, sinon un objet
 * `{ type, … }` (mêmes cas que WatchMessage.kt et WatchMessage.swift, voir companion/vectors/protocol.json).
 */
export function parseWatchLine(line) {
  let m;
  try {
    m = JSON.parse(line);
  } catch {
    return null;
  }
  if (m === null || typeof m !== "object" || Array.isArray(m) || typeof m.t !== "string") return null;
  const t = m.t;
  switch (t) {
    case "ver":
      return { type: "version", firmware: str(m, "fw"), hardware: str(m, "hw") };
    case "status": {
      const b = int(m, "bat");
      if (b === null) return unknown(t);
      return { type: "status", batteryPct: clamp(b, 0, 100), charging: flag(m, "chg") };
    }
    case "act":   // stp : pas depuis l'envoi précédent ; tot : total du jour (montres récentes), sinon null
      return { type: "activity", steps: int(m, "stp") ?? 0, total: int(m, "tot") };
    case "notify": {
      const id = int(m, "id");
      if (id === null) return unknown(t);
      return { type: "notificationAction", id, action: str(m, "n") };
    }
    case "music":
      return typeof m.n === "string" && MUSIC_COMMANDS.includes(m.n) ? { type: "music", command: m.n } : unknown(t);
    case "call":
      if (m.n === "ACCEPT") return { type: "callAction", accept: true };
      if (m.n === "REJECT") return { type: "callAction", accept: false };
      return unknown(t);
    case "findPhone":
      return { type: "findPhone", on: flag(m, "n") };
    case "kubeFindWatch":
      return flag(m, "n") ? unknown(t) : { type: "findWatchEnded" };
    case "kubeTheme": {
      const id = str(m, "id");
      if (id === "") return unknown(t);
      return { type: "theme", id, accent: Math.max(0, int(m, "accent") ?? 0) };
    }
    case "kubeLing": {
      const name = str(m, "name");
      if (flag(m, "none") || name === "") return { type: "kubelingNone" };
      const pct = (k) => clamp(int(m, k) ?? 0, 0, 100);
      const sp = str(m, "sp");
      const stage = typeof m.stage === "number" ? Math.trunc(m.stage) : 0;
      return {
        type: "kubeling",
        name,
        level: Math.max(0, int(m, "lvl") ?? 0),
        hunger: pct("hunger"),
        joy: pct("joy"),
        energy: pct("energy"),
        hygiene: pct("hygiene"),
        mood: typeof m.mood === "string" && MOODS.includes(m.mood) ? m.mood : "ok",
        species: SPECIES_RE.test(sp) ? sp : "",
        stage: stage >= 1 && stage <= 3 ? stage : 0,
        element: typeof m.el === "string" && Object.hasOwn(ELEMENTS, m.el) ? m.el : null,
      };
    }
    case "kubePack":
      switch (m.st) {
        case "ack":
          return Number.isInteger(m.o) && m.o >= 0 ? { type: "packAck", offset: m.o } : unknown(t);
        case "done": {
          const id = str(m, "id");
          return id === "" ? unknown(t) : { type: "packDone", id };
        }
        case "err": {
          const e = str(m, "e");
          return { type: "packError", error: PACK_ERRORS.includes(e) ? e : "unknown", code: e };
        }
        case "have": {
          const installed = {};
          for (const item of str(m, "ids").split(",")) {
            const at = item.indexOf("@");
            const id = (at >= 0 ? item.slice(0, at) : item).trim();
            if (id === "") continue;
            let vc = 0;
            if (at >= 0) {
              const raw = item.slice(at + 1).trim();
              if (/^[+-]?\d+$/.test(raw)) {
                const n = Number(raw);
                vc = n >= 0 ? n : 0;
              }
            }
            installed[id] = vc;
          }
          return { type: "packHave", installed, sd: m.sd !== undefined ? flag(m, "sd") : null };
        }
        default:
          return unknown(t);
      }
    default:
      return unknown(t);
  }
}

// --- Outils du lien -------------------------------------------------------------------------------------------

/**
 * Assemble les lignes reçues sur la caractéristique TX : les notifications BLE coupent les lignes n'importe où (même
 * au milieu d'un caractère UTF-8). \r, \x03 et \x10 sont ignorés ; une ligne vide n'est pas rendue ; une ligne de
 * plus de `maxLine` octets est jetée jusqu'au \n suivant.
 */
export class LineAssembler {
  constructor(maxLine = 4096) {
    this.maxLine = maxLine;
    this.buf = [];
    this.overflow = false;
    this.dropped = 0;
    this.decoder = new TextDecoder("utf-8");
  }

  /** `bytes` : Uint8Array, tableau d'octets ou DataView. Rend les lignes complètes. */
  feed(bytes) {
    const src = bytes instanceof DataView ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) : bytes;
    const out = [];
    for (const c of src) {
      if (c === 0x03 || c === 0x10 || c === 0x0d) continue;
      if (c === 0x0a) {
        if (this.overflow) this.dropped += 1;
        else if (this.buf.length > 0) out.push(this.decoder.decode(new Uint8Array(this.buf)));
        this.buf = [];
        this.overflow = false;
        continue;
      }
      if (this.overflow) continue;
      if (this.buf.length >= this.maxLine) {
        this.overflow = true;
        this.buf = [];
        continue;
      }
      this.buf.push(c);
    }
    return out;
  }

  reset() {
    this.buf = [];
    this.overflow = false;
  }
}

/** Découpe des écritures sur la caractéristique RX. */
export const Chunker = Object.freeze({
  /** Charge utile d'une écriture pour un MTU négocié (MTU − 3, bornée à [20, 512]). */
  payloadSize(mtu) {
    return Math.min(512, Math.max(20, mtu - 3));
  },
  splitByMtu(data, mtu) {
    return this.split(data, this.payloadSize(mtu));
  },
  /** Morceaux de `payload` octets au plus. */
  split(data, payload) {
    const n = Math.max(1, payload);
    const parts = [];
    for (let i = 0; i < data.length; i += n) parts.push(data.slice(i, Math.min(i + n, data.length)));
    return parts;
  },
});

/** Octets ASCII d'une trame (les trames téléphone → montre sont toujours en ASCII). */
export function asciiBytes(line) {
  const out = new Uint8Array(line.length);
  for (let i = 0; i < line.length; i++) out[i] = line.charCodeAt(i) & 0x7f;
  return out;
}

/**
 * Batterie du téléphone pour la montre : une trame à chaque changement de niveau ou de charge, et de nouveau après
 * une reconnexion (`reset`) ou un envoi raté (`notSent`).
 */
export class BatteryReporter {
  constructor() {
    this.last = null;
  }

  update(percent, charging) {
    const p = clamp(Math.round(percent), 0, 100);
    const c = !!charging;
    if (this.last && this.last[0] === p && this.last[1] === c) return null;
    this.last = [p, c];
    return PhoneToWatch.phoneBattery(p, c);
  }

  reset() {
    this.last = null;
  }

  notSent() {
    this.reset();
  }
}

/** Comparaison de versions numérique, composant par composant (Version.kt) : -1, 0 ou 1. Suffixes ignorés. */
export function compareVersions(a, b) {
  const parts = (v) =>
    v.split("-")[0].split(".").map((seg) => {
      const m = /^\d*/.exec(seg)[0];
      return m === "" ? 0 : Number(m);
    });
  const pa = parts(a);
  const pb = parts(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}
