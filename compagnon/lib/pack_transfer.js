// Envoi d'un paquet du magasin à la montre, par blocs de 1 024 octets avec reprise : portage exact de
// PackTransfer.kt et PackTransfer.swift (contrat : messages kubePack). Machine d'état pure, sans horloge ni
// Bluetooth : chaque événement rend les lignes à envoyer, dans l'ordre ; le temps (ms) est passé par l'appelant.
//
// - begin → ack(offset de reprise) → data (stop-and-wait) → end → done ou err ;
// - pas de réponse sous `ackTimeoutMs` : même ligne renvoyée, `maxResends` fois, puis échec noReply ;
// - ack d'un autre offset : on reprend de là ; un ack égal à l'offset du bloc en vol vient d'un doublon : ignoré ;
// - lien coupé : onLinkLost, puis onLinkBack renvoie begin ; au-delà de `relinkTimeoutMs` : échec linkLost ;
// - err sha : un nouvel essai complet depuis 0, puis échec corrupted ;
// - réponse de end perdue (err proto après un renvoi de end) : list, et have dit si le paquet est arrivé.
import { PhoneToWatch } from "./protocol.js";

/** Phases : idle, starting, sending, finishing, checking, waitingLink, done, failed, cancelled. */
export const PackPhase = Object.freeze({
  idle: "idle", starting: "starting", sending: "sending", finishing: "finishing", checking: "checking",
  waitingLink: "waitingLink", done: "done", failed: "failed", cancelled: "cancelled",
});

/** Causes d'échec : noReply, linkLost, protocolError, refused, noSpace, corrupted, watchIO, busy. */
export const PackFailure = Object.freeze({
  noReply: "noReply", linkLost: "linkLost", protocolError: "protocolError", refused: "refused", noSpace: "noSpace",
  corrupted: "corrupted", watchIO: "watchIO", busy: "busy",
});

export class PackTransfer {
  constructor({ id, kind, versionCode, sha256, data, ackTimeoutMs = 5000, maxResends = 3, relinkTimeoutMs = 60000,
    chunk = PhoneToWatch.packChunk }) {
    this.id = id;
    this.kind = kind;
    this.versionCode = versionCode;
    this.sha256 = sha256;
    this.data = data;
    this.ackTimeoutMs = ackTimeoutMs;
    this.maxResends = maxResends;
    this.relinkTimeoutMs = relinkTimeoutMs;
    this.chunk = chunk;

    this.phase = PackPhase.idle;
    this.failure = null;
    /** Octets confirmés par la montre. */
    this.confirmed = 0;

    this.lastLine = null;
    this.inFlight = 0;
    this.inFlightLen = 0;
    this.deadline = 0;
    this.resends = 0;
    this.lostSince = 0;
    this.shaRestarts = 0;
  }

  get size() {
    return this.data.length;
  }

  get progress() {
    return this.size === 0 ? 1 : Math.min(1, Math.max(0, this.confirmed / this.size));
  }

  get finished() {
    return this.phase === PackPhase.done || this.phase === PackPhase.failed || this.phase === PackPhase.cancelled;
  }

  /** Lance l'envoi (begin). */
  start(now) {
    if (this.phase !== PackPhase.idle) throw new Error("déjà lancé");
    return this.#begin(now);
  }

  /** Une réponse kubePack de la montre (objet de parseWatchLine) ; les autres messages sont ignorés. */
  onMessage(m, now) {
    if (this.finished || this.phase === PackPhase.idle || this.phase === PackPhase.waitingLink) return [];
    switch (m.type) {
      case "packAck":
        return this.#onAck(m.offset, now);
      case "packDone":
        return m.id === this.id && (this.phase === PackPhase.finishing || this.phase === PackPhase.checking)
          ? this.#done() : [];
      case "packError":
        return this.#onError(m.error, now);
      case "packHave": {
        if (this.phase !== PackPhase.checking) return [];
        // Arrivé si la montre le liste dans cette version (ou sans version connue).
        const vc = m.installed[this.id];
        if (vc !== undefined && (vc === 0 || vc >= this.versionCode)) return this.#done();
        return this.#fail(PackFailure.protocolError);
      }
      default:
        return [];
    }
  }

  /** À appeler régulièrement : renvois après le délai, abandon après trop de silence. */
  onTick(now) {
    switch (this.phase) {
      case PackPhase.starting:
      case PackPhase.sending:
      case PackPhase.finishing:
      case PackPhase.checking:
        if (now < this.deadline) return [];
        if (this.resends >= this.maxResends) return this.#fail(PackFailure.noReply);
        this.resends += 1;
        this.deadline = now + this.ackTimeoutMs;
        return this.lastLine !== null ? [this.lastLine] : [];
      case PackPhase.waitingLink:
        if (now - this.lostSince >= this.relinkTimeoutMs) return this.#fail(PackFailure.linkLost);
        return [];
      default:
        return [];
    }
  }

  /** Lien perdu : plus rien n'est envoyé jusqu'à onLinkBack. */
  onLinkLost(now) {
    if (this.finished || this.phase === PackPhase.idle || this.phase === PackPhase.waitingLink) return;
    this.phase = PackPhase.waitingLink;
    this.lostSince = now;
  }

  /** Lien revenu : begin, la montre rend l'offset déjà reçu. */
  onLinkBack(now) {
    return this.phase === PackPhase.waitingLink ? this.#begin(now) : [];
  }

  /** Annulation : abort (la montre jette le partiel). */
  cancel() {
    if (this.finished) return [];
    const wasLinked = this.phase !== PackPhase.idle && this.phase !== PackPhase.waitingLink;
    this.phase = PackPhase.cancelled;
    return wasLinked ? [PhoneToWatch.packAbort()] : [];
  }

  // --- Étapes ---

  #begin(now) {
    this.phase = PackPhase.starting;
    return this.#send(PhoneToWatch.packBegin(this.id, this.kind, this.versionCode, this.size, this.sha256), now);
  }

  #onAck(offset, now) {
    if (offset > this.size) return this.#fail(PackFailure.protocolError);
    switch (this.phase) {
      case PackPhase.starting:
        this.confirmed = offset;
        return this.#sendFrom(offset, now);
      case PackPhase.sending:
        if (offset === this.inFlight + this.inFlightLen) {
          this.confirmed = offset;
          return this.#sendFrom(offset, now);
        }
        // Doublon d'un renvoi déjà reçu : la montre redit l'offset du bloc en vol. On attend son ack.
        if (offset === this.inFlight) return [];
        // La montre attend un autre offset : on reprend de là.
        this.confirmed = offset;
        return this.#sendFrom(offset, now);
      case PackPhase.finishing:
        // Un ack tardif (doublon) ne change rien ; un ack plus court dit qu'il manque des octets.
        if (offset < this.size) {
          this.confirmed = offset;
          return this.#sendFrom(offset, now);
        }
        return [];
      default:
        return [];
    }
  }

  #sendFrom(offset, now) {
    if (offset >= this.size) {
      this.phase = PackPhase.finishing;
      return this.#send(PhoneToWatch.packEnd(), now);
    }
    this.phase = PackPhase.sending;
    this.inFlight = offset;
    this.inFlightLen = Math.min(this.chunk, this.size - offset);
    return this.#send(PhoneToWatch.packData(offset, this.data, offset, this.inFlightLen), now);
  }

  #onError(e, now) {
    switch (e) {
      case "sha":
        if (this.shaRestarts === 0) {
          // La montre a jeté le partiel : un nouvel essai complet, depuis 0.
          this.shaRestarts += 1;
          this.confirmed = 0;
          return this.#begin(now);
        }
        return this.#fail(PackFailure.corrupted);
      case "proto":
        if (this.phase === PackPhase.finishing && this.resends > 0) {
          // end renvoyé alors que la montre avait peut-être fini : on demande ce qu'elle a.
          this.phase = PackPhase.checking;
          return this.#send(PhoneToWatch.packList(), now);
        }
        return this.#fail(PackFailure.protocolError);
      case "id":
      case "size":
        return this.#fail(PackFailure.refused);
      case "space":
        return this.#fail(PackFailure.noSpace);
      case "io":
        return this.#fail(PackFailure.watchIO);
      case "busy":
        return this.#fail(PackFailure.busy);
      default:
        return this.#fail(PackFailure.protocolError);
    }
  }

  #send(line, now) {
    this.lastLine = line;
    this.resends = 0;
    this.deadline = now + this.ackTimeoutMs;
    return [line];
  }

  #done() {
    this.phase = PackPhase.done;
    this.confirmed = this.size;
    return [];
  }

  #fail(f) {
    this.phase = PackPhase.failed;
    this.failure = f;
    return [];
  }
}
