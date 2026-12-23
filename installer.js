// Installateur web de Kūbe OS : langue de la page, app Android (android.json), liste des packs du Magasin,
// empreintes du site public (site.json) et petits effets (captures par langue, apparition au défilement).
// Sans framework. La signature des packs n'est pas vérifiée ici : la montre le fait (docs/PACKS_ET_MAGASIN.md).
'use strict';

const INDEX_URL = 'https://raw.githubusercontent.com/iyotee/kube-releases/main/packs/index.json';
const LANGS = ['fr', 'en', 'id'];
const DEFAULT_LANG = 'en';   // page publique : langue du navigateur, sinon l'anglais

// Textes des trois langues : i18n.json (tools/make_installer.py le copie à côté de la page). Le HTML garde
// l'anglais en dur, affiché si le fichier ne se charge pas.
let STRINGS = { fr: {}, en: {}, id: {} };

let lang = DEFAULT_LANG;
let packsIndex = null;   // manifeste kube-store, ou 'error'

// Français : l'espace fine (U+2009) des textes devient insécable (U+202F) devant ; : ! ? pour ne jamais être
// coupée en fin de ligne.
function typo(text) {
  return lang === 'fr' ? text.replace(/\u2009(?=[;:!?])/g, '\u202f') : text;
}

function t(key) {
  const text = (STRINGS[lang] && STRINGS[lang][key]) || (STRINGS[DEFAULT_LANG] && STRINGS[DEFAULT_LANG][key]) || '';
  return typo(text);
}

function pick(texts) {
  if (!texts || typeof texts !== 'object') return '';
  return texts[lang] || texts[DEFAULT_LANG] || texts.fr || '';
}

function formatSize(bytes) {
  const loc = lang === 'id' ? 'id-ID' : lang === 'en' ? 'en-GB' : 'fr-FR';
  if (bytes >= 1024 * 1024) {
    return (bytes / (1024 * 1024)).toLocaleString(loc, { maximumFractionDigits: 1 }) + ' ' + t('unit_mb');
  }
  return Math.max(1, Math.round(bytes / 1024)).toLocaleString(loc) + ' ' + t('unit_kb');
}

function versionOfCode(code) {
  return Math.floor(code / 10000) + '.' + Math.floor((code % 10000) / 100) + '.' + (code % 100);
}

// Langue de départ : choix enregistré, sinon la première langue du navigateur connue, sinon l'anglais.
function detectLanguage() {
  let saved = null;
  try { saved = localStorage.getItem('kube_lang'); } catch (e) { /* stockage indisponible */ }
  if (LANGS.includes(saved)) return saved;
  const wanted = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
  for (const tag of wanted) {
    const base = String(tag || '').toLowerCase().split('-')[0];
    if (base === 'in') return 'id';   // ancien code de l'indonésien
    if (LANGS.includes(base)) return base;
  }
  return DEFAULT_LANG;
}

// Captures du simulateur : version française pour le français, anglaise sinon (installer/art/shot).
function shotLang() {
  return lang === 'fr' ? 'fr' : 'en';
}

function applyLanguage() {
  document.documentElement.lang = lang;
  if (t('title')) document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const text = t(node.getAttribute('data-i18n'));
    if (text) node.textContent = text;   // sinon le texte anglais du HTML reste
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((node) => {
    const text = t(node.getAttribute('data-i18n-alt'));
    if (text) node.setAttribute('alt', text);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
    const text = t(node.getAttribute('data-i18n-aria'));
    if (text) node.setAttribute('aria-label', text);
  });
  document.querySelectorAll('img[data-shot]').forEach((img) => {
    const name = img.getAttribute('data-shot');
    if (/^[a-z_]+$/.test(name)) img.src = 'art/shot/' + name + '_' + shotLang() + '.webp';
  });
  document.querySelectorAll('.lang [data-lang]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang));
  });
  renderAndroid();
  renderPacks();
  renderSums();
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderPacks() {
  const status = document.getElementById('packs-status');
  const list = document.getElementById('packs-list');
  if (!status || !list) return;
  list.textContent = '';
  if (packsIndex === null) {
    status.textContent = t('packs_loading');
    status.hidden = false;
    return;
  }
  if (packsIndex === 'error') {
    status.textContent = t('packs_error');
    status.hidden = false;
    return;
  }
  const packs = Array.isArray(packsIndex.packs) ? packsIndex.packs : [];
  if (packs.length === 0) {
    status.textContent = t('packs_empty');
    status.hidden = false;
    return;
  }
  status.hidden = true;
  for (const p of packs) {
    const item = el('li', 'pack');
    const head = el('div', 'pack-head');
    head.appendChild(el('strong', 'pack-name', pick(p.names) || String(p.id || '')));
    head.appendChild(el('span', 'pack-version', 'v' + String(p.version || '')));
    if (p.requires_sd) head.appendChild(el('span', 'badge', t('packs_sd')));
    item.appendChild(head);
    const desc = pick(p.desc);
    if (desc) item.appendChild(el('p', 'pack-desc', desc));
    const meta = el('p', 'pack-meta');
    const parts = [];
    if (Number.isInteger(p.size) && p.size > 0) parts.push(formatSize(p.size));
    if (Number.isInteger(p.min_os_code) && p.min_os_code > 0) {
      parts.push(t('packs_min_os').replace('{v}', versionOfCode(p.min_os_code)));
    }
    meta.textContent = parts.join(' · ');
    item.appendChild(meta);
    // Seuls les liens https:// sont proposés (l'index n'est pas vérifié ici).
    if (typeof p.url === 'string' && p.url.startsWith('https://')) {
      const a = el('a', 'download', t('packs_download'));
      a.href = p.url;
      a.rel = 'noopener';
      a.setAttribute('download', '');
      item.appendChild(a);
    }
    list.appendChild(item);
  }
}

let android = null;   // liens de android.json (générés depuis le manifeste public), ou 'error'

function linkRow(list, label, info) {
  const item = el('li', 'apk');
  item.appendChild(el('strong', null, label));
  item.appendChild(el('span', 'pack-version', 'v' + String(info.version_name || '')));
  if (typeof info.url === 'string' && info.url.startsWith('https://')) {
    const a = el('a', 'download', t('android_download') || 'APK');
    a.href = info.url;
    a.rel = 'noopener';
    item.appendChild(a);
  }
  const meta = el('p', 'pack-meta');
  const parts = [];
  if (Number.isInteger(info.size) && info.size > 0) parts.push(formatSize(info.size));
  parts.push((t('android_sha') || 'SHA-256') + ' ' + String(info.sha256 || ''));
  meta.textContent = parts.join(' · ');
  item.appendChild(meta);
  list.appendChild(item);
}

function renderAndroid() {
  const list = document.getElementById('android-links');
  const status = document.getElementById('android-status');
  const cert = document.getElementById('android-cert');
  const release = document.getElementById('android-release');
  if (!list || !status) return;
  list.textContent = '';
  if (android === null) return;
  if (android === 'error') {
    status.textContent = t('android_error') || '';
    status.hidden = false;
    return;
  }
  status.hidden = true;
  linkRow(list, t('android_installeur') || 'Kūbe Installer', android.installeur || {});
  linkRow(list, t('android_direct') || 'Kūbe Companion', android.compagnon || {});
  if (cert) cert.textContent = String(android.cert_sha256 || '');
  // Page de la release du compagnon (compagnon-v<version>), lien https du dépôt public seulement.
  const url = String(android.release_url || '');
  if (release && /^https:\/\/github\.com\/iyotee\/kube-releases\/releases\/tag\/compagnon-v[\w.]+$/.test(url)) {
    document.getElementById('android-release-link').href = url;
    document.getElementById('android-release-tag').textContent = url.split('/').pop();
    release.hidden = false;
  }
}

async function loadAndroid() {
  try {
    const r = await fetch('android.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    android = await r.json();
  } catch (e) {
    android = 'error';
  }
  renderAndroid();
}

let site = null;   // site.json (tools/publish_pages.py : version, clé de publication, empreintes), ou 'error'

// Empreintes SHA-256 des binaires écrits sur la carte (firmware/ et assets/). Sans site.json (essai local de
// tools/make_installer.py), la section reste cachée.
// Choix fait pour la LGPL-2.1 d'arduino-esp32 (site.json « lgpl ») : lien vers le kit d'objets ou l'offre écrite.
function renderLgpl() {
  const objects = document.getElementById('lgpl-objects');
  const link = document.getElementById('lgpl-objects-link');
  const offer = document.getElementById('lgpl-offer');
  const lgpl = site && site !== 'error' && site.lgpl ? site.lgpl : {};
  const path = typeof lgpl.objets === 'string' && /^lgpl\/[\w.+-]+\.zip$/.test(lgpl.objets) ? lgpl.objets : null;
  if (objects) objects.hidden = !path;
  if (link && path) link.href = path;
  if (offer) offer.hidden = lgpl.offre !== true;
}

function renderSums() {
  renderLgpl();
  const section = document.getElementById('sums');
  const list = document.getElementById('sums-list');
  const nokey = document.getElementById('nokey-note');
  if (!section || !list) return;
  list.textContent = '';
  if (site === null || site === 'error') {
    section.hidden = true;
    return;
  }
  if (nokey) nokey.hidden = site.release_key !== false;
  const files = Array.isArray(site.files) ? site.files : [];
  for (const f of files) {
    const path = String(f.path || '');
    if (!path.startsWith('firmware/') && !path.startsWith('assets/')) continue;
    const item = el('li', 'sum');
    const head = el('div', 'pack-head');
    head.appendChild(el('strong', null, path));
    if (Number.isInteger(f.size) && f.size > 0) head.appendChild(el('span', 'pack-version', formatSize(f.size)));
    item.appendChild(head);
    item.appendChild(el('code', 'hash', String(f.sha256 || '')));
    list.appendChild(item);
  }
  section.hidden = list.childElementCount === 0;
}

async function loadSite() {
  try {
    const r = await fetch('site.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    site = await r.json();
  } catch (e) {
    site = 'error';
  }
  renderSums();
}

async function loadStrings() {
  try {
    const r = await fetch('i18n.json', { cache: 'no-store' });
    if (r.ok) STRINGS = await r.json();
  } catch (e) {
    /* page servie sans i18n.json : anglais du HTML */
  }
}

async function loadFirmwareVersion() {
  const targets = document.querySelectorAll('[data-fw-version]');
  let version = '?';
  try {
    const r = await fetch('manifest_firmware.json', { cache: 'no-store' });
    const m = await r.json();
    version = String(m.version || '?');
  } catch (e) {
    /* version inconnue */
  }
  targets.forEach((node) => { node.textContent = version; });
}

async function loadPacks() {
  try {
    const r = await fetch(INDEX_URL, { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const envelope = await r.json();
    // Enveloppe signée {format, key_id, sig, manifest} : le manifeste est un texte JSON.
    const index = typeof envelope.manifest === 'string' ? JSON.parse(envelope.manifest) : envelope;
    if (index.product !== 'kube-store') throw new Error('product');
    packsIndex = index;
  } catch (e) {
    packsIndex = 'error';
  }
  renderPacks();
}

// Navigateur sans Web Serial (Firefox, Safari, téléphones) : bandeau d'explication dans le héros. ESP Web Tools
// affiche aussi son propre message à la place des boutons.
function showSupport() {
  const banner = document.getElementById('nosupport');
  if (banner) banner.hidden = 'serial' in navigator;
}

// Apparition douce des blocs au défilement (sans IntersectionObserver ou en mouvement réduit : tout est visible).
function setupReveal() {
  const nodes = document.querySelectorAll('.section-head, .checklist, .level, .tile, .packs-head, .companion-grid > *, .case-grid > *, .terminal');
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  nodes.forEach((node) => {
    node.classList.add('reveal');
    io.observe(node);
  });
}

async function init() {
  lang = detectLanguage();
  document.querySelectorAll('.lang [data-lang]').forEach((button) => {
    button.addEventListener('click', () => {
      const wanted = button.getAttribute('data-lang');
      lang = LANGS.includes(wanted) ? wanted : DEFAULT_LANG;
      try { localStorage.setItem('kube_lang', lang); } catch (e) { /* stockage indisponible */ }
      applyLanguage();
    });
  });
  showSupport();
  setupReveal();
  await loadStrings();
  applyLanguage();
  loadFirmwareVersion();
  loadAndroid();
  loadPacks();
  loadSite();
}

document.addEventListener('DOMContentLoaded', init);
