// Météo envoyée à la montre (trame « weather » de Gadgetbridge), d'après Open-Meteo : géocodage de la ville choisie
// et prévisions, sans clé ni autorisation de localisation. Mêmes règles que Weather.kt et Weather.swift, vérifiées
// par les vecteurs partagés (companion/vectors/protocol.json, section « weather »).
import { PhoneToWatch, kelvin, wmoToOwm } from "./protocol.js";

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const text = (v) => (typeof v === "string" ? v : "");

export const Weather = Object.freeze({
  /** Envoi à la connexion, puis toutes les 30 min tant que la montre est reliée. */
  refreshMs: 30 * 60 * 1000,

  /** °C → kelvins entiers : la montre retire 273,15 et retombe sur le degré arrondi. */
  kelvin,

  /** Code météo WMO (Open-Meteo) → code OpenWeatherMap (lu par la montre) ; inconnu : 803 (nuageux). */
  wmoToOwm,

  forecastUrl(lat, lon) {
    return `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}` +
      "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m" +
      "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
      "&timezone=auto&forecast_days=1";
  },

  /** lang : "fr", "en" ou "id" (noms de lieux dans cette langue quand Open-Meteo les a). */
  geocodeUrl(name, lang) {
    return `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(String(name).trim())}` +
      `&count=5&language=${encodeURIComponent(lang)}&format=json`;
  },

  /** Réponse du géocodage → [{name, label, lat, lon}] ; libellé « ville, région, pays » (région omise si égale). */
  places(response) {
    const out = [];
    const results = response && typeof response === "object" && Array.isArray(response.results) ? response.results : [];
    for (const p of results) {
      if (!p || typeof p !== "object") continue;
      const name = text(p.name);
      const lat = num(p.latitude), lon = num(p.longitude);
      if (!name || lat === null || lon === null) continue;
      const parts = [name];
      const admin1 = text(p.admin1);
      if (admin1 && admin1 !== name) parts.push(admin1);
      const country = text(p.country);
      if (country) parts.push(country);
      out.push({ name, label: parts.join(", "), lat, lon });
    }
    return out;
  },

  /** Réponse des prévisions → trame weather, ou null sans température actuelle (réponse d'erreur comprise). */
  frameFromForecast(response, place) {
    const cur = response && typeof response === "object" ? response.current : null;
    if (!cur || typeof cur !== "object") return null;
    const temp = num(cur.temperature_2m);
    if (temp === null) return null;
    const daily = response.daily && typeof response.daily === "object" ? response.daily : {};
    const first = (k) => (Array.isArray(daily[k]) && daily[k].length ? num(daily[k][0]) : null);
    const code = num(cur.weather_code);
    return PhoneToWatch.weather(temp, first("temperature_2m_max"), first("temperature_2m_min"),
      num(cur.relative_humidity_2m), first("precipitation_probability_max"), code === null ? null : Math.trunc(code),
      num(cur.wind_speed_10m), place);
  },
});
