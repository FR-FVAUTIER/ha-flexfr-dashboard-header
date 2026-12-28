import { maquette } from "./maquette.ts";
import { papier } from "./papier.ts";
import { illustre } from "./scene.ts";
import { HOUSE, applyEvent, arrange, coverPosition, css, hex, live, mix, readSun, sky, weatherKind } from "./state.ts";
import type { EntityEvent, RGB, States } from "./state.ts";

type Room = "living_room" | "kitchen" | "bedroom" | "entrance";
interface Config {
  title?: string;
  height?: number;
  collapse_on_scroll?: boolean;
  style?: string;
  height_phone?: number;
  animation?: boolean;
  weather?: string;
  temperature?: string;
  lights?: Partial<Record<Room, string>>;
  shutter?: string;
  door?: string;
}
interface Hass {
  language: string;
  themes?: { darkMode?: boolean };
  connection: {
    subscribeMessage<T>(cb: (msg: T) => void, msg: object): Promise<() => Promise<void>>;
  };
}
interface HuiRoot extends HTMLElement {
  lovelace?: { editMode: boolean; config: { title?: string; fva_header?: Config; views: { title?: string; subview?: boolean }[] } };
  _curView?: number | string;
  requestUpdate(): void;
}

const TEXT = {
  fr: { on: (n: number) => (n ? `${n} lampe${n > 1 ? "s" : ""} allumée${n > 1 ? "s" : ""}` : "lampes éteintes"), open: "Porte ouverte", closed: "Porte fermée" },
  en: { on: (n: number) => (n ? `${n} light${n > 1 ? "s" : ""} on` : "lights off"), open: "Door open", closed: "Door closed" },
};
const words = (lang: string): (typeof TEXT)["fr"] => (lang.startsWith("fr") ? TEXT.fr : TEXT.en);
const NIGHT: RGB = [13, 20, 58];
const ORANGE: RGB = [255, 150, 90];
const GREY: RGB = [92, 108, 128];
const ROW = 64;
const TABS = 48;
const PHONE = 600;
const SCENES: Record<string, () => string> = { illustre, maquette, papier };
/** Barre d'état ou encoche du téléphone : le ciel passe dessous, pas les boutons. */
const inset = (side: string): string => `var(--safe-area-inset-${side},0px)`;
const TOP = inset("top");

const hassOf = (): Hass | undefined => (document.querySelector("home-assistant") as (HTMLElement & { hass?: Hass }) | null)?.hass;

const STYLE = `
:host{display:block;position:relative;height:calc(var(--fva-h) + ${TOP});overflow:hidden;color:#fff;background:var(--fva-sky,#1f68ac);transition:height .28s ease;font-family:var(--ha-font-family-body,Roboto,sans-serif)}
:host([fold]){height:calc(${ROW}px + ${TOP})}
svg{position:absolute;left:0;bottom:0;width:100%;height:calc(var(--fva-h) + ${TOP});display:block;transition:opacity .22s}
:host([fold]) svg{opacity:0}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,#0a123070,#0a123000 min(46%,520px));pointer-events:none}
:host([phone]) .shade{background:linear-gradient(#0a123066,#0a123000 70px)}
.row{position:absolute;top:${TOP};left:var(--fva-l,18px);right:var(--fva-r,14px);height:${ROW}px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.text{min-width:0;text-shadow:0 1px 5px #0a123080}
.title{font-size:24px;line-height:1.15;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:14.5px;line-height:1.3;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub:empty,:host([fold]) .sub,[hidden]{display:none!important}
.pill{font:600 14px/1 inherit;font-family:inherit;flex:none;display:flex;align-items:center;gap:8px;height:36px;padding:0 13px;border:0;border-radius:18px;background:#0c1738c0;color:#fff;cursor:pointer;white-space:nowrap}
.pill::before{content:"";width:10px;height:10px;border-radius:5px;background:#5fd08a}
.pill.alert{background:#a3261f}.pill.alert::before{background:#fff}
.pill:focus-visible{outline:3px solid #ffcb3d;outline-offset:2px}
:host([phone]) .title{font-size:20px}:host([phone]) .sub{font-size:13px}
:host([phone][fold][tabs]) .text{display:none}:host([phone][fold]) .row{justify-content:flex-end}:host([phone][fold]:not([tabs])) .row{justify-content:space-between}
.pill.dot{width:36px;padding:0;justify-content:center;font-size:0;gap:0}.pill.dot::before{width:12px;height:12px;border-radius:6px}
.li{transition:opacity .7s}.leaf{transition:transform .8s;transform-box:fill-box;transform-origin:0 50%}.cur{transition:transform 1.2s linear}
.cl{animation:dr 90s linear infinite alternate}.cl:nth-child(2){animation-duration:130s;animation-direction:alternate-reverse}
.rn{animation:rn .7s linear infinite}.sn{animation:sn 9s linear infinite}
@keyframes dr{from{transform:translateX(-50px)}to{transform:translateX(70px)}}
@keyframes rn{to{transform:translate(-14px,70px)}}
@keyframes sn{to{transform:translate(20px,120px)}}
:host([still]),:host([still]) *{animation:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){:host,*{animation:none!important;transition:none!important}}`;

/** Réglages posés sur la barre native : ses boutons et ses onglets restent ceux de Home Assistant. */
// `!important` : un autre module de header installé à côté efface --header-height à chaque changement de vue.
const ROOT_STYLE = `
:host([fva]){--header-height:var(--fva-bar)!important}
:host([fva]) .header{background:none;backdrop-filter:none;padding:0;width:var(--ha-top-app-bar-width,var(--mdc-top-app-bar-width,100%))}
:host([fva]) .toolbar{position:absolute;top:${TOP};left:0;right:0;height:${ROW}px;padding:0 calc(12px + ${inset("right")}) 0 12px;border:0;color:#fff;pointer-events:none;justify-content:space-between}
:host([fva]) .narrow .toolbar{padding:0 calc(4px + ${inset("right")}) 0 calc(4px + ${inset("left")})}
:host([fva]) .toolbar>*{pointer-events:auto}
:host([fva]) .main-title{visibility:hidden;pointer-events:none}
:host([fva]) .action-items{margin-inline-start:auto;gap:8px;--ha-icon-button-size:42px;--mdc-icon-button-size:42px}
:host([fva]) .action-items ha-icon-button{border-radius:50%;background:#0c1738c0}
:host([fva]) ha-tab-group{position:absolute;top:var(--fva-h);left:0;right:0;height:${TABS}px;background:var(--card-background-color);color:var(--primary-text-color);border-bottom:1px solid var(--divider-color);box-sizing:border-box;--ha-tab-active-text-color:var(--primary-text-color);--ha-tab-indicator-color:var(--primary-color);padding-right:${inset("right")};transition:top .28s ease}
:host([fva]) .narrow ha-tab-group{padding-left:${inset("left")}}
:host([fva]) ha-tab-group::part(scroll-button){background:var(--card-background-color);box-shadow:inset 0 -1px var(--divider-color)}
:host([fva]) ha-tab-group-tab{--ha-tab-group-tab-height:${TABS}px}
:host([fva][fva-fold]) ha-tab-group{padding:0!important;top:8px;left:var(--fva-tl,160px);right:var(--fva-tr,220px);background:none;border:0;color:#fff;--ha-tab-active-text-color:#fff;--ha-tab-indicator-color:#fff;transition:none}
:host([fva][fva-fold]) ha-tab-group::part(scroll-button){background:var(--fva-sky);box-shadow:none}
@media(pointer:coarse){:host([fva]) ha-tab-group::part(scroll-button){display:none}}
@media(prefers-reduced-motion:reduce){:host([fva]) ha-tab-group{transition:none}}`;

class FvaHeader extends HTMLElement {
  root!: HuiRoot;
  private config: Config = {};
  private key = "";
  private states: States = {};
  private stop?: () => void;
  private timer?: number;
  /** Zone libre du ciel, en unités de la scène, où passent le soleil et la lune. */
  private orbit: [number, number] = [0, 0];
  private text = 0;
  private shown = "";
  private painted = "";
  private fills: [Element, string, RGB][] = [];
  private dressed = "";
  private measured = "";
  // Le repli anime la hauteur : seule une largeur qui change demande une nouvelle mise en page.
  private readonly resize = new ResizeObserver(() => {
    const now = this.widths();
    if (now !== this.measured) this.layout();
  });
  private readonly onScroll = (): void => this.fold();
  private readonly onResize = (): void => this.layout();

  constructor() {
    super();
    const s = this.attachShadow({ mode: "open" });
    s.innerHTML = `<style>${STYLE}</style><svg></svg><div class="shade"></div><div class="row"><div class="text"><div class="title"></div><div class="sub"></div></div><button class="pill" hidden></button></div>`;
    this.one(".pill").addEventListener("click", () =>
      this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: this.config.door } })),
    );
  }

  connectedCallback(): void {
    this.resize.observe(this);
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onResize);
    this.timer = window.setInterval(() => this.draw(), 15_000);
    this.subscribe();
  }

  disconnectedCallback(): void {
    this.resize.disconnect();
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("resize", this.onResize);
    clearInterval(this.timer);
    this.stop?.();
    this.stop = undefined;
  }

  /** Appelé à chaque rendu de la barre : ne relance l'abonnement que si la configuration a changé. */
  update(config: Config): void {
    const key = JSON.stringify(config);
    if (key !== this.key) {
      this.key = key;
      this.config = config;
      this.dress();
      if (this.isConnected) this.subscribe();
    }
    // Les boutons de la barre peuvent changer d'une vue à l'autre.
    const toolbar = this.root.shadowRoot!.querySelector(".toolbar");
    for (const e of toolbar?.children ?? []) this.resize.observe(e);
    this.layout();
  }

  /** Pose le dessin du style choisi. Un style inconnu donne le dessin par défaut. */
  private dress(): void {
    const style = Object.hasOwn(SCENES, this.config.style ?? "") ? this.config.style! : "illustre";
    if (style === this.dressed) return;
    this.dressed = style;
    this.one("svg").outerHTML = SCENES[style]!();
    // Les couleurs de jour sont lues une fois, puis mélangées à la nuit. Les intérieurs éclairés n'y passent pas.
    this.fills = [...this.shadowRoot!.querySelectorAll('.land [fill^="#"],.land [stroke^="#"],pattern [stroke^="#"]')]
      .filter((e) => !e.closest(".li"))
      .flatMap((e) =>
        ["fill", "stroke"].flatMap((a): [Element, string, RGB][] => {
          const c = e.getAttribute(a);
          return c?.startsWith("#") ? [[e, a, hex(c)]] : [];
        }),
      );
  }

  private one<T extends HTMLElement>(sel: string): T {
    return this.shadowRoot!.querySelector<T>(sel)!;
  }
  private each(sel: string, f: (e: SVGElement) => void): void {
    this.shadowRoot!.querySelectorAll<SVGElement>(sel).forEach(f);
  }

  private subscribe(): void {
    this.stop?.();
    this.states = {};
    const c = this.config;
    const ids = ["sun.sun", c.weather, c.temperature, c.shutter, c.door, ...Object.values(c.lights ?? {})].filter((i): i is string => typeof i === "string");
    let active = true;
    let off: (() => Promise<void>) | undefined;
    this.stop = () => {
      active = false;
      void off?.().catch(() => undefined);
    };
    hassOf()
      ?.connection.subscribeMessage<EntityEvent>(
        (ev) => {
          if (!active) return;
          this.states = applyEvent(this.states, ev);
          this.draw();
        },
        { type: "subscribe_entities", entity_ids: [...new Set(ids)] },
      )
      .then((u) => {
        off = u;
        if (!active) void u().catch(() => undefined);
      })
      .catch((err: unknown) => console.error("fva-header : abonnement aux entités refusé", err));
  }

  private fold(relayout = true): void {
    const on = this.config.collapse_on_scroll !== false && window.scrollY > 24;
    if (on === this.hasAttribute("fold")) return;
    this.toggleAttribute("fold", on);
    this.root.toggleAttribute("fva-fold", on);
    // Déplié, la pastille peut retrouver son texte : la mise en page est à refaire.
    if (relayout) on ? this.place() : this.layout();
  }

  private widths(): string {
    const { left, right } = this.edges();
    return [this.clientWidth, left, right, this.one(".row").offsetTop].map(Math.round).join();
  }

  /** Bords utiles de la barre native, en px depuis la gauche du header. */
  private edges(): { left: number; right: number } {
    const box = this.getBoundingClientRect();
    const bar = this.root.shadowRoot!.querySelector(".toolbar");
    const nav = bar?.querySelector("ha-menu-button,ha-icon-button-arrow-prev")?.getBoundingClientRect();
    const actions = bar?.querySelector(".action-items")?.getBoundingClientRect();
    return { left: nav?.width ? nav.right - box.left + 8 : 18, right: actions?.width ? actions.left - box.left - 10 : box.width - 14 };
  }

  /** Replié, tout tient sur une ligne. Sur téléphone, les onglets prennent la place du titre. */
  private place(): void {
    const { left, right } = this.edges();
    const W = this.clientWidth;
    const pill = this.one(".pill");
    if (this.hasAttribute("fold")) pill.classList.toggle("dot", W < 900 || pill.classList.contains("dot"));
    const title = this.hasAttribute("phone") ? left : left + this.one(".title").scrollWidth + 12;
    this.root.style.setProperty("--fva-tl", `${title}px`);
    this.root.style.setProperty("--fva-tr", `${W - right + (pill.hidden ? 0 : pill.offsetWidth + 8)}px`);
  }

  /** Répartit titre, pastille et maison dans la place disponible. */
  private layout(): void {
    const W = this.clientWidth;
    if (!W) return;
    this.measured = this.widths();
    const tabs = this.root.shadowRoot!.querySelector(".toolbar ha-tab-group") ? TABS : 0;
    const phone = W < PHONE;
    this.toggleAttribute("phone", phone);
    this.toggleAttribute("tabs", tabs > 0);
    this.toggleAttribute("still", this.config.animation === false);
    this.fold(false);

    const { left, right } = this.edges();
    this.style.setProperty("--fva-l", `${left}px`);
    this.style.setProperty("--fva-r", `${W - right}px`);

    const folded = this.hasAttribute("fold");
    this.removeAttribute("fold");
    const title = this.one(".title");
    const sub = this.one(".sub");
    const pill = this.one(".pill");
    const ends = this.texts().map((t) => {
      sub.textContent = t;
      return left + Math.max(title.scrollWidth, sub.scrollWidth);
    });
    pill.classList.remove("dot");
    if (!pill.hidden && ends.at(-1)! + 12 + pill.offsetWidth > right) pill.classList.add("dot");
    const free = pill.hidden ? right : right - pill.offsetWidth - 8;

    // Un téléphone couché est large mais peu haut : il garde la hauteur prévue pour le téléphone.
    const low = window.innerHeight < 500;
    const own = phone || low ? Number(this.config.height_phone ?? NaN) : NaN;
    const height = Number(this.config.height ?? 130);
    const asked = Number.isFinite(own) ? own : Number.isFinite(height) ? height : 130;
    // Sur un écran peu haut, l'illustration laisse la place aux cartes.
    const most = Math.max(80, window.innerHeight * (low ? 0.25 : 0.35));
    const H = Math.min(260, most, Math.max(80, asked));
    const { h, text, scale, house } = arrange(W, H, ends, free, Number.isFinite(own) ? 0 : 30);
    this.text = text;
    sub.textContent = this.texts()[text]!;
    this.toggleAttribute("fold", folded);

    const x0 = HOUSE.left - house / scale;
    const tall = h + this.one(".row").offsetTop;
    const w = W / scale;
    const end = HOUSE.left + HOUSE.width;
    this.one("svg").setAttribute("viewBox", `${x0} ${398 - tall / scale} ${w} ${tall / scale}`);
    const stretch = Math.max(2.4, (880 - x0) / 1270, (x0 + w - 880) / 710);
    this.each(".wide", (e) => e.setAttribute("transform", `translate(880 0) scale(${stretch.toFixed(2)} 1) translate(-880 0)`));

    // Le soleil passe dans le plus grand espace libre, sinon au-dessus de la baie vitrée.
    const beside = (h - 4) / HOUSE.height <= scale * 1.3;
    const gaps: [number, number][] = [
      [x0 + (beside ? ends[text]! : 0) / scale + 34, HOUSE.left - 20],
      [end + 20, x0 + (beside ? free : W) / scale - 34],
    ];
    const [a, b] = gaps[0]![1] - gaps[0]![0] > gaps[1]![1] - gaps[1]![0] ? gaps[0]! : gaps[1]!;
    this.orbit = b - a > 60 ? [Math.max(a, b - 700), b] : [925, 1080];

    this.root.style.setProperty("--fva-h", `${h}px`);
    this.root.style.setProperty("--fva-bar", `${h + tabs}px`);
    this.painted = "";
    this.draw();
    this.place();
  }

  /** Les sous-titres possibles, du plus complet au plus court. */
  private texts(): string[] {
    const c = this.config;
    const lang = hassOf()?.language ?? "fr";
    const now = Date.now();
    const temp = live(this.states, c.temperature);
    const lights = Object.values(c.lights ?? {}).flatMap((id) => live(this.states, id) ?? []);
    const time = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit" }).format(now);
    const date = new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long" }).format(now);
    const degrees = temp && Number.isFinite(Number(temp.s)) ? `${new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(Number(temp.s))} ${String(temp.a.unit_of_measurement ?? "°C")}` : "";
    const lamps = lights.length ? words(lang).on(lights.filter((e) => e.s === "on").length) : "";
    return [[`${date[0]!.toUpperCase()}${date.slice(1)}, ${time}`, degrees, lamps], [time, degrees, lamps], [time, degrees]].map((p) => p.filter(Boolean).join(" · "));
  }

  private draw(): void {
    const c = this.config;
    const hass = hassOf();
    const t = words(hass?.language ?? "fr");
    const now = Date.now();

    const lights = Object.entries(c.lights ?? {}).map(([room, id]) => ({ room, e: live(this.states, id) }));
    const known = lights.filter((l) => l.e);
    const on = new Set(known.filter((l) => l.e!.s === "on").map((l) => l.room));
    const door = live(this.states, c.door);
    const cover = live(this.states, c.shutter);
    const open = door?.s === "on";
    const pos = coverPosition(cover);
    const weather = live(this.states, c.weather);

    const view = this.root.lovelace?.config.views[Number(this.root._curView)];
    this.one(".title").textContent = (view?.subview ? view.title : c.title) || this.root.lovelace?.config.title || view?.title || "Home";
    const pill = this.one(".pill");
    pill.hidden = !door;
    pill.textContent = open ? t.open : t.closed;
    pill.title = pill.textContent;
    pill.classList.toggle("alert", open);

    // Un texte qui change de longueur peut changer la répartition : on la refait une fois.
    const texts = this.texts();
    this.one(".sub").textContent = texts[this.text]!;
    const shown = [this.one(".title").textContent, pill.hidden, open, ...texts.map((x) => x.length)].join();
    if (shown !== this.shown) {
      this.shown = shown;
      this.layout();
      return;
    }

    const sun = readSun(this.states["sun.sun"], hass?.themes?.darkMode === true, now);
    const kind = weatherKind(weather?.s);
    this.paint(sun.elevation, sun.rising, sun.progress, kind);

    const { dark } = sky(sun.elevation, sun.rising);
    this.each("[data-l]", (e) => {
      const room = e.dataset.l!;
      const { g } = e.dataset;
      const glow = g ? (g === "pos" ? pos / 100 : 1) : room === "living_room" ? (0.5 * pos) / 100 : 0.35;
      e.style.opacity = String(on.has(room) ? (e.closest(".glow") ? dark * glow : 1) : 0);
    });
    this.each("[data-on=door]", (e) => (e.style.opacity = open ? "1" : "0"));
    this.each(".leaf", (e) => (e.style.transform = open ? "scaleX(.24)" : "none"));
    this.each(".cur", (e) => (e.style.transform = `translateY(${(-Number(e.dataset.h ?? 62) * pos) / 100}px)`));
  }

  /** Repeint ciel et paysage, seulement si quelque chose a bougé. */
  private paint(elevation: number, rising: boolean, progress: number, kind: ReturnType<typeof weatherKind>): void {
    const key = [elevation.toFixed(1), rising, progress.toFixed(3), kind].join();
    if (key === this.painted) return;
    this.painted = key;
    const { top, bottom, dark, glow } = sky(elevation, rising);
    const wet = { clear: 0, clouds: 0.25, rain: 0.62, snow: 0.62 }[kind];
    const grey = mix(GREY, NIGHT, dark);
    const skyTop = css(mix(top, grey, wet));
    this.each(".s0", (e) => (e.style.stopColor = skyTop));
    this.each(".s1", (e) => (e.style.stopColor = css(mix(bottom, mix([190, 204, 218], NIGHT, dark), wet))));
    this.root.style.setProperty("--fva-sky", skyTop);
    for (const [e, a, c] of this.fills) e.setAttribute(a, css(mix(mix(mix(c, grey, wet * 0.25), ORANGE, glow * 0.14), NIGHT, dark)));

    const [from, to] = this.orbit;
    const x = (from + (to - from) * progress).toFixed(1);
    const veil = Math.max(0, 1 - wet * 1.7);
    const up = elevation > -2;
    const ySun = 300 - 105 * Math.min(1, Math.sin((elevation * Math.PI) / 180) * 1.9);
    const yMoon = 300 - 105 * Math.sin(Math.PI * progress);
    this.each(".sun", (e) => {
      e.setAttribute("transform", `translate(${x} ${ySun.toFixed(1)})`);
      e.style.opacity = String(up ? veil : 0);
    });
    this.each(".moon", (e) => {
      e.setAttribute("transform", `translate(${x} ${yMoon.toFixed(1)})`);
      e.style.opacity = String(up ? 0 : Math.min(1, dark * 1.6) * veil);
    });
    this.each(".nt", (e) => (e.style.opacity = String(dark)));
    this.each(".wet", (e) => (e.style.opacity = String(wet * 0.35)));
    const show = (sel: string, o: number): void => this.each(sel, (e) => (e.style.opacity = String(Math.max(0, o))));
    show(".str", (dark - 0.35) * 2.8 * (1 - wet * 1.5));
    show(".cA", kind === "clear" ? 1 - dark * 0.8 : 0);
    show(".cB", kind === "clear" ? 0 : kind === "clouds" ? 1 - dark * 0.75 : 0.75 - dark * 0.65);
    this.each(".pl", (e) => (e.style.display = kind === "rain" ? "" : "none"));
    this.each(".ne,.sno", (e) => (e.style.display = kind === "snow" ? "" : "none"));
  }
}

/** Pose, met à jour ou retire le header dans la barre d'un dashboard. */
function sync(root: HuiRoot): void {
  const shadow = root.shadowRoot;
  const bar = shadow?.querySelector(".header");
  if (!shadow || !bar || !root.lovelace) return;
  const config = root.lovelace.config.fva_header;
  let el = bar.querySelector<FvaHeader>("fva-header");
  if (!config || root.lovelace.editMode) {
    if (!el) return;
    el.remove();
    for (const a of ["fva", "fva-fold"]) root.removeAttribute(a);
    for (const p of ["--fva-h", "--fva-bar", "--fva-sky", "--fva-tl", "--fva-tr"]) root.style.removeProperty(p);
    return;
  }
  if (!shadow.querySelector("#fva-style")) {
    const style = document.createElement("style");
    style.id = "fva-style";
    style.textContent = ROOT_STYLE;
    shadow.append(style);
  }
  root.setAttribute("fva", "");
  if (!el) {
    el = document.createElement("fva-header") as FvaHeader;
    el.root = root;
    bar.prepend(el);
  }
  el.update(config);
}

async function start(): Promise<void> {
  customElements.define("fva-header", FvaHeader);
  await customElements.whenDefined("hui-root");
  const proto = customElements.get("hui-root")!.prototype as { updated?(c: unknown): void };
  const updated = proto.updated;
  proto.updated = function (this: HuiRoot, changed: unknown): void {
    updated?.call(this, changed);
    try {
      sync(this);
    } catch (err) {
      console.error("fva-header", err);
    }
  };
  // Un dashboard déjà affiché au chargement du fichier est à rafraîchir une fois.
  const deep = (n: ParentNode | null | undefined, sel: string): HTMLElement | null | undefined => n?.querySelector<HTMLElement>(sel);
  const main = deep(deep(document, "home-assistant")?.shadowRoot, "home-assistant-main")?.shadowRoot;
  (deep(deep(main, "ha-panel-lovelace")?.shadowRoot, "hui-root") as HuiRoot | null | undefined)?.requestUpdate();
}
if (!customElements.get("fva-header")) void start();
