// Calculs sans DOM : ciel, météo, volet, flux d'états Home Assistant.

export interface EntityState {
  s: string;
  a: Record<string, unknown>;
}
export type States = Record<string, EntityState>;

/** Message de `subscribe_entities` : ajouts (a), changements (c), retraits (r). */
export interface EntityEvent {
  a?: Record<string, { s: string; a?: Record<string, unknown> }>;
  c?: Record<string, { "+"?: { s?: string; a?: Record<string, unknown> }; "-"?: { a?: string[] } }>;
  r?: string[];
}

export function applyEvent(states: States, ev: EntityEvent): States {
  const next = { ...states };
  for (const [id, e] of Object.entries(ev.a ?? {})) next[id] = { s: e.s, a: e.a ?? {} };
  for (const [id, diff] of Object.entries(ev.c ?? {})) {
    const old = next[id];
    if (!old) continue;
    const a = { ...old.a, ...diff["+"]?.a };
    for (const key of diff["-"]?.a ?? []) delete a[key];
    next[id] = { s: diff["+"]?.s ?? old.s, a };
  }
  for (const id of ev.r ?? []) delete next[id];
  return next;
}

/** L'entité si elle existe et répond, sinon undefined. */
export function live(states: States, id: string | undefined): EntityState | undefined {
  const e = id ? states[id] : undefined;
  return e && e.s !== "unavailable" && e.s !== "unknown" ? e : undefined;
}

export type Weather = "clear" | "clouds" | "rain" | "snow";
const WEATHER: Record<string, Weather> = {
  cloudy: "clouds",
  fog: "clouds",
  lightning: "clouds",
  "windy-variant": "clouds",
  rainy: "rain",
  pouring: "rain",
  "lightning-rainy": "rain",
  hail: "rain",
  snowy: "snow",
  "snowy-rainy": "snow",
};
export const weatherKind = (state: string | undefined): Weather => WEATHER[state ?? ""] ?? "clear";

/** Ouverture dessinée, de 0 à 100. Sans position connue, l'état ouvert ou fermé suffit. */
export function coverPosition(e: EntityState | undefined): number {
  if (!e) return 100;
  const p = e.a.current_position;
  if (typeof p === "number") return Math.min(100, Math.max(0, p));
  return e.s === "closed" || e.s === "closing" ? 0 : 100;
}

export type RGB = [number, number, number];
export const hex = (c: string): RGB => {
  const h = c.length === 4 ? c.slice(1).replace(/./g, "$&$&") : c.slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
};
export const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => v + (b[i]! - v) * t) as RGB;
export const css = (c: RGB): string => `rgb(${c.map(Math.round).join(",")})`;

export interface Sky {
  top: RGB;
  bottom: RGB;
  /** Obscurité du paysage, de 0 à 0,68. */
  dark: number;
  /** Teinte du lever ou du coucher, de 0 à 1. */
  glow: number;
}
type Key = [elevation: number, top: string, bottom: string, dark: number, glow: number];
const RISING: Key[] = [
  [-16, "#0a1230", "#2b3b75", 0.68, 0],
  [-8, "#101b44", "#46528c", 0.6, 0],
  [1, "#2b4c90", "#f3a77c", 0.24, 1],
  [12, "#1f68ac", "#c3e6f6", 0, 0],
];
const SETTING: Key[] = [
  [-14, "#0a1230", "#2b3b75", 0.68, 0],
  [-6, "#18214f", "#7a5a93", 0.56, 0.3],
  [1, "#37407f", "#f58f5c", 0.32, 1],
  [12, "#1f68ac", "#cdeaf5", 0, 0],
];
export function sky(elevation: number, rising: boolean): Sky {
  const keys = rising ? RISING : SETTING;
  const e = Math.min(keys[3]![0], Math.max(keys[0]![0], elevation));
  const i = Math.max(1, keys.findIndex((k) => e <= k[0]));
  const [a, b] = [keys[i - 1]!, keys[i]!];
  const t = (e - a[0]) / (b[0] - a[0]);
  return {
    top: mix(hex(a[1]), hex(b[1]), t),
    bottom: mix(hex(a[2]), hex(b[2]), t),
    dark: a[3] + (b[3] - a[3]) * t,
    glow: a[4] + (b[4] - a[4]) * t,
  };
}

export interface Sun {
  elevation: number;
  rising: boolean;
  /** Avancement du jour, ou de la nuit si le soleil est couché, de 0 à 1. */
  progress: number;
}
const DAY = 86_400_000;
/** Lit sun.sun. Sans elle, le thème de Home Assistant décide : sombre = nuit, clair = plein jour. */
export function readSun(e: EntityState | undefined, darkMode: boolean, now: number): Sun {
  const elevation = e?.a.elevation;
  if (typeof elevation !== "number") return { elevation: darkMode ? -30 : 40, rising: false, progress: 0.35 };
  const rise = Date.parse(String(e!.a.next_rising));
  const set = Date.parse(String(e!.a.next_setting));
  const [from, to] = e!.s === "above_horizon" ? [rise - DAY, set] : [set - DAY, rise];
  const p = (now - from) / (to - from);
  return { elevation, rising: e!.a.rising === true, progress: Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0.5 };
}

/** Maison et arbres : largeur et hauteur dans le repère de la scène. */
export const HOUSE = { left: 615, width: 557, height: 238 };
const ROW = 64;

export interface Layout {
  /** Hauteur de l'illustration, en px. */
  h: number;
  /** Texte retenu, du plus long (0) au plus court. */
  text: number;
  /** Pixels par unité de la scène. */
  scale: number;
  /** Bord gauche de la maison, en px. */
  house: number;
}
/**
 * Choisit le texte le plus long qui laisse une maison bien visible, soit entre
 * le titre et les boutons, soit sous eux. Le header ne grandit de 30 px que si
 * aucun texte ne convient, donc surtout sur téléphone.
 * `grow` à 0 garde la hauteur demandée telle quelle.
 * `ends` : bord droit de chaque texte possible ; `right` : bord gauche des boutons.
 */
export function arrange(W: number, H: number, ends: number[], right: number, grow = 30): Layout {
  const wanted = 0.8 * Math.min((H - 4) / HOUSE.height, (W - 20) / HOUSE.width);
  let last!: Layout;
  for (const h of new Set([H, H + grow]))
    for (const [text, end] of ends.entries()) {
      // Un texte qui passerait sous les boutons serait coupé.
      if (end + 12 > right && text < ends.length - 1) continue;
      const between = Math.min((h - 4) / HOUSE.height, (right - end - 32) / HOUSE.width);
      const under = Math.min((h - ROW + 4) / HOUSE.height, (W - 20) / HOUSE.width);
      const scale = Math.max(between, under);
      const size = scale * HOUSE.width;
      const house = between >= under ? end + 16 + (right - end - 32 - size) * 0.7 : (W - size) * (W < 600 ? 0.5 : 0.62);
      last = { h, text, scale, house };
      if (scale >= wanted) return last;
    }
  return last;
}
