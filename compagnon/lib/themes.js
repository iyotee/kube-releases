// Les 13 thèmes de la montre vus par le compagnon web : portage de ThemeCatalog.kt et ThemeCatalog.swift (mêmes
// valeurs que src/themes/<id>), du contraste WCAG (Contrast.kt) et des couleurs de l'interface (UiColors.kt).

/** t = 0 → a ; 255 → b, arrondi comme kube::themes::mix du firmware. */
export function mix(a, b, t255) {
  const t = Math.min(255, Math.max(0, t255));
  let out = 0;
  for (const shift of [16, 8, 0]) {
    const ca = (a >> shift) & 0xff;
    const cb = (b >> shift) & 0xff;
    const c = Math.floor((ca * (255 - t) + cb * t + 127) / 255);
    out |= c << shift;
  }
  return out >>> 0;
}

/** Luminance relative WCAG, de 0 (noir) à 1 (blanc). */
export function luminance(rgb) {
  const ch = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch((rgb >> 16) & 0xff) + 0.7152 * ch((rgb >> 8) & 0xff) + 0.0722 * ch(rgb & 0xff);
}

export function ratio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Même seuil que le firmware (luminance perçue Rec. 601 > 160). */
export function isLight(rgb) {
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >> 8) & 0xff;
  const b = rgb & 0xff;
  return Math.floor((r * 299 + g * 587 + b * 114) / 1000) > 160;
}

/** Comme readable, pour plusieurs fonds à la fois (fond de la page, cartes, cartes surélevées). */
export function readableOnAll(fg, bgs, min) {
  if (bgs.every((bg) => ratio(fg, bg) >= min)) return fg;
  const darkBg = bgs.map(luminance).reduce((s, x) => s + x, 0) / bgs.length < 0.25;
  const target = darkBg ? 0xffffff : 0x000000;
  for (let t = 8; t <= 255; t += 8) {
    const c = mix(fg, target, t);
    if (bgs.every((bg) => ratio(c, bg) >= min)) return c;
  }
  return target;
}

/** `fg` si son contraste sur `bg` atteint `min`, sinon rapproché du blanc (fond sombre) ou du noir (fond clair). */
export const readable = (fg, bg, min) => readableOnAll(fg, [bg], min);

/** La couleur la plus lisible sur `bg` (la première qui atteint 4,5, sinon la meilleure). */
export function onColor(bg, candidates) {
  const first = candidates.find((c) => ratio(c, bg) >= 4.5);
  if (first !== undefined) return first;
  return candidates.reduce((best, c) => (ratio(c, bg) > ratio(best, bg) ? c : best));
}

const pal = (bg, surface, primary, accent, text, textDim, danger, ok) =>
  ({ bg, surface, primary, accent, text, textDim, danger, ok });

/** Les 13 thèmes, dans l'ordre du sélecteur de Kūbe OS. tiles : style des tuiles de l'accueil de la montre. */
export const THEMES = Object.freeze([
  { id: "kube", light: false, palette: pal(0x070b1a, 0x111a33, 0x60a5fa, 0x2563eb, 0xf2f5ff, 0x8a94b8, 0xff5a5f, 0x34d399),
    brand: 0x60a5fa, brand2: 0xf5b841, tiles: "cube", radius: 18, font: "montserrat", digits: "montserrat",
    appColors: [0x2563eb, 0x3b82f6, 0x2563eb, 0x1d4ed8, 0x2563eb, 0x3b82f6, 0x1d4ed8, 0x2563eb], accents: [] },
  { id: "neon_sport", light: false, palette: pal(0x000000, 0x121212, 0xffffff, 0x79f81c, 0xffffff, 0x8a8a8a, 0xff453a, 0x79f81c),
    brand: 0x79f81c, brand2: 0x2fe6ff, tiles: "flat", radius: 10, font: "oxanium", digits: "oxanium",
    appColors: [0x79f81c, 0xff8a1f, 0x2fe6ff, 0x8a8a8a, 0xffd60a, 0x34d399, 0x3b82f6, 0xc084fc],
    accents: [0x79f81c, 0x2fe6ff, 0xff8a1f, 0xffffff] },
  { id: "chrono", light: false, palette: pal(0x0b1630, 0x16223f, 0xd4af6a, 0xd4af6a, 0xf3ebd8, 0x9aa3b5, 0xe5484d, 0x7fb77e),
    brand: 0xd4af6a, brand2: 0xc8794a, tiles: "flat", radius: 16, font: "cormorant", digits: "cormorant",
    appColors: [0xd4af6a, 0xc8794a, 0x9ed8ff, 0x9aa3b5, 0xe8c872, 0x7fb77e, 0x7fa7e8, 0xc9a0dc],
    accents: [0xd4af6a, 0xc9ced6, 0xc8794a] },
  { id: "minimal", light: false, palette: pal(0x000000, 0x121212, 0xffffff, 0xff6a00, 0xffffff, 0x7a7a7a, 0xff453a, 0x34c759),
    brand: 0xff6a00, brand2: 0xffffff, tiles: "flat", radius: 24, font: "inter", digits: "inter",
    appColors: Array(8).fill(0xff6a00), accents: [0xff6a00, 0xff3b30, 0xffd60a, 0x34c759, 0x0a84ff, 0xffffff] },
  { id: "retro_pixel", light: false, palette: pal(0x0a0700, 0x1a1206, 0xffb000, 0xffb000, 0xffd27a, 0x9c7a3c, 0xff5030, 0x33ff66),
    brand: 0xffb000, brand2: 0xffd27a, tiles: "pixel", radius: 0, font: "vt323", digits: "vt323",
    appColors: [0xffb000, 0xffc640, 0xe09a00, 0xffd27a, 0xffb000, 0xffc640, 0xe09a00, 0xffd27a],
    accents: [0xffb000, 0x33ff66], derivedFromAccent: true },
  { id: "cosmos", light: false, palette: pal(0x000000, 0x10121c, 0x9b5cff, 0x22d3ee, 0xffffff, 0x8088a0, 0xff4d6d, 0x22d3ee),
    brand: 0x9b5cff, brand2: 0x22d3ee, tiles: "flat", radius: 20, font: "exo2", digits: "exo2",
    appColors: [0x9b5cff, 0xff7aa2, 0x22d3ee, 0x8088a0, 0xffb347, 0x4ade80, 0x60a5fa, 0xc084fc], accents: [0x22d3ee, 0xffb347] },
  { id: "nuit_sakura", light: false, palette: pal(0x05040c, 0x15122a, 0xf472b6, 0xa855f7, 0xffffff, 0xa9a3c9, 0xfb7185, 0x4ade80),
    brand: 0xa855f7, brand2: 0xf472b6, tiles: "neonOutline", radius: 18, font: "nunito", digits: "nunito",
    appColors: [0xa855f7, 0xfb7185, 0x22d3ee, 0x94a3b8, 0xfbbf24, 0x34d399, 0x3b82f6, 0xc084fc], accents: [] },
  { id: "jardin_crepuscule", light: false, palette: pal(0x0d1a3a, 0x1c2650, 0xfbbf86, 0xfbbf86, 0xfcedbe, 0xa0c8c5, 0xf87171, 0x86efac),
    brand: 0xfbbf86, brand2: 0x894471, tiles: "glossy", radius: 18, font: "baloo2", digits: "baloo2",
    appColors: [0xf97316, 0x8b5cf6, 0x2563eb, 0x64748b, 0x16a34a, 0x0ea5e9, 0xdb2777, 0x7c3aed], accents: [] },
  { id: "prairie", light: true, palette: pal(0xfbece6, 0xf3e4d8, 0x3b82f6, 0xf59e0b, 0x1b1b1f, 0x6b5e68, 0xdc2626, 0x16a34a),
    brand: 0xf59e0b, brand2: 0x3b82f6, tiles: "glossy", radius: 18, font: "baloo2", digits: "baloo2",
    appColors: [0xf59e0b, 0x8b5cf6, 0x22a06b, 0xe0577a, 0x3b82f6, 0x0ea5e9, 0x1e3a8a, 0xa855f7], accents: [] },
  { id: "foret_neon", light: false, palette: pal(0x010604, 0x0a1a12, 0x8be22f, 0x8be22f, 0xe8f5e0, 0xa3c68f, 0xf87171, 0x8be22f),
    brand: 0x8be22f, brand2: 0x4e9a1e, tiles: "neonBevel", radius: 12, font: "oxanium", digits: "oxanium",
    appColors: Array(8).fill(0x8be22f), accents: [] },
  { id: "pixel_sakura", light: false, palette: pal(0x060914, 0x1a1d3c, 0xd1747e, 0xd1747e, 0xfff4ea, 0x8d8bb0, 0xe0525e, 0x6cc070),
    brand: 0xd1747e, brand2: 0xaa4d76, tiles: "pixel", radius: 4, font: "vt323", digits: "pressStart",
    appColors: [0xa06cd5, 0x4a9fd8, 0xd1556e, 0x8a8fa8, 0xe8c840, 0x6cc070, 0xe08a2e, 0x4a7fd8], accents: [] },
  { id: "aurore", light: false, palette: pal(0x05040c, 0x1a2254, 0x3b6bff, 0x8b5cf6, 0xffffff, 0xacb0d7, 0xfb7185, 0x4ade80),
    brand: 0x8b5cf6, brand2: 0xf97316, tiles: "glass", radius: 22, font: "manrope", digits: "manrope",
    appColors: [0x6366f1, 0x60a5fa, 0xa855f7, 0x3b82f6, 0x8b5cf6, 0x7c3aed, 0x6366f1, 0x8b5cf6], accents: [] },
  { id: "verre", light: true, palette: pal(0xdfedf9, 0xc2dff2, 0x3b82f6, 0x3b82f6, 0x0b0b0f, 0x5a6478, 0xdc2626, 0x16a34a),
    brand: 0x3b82f6, brand2: 0x8b5cf6, tiles: "glass", radius: 22, font: "manrope", digits: "manrope",
    appColors: [0x3b82f6, 0x8b5cf6, 0x22a06b, 0xf08a3c, 0x3b9ae8, 0xe0577a, 0x3b82f6, 0x8b5cf6], accents: [] },
].map((t) => Object.freeze({ derivedFromAccent: false, ...t })));

export const DEFAULT_THEME = "kube";
const BY_ID = new Map(THEMES.map((t) => [t.id, t]));

export const themeById = (id) => (typeof id === "string" ? BY_ID.get(id) ?? null : null);
export const themeOrDefault = (id) => themeById(id) ?? BY_ID.get(DEFAULT_THEME);

/** Le thème avec l'accent n° `index` de la montre (borné comme clampAccent ; 0 : le thème tel quel). */
export function withAccent(t, index) {
  if (t.accents.length === 0) return t;
  const a = t.accents[Math.min(t.accents.length - 1, Math.max(0, index))];
  const p = { ...t.palette, accent: a };
  if (t.derivedFromAccent) {
    p.bg = 0x000000;
    p.surface = mix(0x000000, a, 26);
    p.primary = a;
    p.text = a;
    p.textDim = mix(0x000000, a, 140);
  }
  const follows = t.derivedFromAccent || t.brand === t.palette.accent;
  return {
    ...t,
    palette: p,
    brand: follows ? a : t.brand,
    brand2: !follows && t.brand2 === t.palette.accent ? a : t.brand2,
  };
}

/** Thème affiché : celui de la montre si on la suit et qu'elle l'a annoncé, sinon celui choisi. */
export function effectiveTheme(chosenId, followWatch, watch) {
  if (followWatch && watch) {
    const t = themeById(watch.id);
    if (t) return withAccent(t, watch.accent ?? 0);
  }
  return themeOrDefault(chosenId);
}

/**
 * Rôles de couleur de la page, tirés d'un thème de la montre et corrigés pour rester lisibles (WCAG 2.1 AA) :
 * texte ≥ 7:1, texte atténué et couleurs de texte ≥ 4,5:1 sur le fond et les cartes ; marque ≥ 3:1 sur le fond.
 */
export function uiColors(t) {
  const p = t.palette;
  const bg = p.bg;
  const surface = p.surface;
  const surfaceHigh = t.light ? mix(bg, 0xffffff, 170) : mix(surface, p.text, 18);
  const all = [bg, surface, surfaceHigh];
  const brand = readable(t.brand, bg, 3.0);
  const onBrand = onColor(brand, [bg, 0x000000, 0xffffff]);
  const brand2 = readable(readable(t.brand2, bg, 3.0), onBrand, 4.5);
  const warnBase = t.light ? 0xb45309 : 0xffb347;
  return {
    light: t.light,
    background: bg,
    surface,
    surfaceHigh,
    text: readableOnAll(p.text, all, 7.0),
    textDim: readableOnAll(p.textDim, all, 4.5),
    brand,
    brand2,
    brandText: readableOnAll(t.brand, all, 4.5),
    onBrand,
    danger: readableOnAll(p.danger, all, 4.5),
    ok: readableOnAll(p.ok, all, 4.5),
    warn: readableOnAll(warnBase, all, 4.5),
    outline: mix(surface, brand, t.light ? 110 : 80),
  };
}

/** Couleur #rrggbb. */
export const css = (rgb) => "#" + (rgb >>> 0).toString(16).padStart(6, "0");
