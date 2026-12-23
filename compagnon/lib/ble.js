// Lien Web Bluetooth avec la montre : service UART Nordic (RX écrit par la page, TX notifié par la montre). Mince
// couche au-dessus de navigator.bluetooth ; toute la logique testable est dans protocol.js et session.js.
//
// - Choix : requestDevice, filtré par le nom « Kūbe » (dans la réponse au scan ; « Kube » et l'ancien
//   « Bangle.js Kube » aussi) ou par le service UART Nordic (dans l'annonce en mode Android, dans la réponse au scan
//   en mode iPhone) : NordicUart.requestFilters() ; le service doit être déclaré dans optionalServices.
// - Appairage : la montre demande le chiffrement dès la connexion (mode sécurisé) ; le système ou le navigateur
//   demande alors le code à 6 chiffres. L'abonnement à TX exige un lien chiffré : il est retenté le temps de
//   l'appairage.
// - Écriture : avec réponse, par morceaux de 180 octets (une seule écriture si le MTU négocié par le système
//   le permet, sinon écriture longue faite par le système) ; une seule opération GATT à la fois.
// - Reconnexion : tant que la page est ouverte, avec un délai croissant ; navigator.bluetooth.getDevices() permet de
//   retrouver la montre après un rechargement quand le navigateur le prend en charge.
import { LineAssembler, NordicUart, asciiBytes, Chunker } from "./protocol.js";

const WRITE_CHUNK = 180;
const SUBSCRIBE_TRIES = 6;
const RETRY_DELAYS_MS = [1000, 2000, 4000, 8000, 15000, 30000];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class WatchLink {
  /** handlers : { onState(state), onReady(), onLost(), onLine(line), onError(kind, err) } */
  constructor(handlers, storage = globalThis.localStorage) {
    this.h = handlers;
    this.storage = storage;
    this.device = null;
    this.rx = null;
    this.tx = null;
    this.state = "idle";       // idle, choosing, connecting, ready, lost
    this.lines = new LineAssembler();
    this.queue = Promise.resolve();
    this.wanted = false;       // la page veut rester connectée (pas de déconnexion demandée)
    this.retry = 0;
    this.retryTimer = null;
    this.onValue = (e) => {
      for (const l of this.lines.feed(e.target.value)) this.h.onLine?.(l);
    };
    this.onGone = () => this.#lost();
  }

  get deviceName() {
    return this.device?.name ?? "";
  }

  get rememberedId() {
    return this.storage?.getItem("kube.compagnon.device") ?? null;
  }

  #setState(s) {
    if (this.state === s) return;
    this.state = s;
    this.h.onState?.(s);
  }

  /** Fenêtre de choix du navigateur (doit suivre un geste : clic). */
  async choose() {
    this.#setState("choosing");
    let device;
    try {
      device = await navigator.bluetooth.requestDevice({
        filters: NordicUart.requestFilters(),
        optionalServices: [NordicUart.service],
      });
    } catch (e) {
      this.#setState(this.device ? "lost" : "idle");
      this.h.onError?.(e?.name === "NotFoundError" ? "cancelled" : "error", e);
      return false;
    }
    this.#adopt(device);
    return this.connect();
  }

  /** Montre déjà permise à cette page (après un rechargement), si le navigateur sait la retrouver. */
  async restore() {
    const id = this.rememberedId;
    if (!id || typeof navigator.bluetooth?.getDevices !== "function") return false;
    let devices = [];
    try {
      devices = await navigator.bluetooth.getDevices();
    } catch {
      return false;
    }
    const d = devices.find((x) => x.id === id);
    if (!d) return false;
    this.#adopt(d);
    return this.connect();
  }

  #adopt(device) {
    if (this.device && this.device !== device) this.device.removeEventListener("gattserverdisconnected", this.onGone);
    this.device = device;
    device.addEventListener("gattserverdisconnected", this.onGone);
    this.storage?.setItem("kube.compagnon.device", device.id);
  }

  async connect() {
    if (!this.device) return false;
    this.wanted = true;
    clearTimeout(this.retryTimer);
    this.#setState("connecting");
    try {
      const server = await this.device.gatt.connect();
      const svc = await server.getPrimaryService(NordicUart.service);
      this.rx = await svc.getCharacteristic(NordicUart.rx);
      this.tx = await svc.getCharacteristic(NordicUart.tx);
      this.tx.removeEventListener("characteristicvaluechanged", this.onValue);
      this.tx.addEventListener("characteristicvaluechanged", this.onValue);
      await this.#subscribe();
    } catch (e) {
      this.h.onError?.(classify(e), e);
      this.#lost();
      return false;
    }
    this.lines.reset();
    this.queue = Promise.resolve();
    this.retry = 0;
    this.#setState("ready");
    this.h.onReady?.();
    return true;
  }

  /** Abonnement à TX, retenté pendant l'appairage (lien pas encore chiffré : refus d'authentification). */
  async #subscribe() {
    let last;
    for (let i = 0; i < SUBSCRIBE_TRIES; i++) {
      try {
        await this.tx.startNotifications();
        return;
      } catch (e) {
        last = e;
        if (!this.device?.gatt?.connected) throw e;
        await sleep(1500);
      }
    }
    throw last;
  }

  #lost() {
    const was = this.state;
    this.rx = null;
    this.tx = null;
    if (was === "ready") this.h.onLost?.();
    if (!this.wanted) {
      this.#setState("idle");
      return;
    }
    this.#setState("lost");
    clearTimeout(this.retryTimer);
    const delay = RETRY_DELAYS_MS[Math.min(this.retry, RETRY_DELAYS_MS.length - 1)];
    this.retry += 1;
    this.retryTimer = setTimeout(() => {
      if (this.wanted && this.state === "lost") this.connect();
    }, delay);
  }

  /** Déconnexion demandée : plus de reconnexion automatique. */
  disconnect() {
    this.wanted = false;
    clearTimeout(this.retryTimer);
    if (this.device?.gatt?.connected) this.device.gatt.disconnect();
    else this.#setState("idle");
  }

  /** « Oublier la montre » : déconnexion, et l'identifiant retenu est effacé. */
  async forget() {
    this.disconnect();
    this.storage?.removeItem("kube.compagnon.device");
    try {
      await this.device?.forget?.();
    } catch {
      // Permission déjà retirée : rien à faire.
    }
    this.device = null;
    this.#setState("idle");
  }

  /** Envoie une ligne (ASCII) ; promesse vraie si elle est partie entière. Les lignes partent dans l'ordre. */
  send(line) {
    const job = this.queue.then(async () => {
      if (this.state !== "ready" || !this.rx) return false;
      for (const part of Chunker.split(asciiBytes(line), WRITE_CHUNK)) {
        if (typeof this.rx.writeValueWithResponse === "function") await this.rx.writeValueWithResponse(part);
        else await this.rx.writeValue(part);
      }
      return true;
    }).catch(() => false);
    this.queue = job;
    return job;
  }
}

function classify(e) {
  const msg = String(e?.message ?? "");
  if (e?.name === "NetworkError" && /auth|pair|encrypt|insufficient/i.test(msg)) return "pairing";
  if (e?.name === "NotFoundError") return "notFound";
  if (e?.name === "SecurityError" || /auth|pair|encrypt|insufficient/i.test(msg)) return "pairing";
  return "error";
}
