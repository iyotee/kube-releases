// Magasin de packs signés : lecture de l'index (mêmes règles que StoreIndexReader de l'app Android, StoreIndex.swift
// de KubeLink et src/services/packs/logic/pack_format.cpp de la montre) et décision par pack (packs::decide).
//
// Enveloppe de 32 Kio au plus : {"format":1,"key_id":"<16 hex>","sig":"<128 hex>","manifest":"<texte JSON>"}.
// Ordre des contrôles : taille, enveloppe, clé présente, key_id, signature Ed25519 sur les octets UTF-8 exacts de
// `manifest`, puis index (format 1, product « kube-store », 64 packs au plus). Une entrée invalide est écartée seule.
import { sha256Hex, unhex, verifyEd25519 } from "./crypto.js";

export const STORE_URL = "https://raw.githubusercontent.com/iyotee/kube-releases/main/packs/index.json";
export const MAX_BYTES = 32 * 1024;
export const MAX_PACK_SIZE = 64 * 1024 * 1024;
export const MAX_PACKS = 64;
export const MAX_VERSION_CODE = 999999;

const ID_RE = /^[a-z][a-z0-9_]*(\.[a-z0-9][a-z0-9_-]*){1,3}$/;
const ID_MAX = 47;
const KIND_RE = /^[a-z][a-z0-9-]{1,22}$/;
const VERSION_RE = /^([0-9]{1,3})\.([0-9]{1,2})\.([0-9]{1,2})$/;
const SHA_RE = /^[0-9a-f]{64}$/;
const HEX16_RE = /^[0-9a-f]{16}$/;
const HEX128_RE = /^[0-9a-fA-F]{128}$/;
const OS_VERSION_RE = /^v?([0-9]{1,3})\.([0-9]{1,2})\.([0-9]{1,2})(?:[-+ ].*)?$/;

/** Causes d'échec de la lecture de l'index : noKey, badEnvelope, keyMismatch, badSignature, badIndex. */
export const StoreError = Object.freeze({
  noKey: "noKey", badEnvelope: "badEnvelope", keyMismatch: "keyMismatch", badSignature: "badSignature",
  badIndex: "badIndex",
});

const code = (g) => Number(g[1]) * 10000 + Number(g[2]) * 100 + Number(g[3]);
const utf8 = (s) => new TextEncoder().encode(s);

/** Code de version de Kūbe OS (« 0.9.4 » → 904, « v1.2.3-dev » → 10203) ; null si illisible. */
export function osCode(firmware) {
  if (typeof firmware !== "string") return null;
  const g = OS_VERSION_RE.exec(firmware.trim());
  return g ? code(g) : null;
}

/** version_code de « X.Y.Z » (X·10000 + Y·100 + Z) ; null si la version est mal écrite. */
export function versionCodeOf(version) {
  const g = typeof version === "string" ? VERSION_RE.exec(version) : null;
  return g ? code(g) : null;
}

/** 16 premiers chiffres hex (minuscules) du SHA-256 de la clé publique brute (promesse). */
export async function keyId(publicKey) {
  return (await sha256Hex(publicKey)).slice(0, 16);
}

/** Vrai si la clé est utilisable (32 octets, pas la clé nulle de release_key.h). */
export function hasKey(publicKey) {
  return !!publicKey && publicKey.length === 32 && publicKey.some((b) => b !== 0);
}

/** Clé publique depuis son écriture hexadécimale (config.json) ; null si vide ou mal formée. */
export function keyFromHex(h) {
  return typeof h === "string" && h.length === 64 ? unhex(h) : null;
}

export function isHttps(url) {
  return typeof url === "string" && url.startsWith("https://") && url.length > "https://".length;
}

/** Espaces de part et d'autre, puis marque d'ordre des octets en tête. */
function stripBom(s) {
  const t = s.trim();
  return t.startsWith("\uFEFF") ? t.slice(1) : t;
}

function parseJson(text) {
  try {
    return JSON.parse(stripBom(text));
  } catch {
    return undefined;
  }
}

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/** Textes par langue ; valeurs non textuelles ou vides ignorées. */
function texts(v) {
  const out = {};
  if (!isObject(v)) return out;
  for (const [k, t] of Object.entries(v)) {
    if (typeof t === "string" && t.trim() !== "") out[k] = t.trim();
  }
  return out;
}

/** Texte dans la langue demandée (« in » accepté pour l'indonésien), sinon en français ; undefined sinon. */
export function pick(m, language) {
  const lang = language === "in" ? "id" : language;
  return m[lang] ?? m.fr;
}

/** Nom d'un pack dans une langue (son id s'il n'a pas de nom). */
export const packName = (p, lang) => pick(p.names, lang) ?? p.id;
/** Description d'un pack dans une langue ("" si aucune). */
export const packDescription = (p, lang) => pick(p.descriptions, lang) ?? "";

function entry(item) {
  if (!isObject(item)) return null;
  const { id, kind, version } = item;
  if (typeof id !== "string" || id.length > ID_MAX || !ID_RE.test(id)) return null;
  if (typeof kind !== "string" || !KIND_RE.test(kind)) return null;
  if (typeof version !== "string") return null;
  const vc = item.version_code;
  if (!Number.isInteger(vc) || vc < 1 || vc > MAX_VERSION_CODE || versionCodeOf(version) !== vc) return null;
  const size = item.size;
  if (!Number.isInteger(size) || size < 1 || size > MAX_PACK_SIZE) return null;
  if (typeof item.sha256 !== "string" || !SHA_RE.test(item.sha256)) return null;
  const url = item.url;
  if (!isHttps(url) || url.length >= 256 || /[\x00-\x20"\\]/.test(url)) return null;
  let minOsCode = 0;
  if (item.min_os_code !== undefined) {
    if (!Number.isInteger(item.min_os_code) || item.min_os_code < 0) return null;
    minOsCode = item.min_os_code;
  }
  const names = texts(item.names);
  if (names.fr === undefined) return null;
  return {
    id, kind, version, versionCode: vc, size, sha256: item.sha256, url, minOsCode, names,
    descriptions: texts(item.desc), requiresSd: item.requires_sd === true,
  };
}

/** Lit le texte de l'index (déjà vérifié) ; null si illisible ou d'un format inconnu. */
export function parseIndex(text) {
  const root = parseJson(text);
  if (!isObject(root) || root.format !== 1 || root.product !== "kube-store") return null;
  if (!Array.isArray(root.packs) || root.packs.length > MAX_PACKS) return null;
  const packs = [];
  const seen = new Set();
  let rejected = 0;
  for (const item of root.packs) {
    const p = entry(item);
    if (p && !seen.has(p.id)) {
      seen.add(p.id);
      packs.push(p);
    } else {
      rejected += 1;
    }
  }
  return { published: typeof root.published === "string" ? root.published : "", packs, rejected };
}

/**
 * Vérifie l'enveloppe et rend `{ ok: index }` ou `{ error: StoreError.* }` (promesse). `publicKey` : Uint8Array de
 * 32 octets ou null. `mode` : mode de vérification Ed25519 (voir crypto.js).
 */
export async function readStore(envelopeText, publicKey, mode = "auto") {
  if (!hasKey(publicKey)) return { error: StoreError.noKey };
  if (utf8(envelopeText).length > MAX_BYTES) return { error: StoreError.badEnvelope };
  const env = parseJson(envelopeText);
  if (!isObject(env) || env.format !== 1) return { error: StoreError.badEnvelope };
  const { key_id: kid, sig, manifest } = env;
  if (typeof kid !== "string" || typeof sig !== "string" || typeof manifest !== "string") {
    return { error: StoreError.badEnvelope };
  }
  if (!HEX128_RE.test(sig) || !HEX16_RE.test(kid.toLowerCase())) return { error: StoreError.badEnvelope };
  if (kid.toLowerCase() !== (await keyId(publicKey))) return { error: StoreError.keyMismatch };
  if (!(await verifyEd25519(publicKey, utf8(manifest), unhex(sig), mode))) return { error: StoreError.badSignature };
  const index = parseIndex(manifest);
  return index ? { ok: index } : { error: StoreError.badIndex };
}

/** Utilisable par une montre de code `os` ; code inconnu (null) : la montre jugera. */
export const runsOn = (p, os) => (os === null || os === undefined ? true : p.minOsCode <= os);

/**
 * Ce que le magasin propose pour un pack, dans l'ordre de packs::decide : Kūbe OS trop ancien, à jour, microSD,
 * puis mise à jour ou installation. Rend `{ offer, sdWarning }`, offer ∈ install, update, upToDate, needsNewerOS,
 * needsSd.
 * - `installedCode` : version_code installé (réponse have), null si absent, 0 si version inconnue ;
 * - `os` : code de Kūbe OS de la montre, null si inconnu (on laisse passer) ;
 * - `sdMounted` : microSD montée, null si inconnu (on propose, avec un avertissement).
 */
export function decideOffer(p, installedCode, os, sdMounted) {
  const none = installedCode === null || installedCode === undefined;
  if (os !== null && os !== undefined && p.minOsCode > os) return { offer: "needsNewerOS", sdWarning: false };
  if (!none && installedCode !== 0 && installedCode >= p.versionCode) return { offer: "upToDate", sdWarning: false };
  if (p.requiresSd && sdMounted === false) return { offer: "needsSd", sdWarning: false };
  return { offer: none ? "install" : "update", sdWarning: p.requiresSd && (sdMounted === null || sdMounted === undefined) };
}

export const canSend = (offer) => offer === "install" || offer === "update";
