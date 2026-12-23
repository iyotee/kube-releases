// État de la montre vu par le compagnon web, et réactions à ses messages : logique pure, sans Web Bluetooth (la page
// branche ici les lignes reçues et envoie ce que la session rend). Reprend WatchSession.swift (KubeLink), avec ce qui
// diffère sur le web :
// - l'heure du navigateur part à chaque connexion (réglage « Régler l'heure de la montre », comme l'app Android) ;
//   c'est aussi la première ligne : la montre classe le lien d'après la première ligne Gadgetbridge comprise ;
// - tout s'arrête quand la page se ferme : il n'y a pas d'arrière-plan sur le web ;
// - la météo de la ville choisie part à la connexion puis toutes les 30 min, page ouverte (lib/weather.js).
import { BatteryReporter, PhoneToWatch } from "./protocol.js";
import { osCode } from "./store.js";
import { Weather } from "./weather.js";

/** Nouvel essai de la météo après un échec (réseau, réponse illisible, écriture refusée). */
export const WEATHER_RETRY_MS = 5 * 60 * 1000;

/** Durée maximale de la sonnerie « Trouver mon téléphone » (comme les apps : 10 minutes). */
export const FIND_PHONE_MAX_MS = 10 * 60 * 1000;

export function emptyState() {
  return {
    /** Le service compagnon de la montre est prêt (abonnement aux notifications du service UART Nordic). */
    linked: false,
    firmware: null,
    /** { percent, charging } */
    battery: null,
    /** { id, accent } */
    theme: null,
    /** "unknown" (rien reçu), "none" (pas de Kūbeling) ou l'objet kubeling de parseWatchLine. */
    kubeling: "unknown",
    /** Paquets installés (réponse have) ; null tant que la montre n'a pas répondu. */
    installedPacks: null,
    sdMounted: null,
    /** La montre fait sonner ce téléphone. */
    findingPhone: false,
    /** Cette page fait sonner la montre. */
    findingWatch: false,
    /** Pas du jour (total « tot » des montres récentes), sinon cumulés depuis la connexion (messages « act »). */
    steps: 0,
    /** true dès qu'un total du jour est arrivé : `steps` compte alors toute la journée. */
    stepsToday: false,
  };
}

export class WatchSession {
  constructor() {
    this.state = emptyState();
    /** Réglage « Partager la batterie de cet appareil ». */
    this.shareBattery = true;
    /** Réglage « Régler l'heure de la montre à la connexion ». */
    this.sendTime = true;
    this.battery = new BatteryReporter();
    /** Ville de la météo ({ name, label, lat, lon }) ; null : la montre garde sa propre météo. */
    this.weatherPlace = null;
    /** Prochain envoi de la météo (ms) ; null : dès que possible. */
    this.weatherNextAt = null;
  }

  get osCode() {
    return osCode(this.state.firmware);
  }

  /**
   * Le service compagnon est prêt. Rend les lignes à envoyer : l'heure (si permis), la batterie de l'appareil (si
   * connue et partagée), puis la demande des paquets installés. `now` : Date ou millisecondes.
   */
  linkReady(phoneBattery, now = Date.now()) {
    this.state.linked = true;
    this.battery.reset();
    this.weatherNextAt = null;   // météo à la connexion
    const out = [];
    if (this.sendTime) out.push(timeLine(now));
    if (phoneBattery && this.shareBattery) {
      const l = this.battery.update(phoneBattery.percent, phoneBattery.charging);
      if (l) out.push(l);
    }
    out.push(PhoneToWatch.packList());
    return out;
  }

  /** Lien coupé : « Trouver ma montre » s'arrête avec le lien ; « Trouver mon téléphone » continue. */
  linkLost() {
    this.state.linked = false;
    this.state.findingWatch = false;
    this.battery.reset();
  }

  /**
   * Un message de la montre (objet de parseWatchLine). Rend les effets : { send: ligne }, { ring: true } (faire
   * sonner cet appareil), { silence: true }, { pack: message } (réponse pour l'envoi de paquet en cours).
   */
  receive(m) {
    const s = this.state;
    switch (m.type) {
      case "version":
        s.firmware = m.firmware === "" ? null : m.firmware;
        break;
      case "status":
        s.battery = { percent: m.batteryPct, charging: m.charging };
        break;
      case "activity":
        if (typeof m.total === "number") {
          s.steps = Math.max(0, m.total);
          s.stepsToday = true;
        } else if (!s.stepsToday) {
          s.steps += Math.max(0, m.steps);
        }
        break;
      case "theme":
        s.theme = { id: m.id, accent: m.accent };
        break;
      case "kubeling":
        s.kubeling = m;
        break;
      case "kubelingNone":
        s.kubeling = "none";
        break;
      case "findPhone":
        if (m.on === s.findingPhone) return [];
        s.findingPhone = m.on;
        return [m.on ? { ring: true } : { silence: true }];
      case "findWatchEnded":
        s.findingWatch = false;
        break;
      case "packHave":
        s.installedPacks = m.installed;
        s.sdMounted = m.sd;
        return [{ pack: m }];
      case "packAck":
      case "packError":
        return [{ pack: m }];
      case "packDone":
        // Version désormais installée : la liste rafraîchit les états du magasin.
        return [{ pack: m }, { send: PhoneToWatch.packList() }];
      default:
        // Notifications, musique, appels : rien à faire sur le web (pas d'accès à ces données du navigateur).
        break;
    }
    return [];
  }

  /** Niveau de batterie de cet appareil : ligne à envoyer s'il a changé. */
  phoneBattery(b) {
    if (!this.state.linked || !this.shareBattery || !b) return [];
    const l = this.battery.update(b.percent, b.charging);
    return l ? [l] : [];
  }

  /** L'écriture de la batterie a échoué : elle repartira au prochain relevé. */
  batteryNotSent() {
    this.battery.notSent();
  }

  /** Heure du navigateur (bouton « Régler l'heure » ou changement de fuseau). */
  timeNow(now = Date.now()) {
    return this.state.linked ? [timeLine(now)] : [];
  }

  /** « Trouver ma montre » (bouton de la page). */
  setFindWatch(on) {
    if (!this.state.linked) return [];
    this.state.findingWatch = on;
    return [PhoneToWatch.find(on)];
  }

  /** Sonnerie « Trouver mon téléphone » coupée ici (bouton, délai) : la montre est prévenue. */
  stopFindingPhone() {
    if (!this.state.findingPhone) return [];
    this.state.findingPhone = false;
    return this.state.linked ? [PhoneToWatch.findPhoneEnded()] : [];
  }

  /** Ville de la météo choisie ou retirée : envoi au prochain tour si la montre est reliée. */
  setWeatherPlace(place) {
    this.weatherPlace = place ?? null;
    this.weatherNextAt = null;
  }

  /** La météo est à envoyer maintenant (`now` en millisecondes). */
  weatherDue(now = Date.now()) {
    return this.state.linked && this.weatherPlace !== null && (this.weatherNextAt === null || now >= this.weatherNextAt);
  }

  /** URL des prévisions de la ville choisie, ou null sans ville. */
  weatherUrl() {
    return this.weatherPlace ? Weather.forecastUrl(this.weatherPlace.lat, this.weatherPlace.lon) : null;
  }

  /**
   * Réponse des prévisions reçue : rend la trame à envoyer (vide si la réponse est inutilisable, avec un nouvel
   * essai dans 5 min) et planifie l'envoi suivant dans 30 min.
   */
  weatherReceived(response, now = Date.now()) {
    const frame = this.weatherPlace ? Weather.frameFromForecast(response, this.weatherPlace.name) : null;
    if (!frame || !this.state.linked) {
      this.weatherFailed(now);
      return [];
    }
    this.weatherNextAt = now + Weather.refreshMs;
    return [frame];
  }

  /** Réseau ou écriture en échec : nouvel essai dans 5 min. */
  weatherFailed(now = Date.now()) {
    this.weatherNextAt = now + WEATHER_RETRY_MS;
  }

  /** « Oublier la montre » : tout ce qui venait d'elle est effacé. */
  forget() {
    this.state = emptyState();
    this.battery.reset();
  }
}

/** setTime avec le fuseau du navigateur à l'instant `now` (Date ou millisecondes). */
export function timeLine(now) {
  const d = now instanceof Date ? now : new Date(now);
  return PhoneToWatch.setTime(Math.floor(d.getTime() / 1000), -d.getTimezoneOffset());
}
