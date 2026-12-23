// Vérification Ed25519 (RFC 8032, § 5.1.7) en JavaScript pur, avec BigInt : secours pour les navigateurs dont
// WebCrypto ne connaît pas encore Ed25519. Écrite pour Kūbe (licence MIT du projet), sans bibliothèque. Vérification
// sans cofacteur : [S]B − [k]A doit s'écrire exactement comme R (encodage canonique), S < L et la clé doit être un
// point valide d'ordonnée canonique (y < p). Testée avec les vecteurs de la RFC 8032 (companion/vectors).
//
// Ce code ne sert qu'à vérifier des signatures publiques : il ne manipule aucun secret, le temps constant n'est
// donc pas nécessaire.

const P = 2n ** 255n - 19n;
const L = 2n ** 252n + 27742317777372353535851937790883648493n;
const D = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;
const D2 = (2n * D) % P;
const SQRT_M1 = 19681161376707505956807079304988542015446066515923890162744021073123829784752n;
const BX = 15112221349535400772501151409588531511454012693041857206046113283949847762202n;
const BY = 46316835694926478169428394003475163141307993866256225615783033603165251855960n;
const BASE = [BX, BY, 1n, (BX * BY) % P];
const ZERO = [0n, 1n, 1n, 0n];

const mod = (a) => {
  const r = a % P;
  return r >= 0n ? r : r + P;
};

function pow(b, e) {
  let r = 1n;
  let x = mod(b);
  while (e > 0n) {
    if (e & 1n) r = (r * x) % P;
    x = (x * x) % P;
    e >>= 1n;
  }
  return r;
}

const inv = (a) => pow(a, P - 2n);

/** Addition en coordonnées étendues (a = −1), formule unifiée : sert aussi au doublement. */
function add(p, q) {
  const [x1, y1, z1, t1] = p;
  const [x2, y2, z2, t2] = q;
  const a = mod((y1 - x1) * (y2 - x2));
  const b = mod((y1 + x1) * (y2 + x2));
  const c = mod(t1 * D2 % P * t2);
  const d = mod(z1 * 2n * z2);
  const e = mod(b - a);
  const f = mod(d - c);
  const g = mod(d + c);
  const h = mod(b + a);
  return [(e * f) % P, (g * h) % P, (f * g) % P, (e * h) % P];
}

function mul(s, p) {
  let q = ZERO;
  for (let i = BigInt(s.toString(2).length) - 1n; i >= 0n; i--) {
    q = add(q, q);
    if ((s >> i) & 1n) q = add(q, p);
  }
  return q;
}

function leToBig(bytes) {
  let r = 0n;
  for (let i = bytes.length - 1; i >= 0; i--) r = (r << 8n) | BigInt(bytes[i]);
  return r;
}

function encode(p) {
  const zi = inv(p[2]);
  const x = (p[0] * zi) % P;
  let y = (p[1] * zi) % P;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = Number(y & 0xffn);
    y >>= 8n;
  }
  if (x & 1n) out[31] |= 0x80;
  return out;
}

/** Point d'une clé publique de 32 octets, ou null (y ≥ p, pas sur la courbe, x nul avec bit de signe). */
function decode(bytes) {
  const b = Uint8Array.from(bytes);
  const sign = (b[31] >> 7) & 1;
  b[31] &= 0x7f;
  const y = leToBig(b);
  if (y >= P) return null;
  const y2 = (y * y) % P;
  const u = mod(y2 - 1n);
  const v = mod(D * y2 + 1n);
  const v3 = (v * v % P) * v % P;
  const v7 = (v3 * v3 % P) * v % P;
  let x = (u * v3 % P) * pow(u * v7 % P, (P - 5n) / 8n) % P;
  const vx2 = (v * x % P) * x % P;
  if (vx2 !== u) {
    if (vx2 === mod(-u)) x = (x * SQRT_M1) % P;
    else return null;
  }
  if (x === 0n && sign === 1) return null;
  if (Number(x & 1n) !== sign) x = P - x;
  return [x, y, 1n, (x * y) % P];
}

/**
 * Vérifie `signature` (64 octets) de `message` par `publicKey` (32 octets). `sha512` : fonction asynchrone qui rend
 * le SHA-512 d'un Uint8Array (WebCrypto). Rend une promesse de booléen.
 */
export async function verifyPure(publicKey, message, signature, sha512) {
  if (publicKey.length !== 32 || signature.length !== 64) return false;
  const a = decode(publicKey);
  if (a === null) return false;
  const s = leToBig(signature.subarray(32, 64));
  if (s >= L) return false;
  const r = signature.subarray(0, 32);
  const buf = new Uint8Array(64 + message.length);
  buf.set(r, 0);
  buf.set(publicKey, 32);
  buf.set(message, 64);
  const k = leToBig(await sha512(buf)) % L;
  const negA = [mod(-a[0]), a[1], a[2], mod(-a[3])];
  const q = add(mul(s, BASE), mul(k, negA));
  const enc = encode(q);
  for (let i = 0; i < 32; i++) if (enc[i] !== r[i]) return false;
  return true;
}

/** Ordre du groupe et nombre premier, en petit-boutiste (contrôles d'encodage canonique, comme KubeLink). */
export const GROUP_ORDER = L;
export const FIELD_PRIME = P;
