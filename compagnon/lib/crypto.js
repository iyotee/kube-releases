// Empreintes et signatures du compagnon web : SHA-256 et SHA-512 par WebCrypto, Ed25519 par WebCrypto s'il le
// connaît, sinon par ed25519.js (JavaScript pur). Mêmes refus que KubeLink (Crypto.swift) et Ed25519.kt : clé dont
// y ≥ p, signature dont S ≥ L (encodages non canoniques, RFC 8032 § 5.1.7), tailles fausses.
import { verifyPure, GROUP_ORDER, FIELD_PRIME } from "./ed25519.js";

const subtle = () => {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new Error("WebCrypto indisponible (page servie hors HTTPS ?)");
  return s;
};

export function hex(bytes) {
  let s = "";
  for (const b of bytes) s += (b < 16 ? "0" : "") + b.toString(16);
  return s;
}

/** Octets d'une écriture hexadécimale (majuscules acceptées) ; null si longueur impaire ou chiffre faux. */
export function unhex(s) {
  if (typeof s !== "string" || s.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(s)) return null;
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.slice(2 * i, 2 * i + 2), 16);
  return out;
}

const u8 = (b) => (b instanceof Uint8Array ? b : new Uint8Array(b));

/** SHA-256 en hexadécimal minuscule (promesse). */
export async function sha256Hex(bytes) {
  return hex(new Uint8Array(await subtle().digest("SHA-256", u8(bytes))));
}

export async function sha512(bytes) {
  return new Uint8Array(await subtle().digest("SHA-512", u8(bytes)));
}

function leToBig(bytes) {
  let r = 0n;
  for (let i = bytes.length - 1; i >= 0; i--) r = (r << 8n) | BigInt(bytes[i]);
  return r;
}

// Clé de la RFC 8032 (test 1) : sert à savoir si WebCrypto connaît Ed25519.
const PROBE_KEY = unhex("d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a");
let nativeSupport = null;

/** Vrai si WebCrypto vérifie Ed25519 (Chrome 137+, Safari 17+, Firefox 129+, Node 20+). Mis en cache. */
export async function nativeEd25519() {
  if (nativeSupport === null) {
    try {
      await subtle().importKey("raw", PROBE_KEY, { name: "Ed25519" }, false, ["verify"]);
      nativeSupport = true;
    } catch {
      nativeSupport = false;
    }
  }
  return nativeSupport;
}

/**
 * Vérifie une signature Ed25519. `mode` : "auto" (WebCrypto si possible, sinon JavaScript pur), "native" ou "pure"
 * (pour les tests). Rend une promesse de booléen ; ne lève jamais pour une donnée fausse.
 */
export async function verifyEd25519(publicKey, message, signature, mode = "auto") {
  const pub = u8(publicKey);
  const msg = u8(message);
  const sig = u8(signature);
  if (pub.length !== 32 || sig.length !== 64) return false;
  const y = Uint8Array.from(pub);
  y[31] &= 0x7f;
  if (leToBig(y) >= FIELD_PRIME) return false;
  if (leToBig(sig.subarray(32, 64)) >= GROUP_ORDER) return false;
  const useNative = mode === "native" || (mode === "auto" && (await nativeEd25519()));
  if (useNative) {
    try {
      const key = await subtle().importKey("raw", pub, { name: "Ed25519" }, false, ["verify"]);
      return await subtle().verify({ name: "Ed25519" }, key, sig, msg);
    } catch {
      return false;   // clé hors de la courbe, par exemple
    }
  }
  return verifyPure(pub, msg, sig, sha512);
}
