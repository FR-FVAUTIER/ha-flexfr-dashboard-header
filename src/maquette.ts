// Dessin de la maison : images 3D calculées à l'avance, superposées selon l'état de la maison.
import { BAY, IMAGES, PANES, TRAVEL } from "./maquette-images.ts";

// Un px de l'image vaut K unités de la scène. X0 cale la maison sur HOUSE (state.ts).
const K = 0.595;
const X0 = 395;
const Y0 = 160;
const TILE = 1664 * K;
const f = (n: number): string => n.toFixed(1);

const rep = (n: number, f: (i: number) => string): string => Array.from({length:n},(_,i)=>f(i)).join('');
/** Répète un décor sur les côtés, pour les écrans très larges. */
const copies = (id: string, ...xs: number[]): string => xs.map((x) => `<use href="#${id}" x="${x}"/>`).join('');

const img = (name: string, attr = ""): string => {
  const [url, x, y, w, h] = IMAGES[name]!;
  return `<image href="${url}" x="${f(X0 + x * K)}" y="${f(Y0 + y * K)}" width="${f(w * K)}" height="${f(h * K)}" preserveAspectRatio="none" ${attr}/>`;
};
/** Le paysage se répète des deux côtés. Un léger recouvrement évite les joints visibles. */
const tiles = (name: string, id: string): string =>
  `${img(name, `id="${id}"`).replace(`width="${f(TILE)}"`, `width="${f(TILE + 0.8)}"`)}${rep(16, (i) => `<use href="#${id}" x="${f((i < 8 ? i - 8 : i - 7) * TILE)}"/>`)}`;
const poly = (q: number[][]): string => `<path d="M${q.map(([x, y]) => `${f(X0 + x! * K)} ${f(Y0 + y! * K)}`).join("L")}z"/>`;

const ROOMS = ["living_room", "entrance", "kitchen", "bedroom"];
const base = (s: string): string =>
  `${tiles(`fondJour${s}`, `fj${s}`)}${img(`maisonJour${s}`)}<g class="nt">${tiles(`fondNuit${s}`, `fn${s}`)}${img(`maisonNuit${s}`)}</g>`;
const puff = (cx: number, cy: number, r: number): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pf)"/>`;

const cloud = (x: number, y: number, s: number, o = 1): string =>
  `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}">${puff(8, -9, 10)}${puff(52, -9, 10)}${puff(22, -15, 13)}${puff(39, -13, 12)}${puff(30, -7, 9)}</g>`;

// Les éléments animés portent une classe ou un attribut data-* lu par header.ts.
export const maquette = (): string => `<svg class="sv" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" class="s0"/><stop offset="1" class="s1"/></linearGradient>
<radialGradient id="pf" cx=".36" cy=".28" r=".8"><stop stop-color="#fff"/><stop offset=".55" stop-color="#f3f6fb"/><stop offset="1" stop-color="#b9c7dc"/></radialGradient>
<radialGradient id="so" cx=".38" cy=".32" r=".75"><stop stop-color="#fff3b8"/><stop offset=".6" stop-color="#ffd84d"/><stop offset="1" stop-color="#f0a92e"/></radialGradient>
<clipPath id="ba">${poly(BAY)}</clipPath>${ROOMS.map((r) => `<clipPath id="v-${r}">${PANES.filter(([k]) => k === r).map(([, q]) => poly(q)).join("")}</clipPath>`).join("")}</defs>
<rect x="-20000" y="-200" width="40000" height="700" fill="url(#s)"/>
<g class="str" fill="#fff"><g id="str">${rep(130,i=>`<circle cx="${(i*233+90)%3300-1900}" cy="${-20+(i*97)%270}" r="${.7+i%3*.35}"/>`)}</g>${copies("str",-6600,-3300,3300)}</g>
<g class="sun"><circle cy="-8" r="20" fill="url(#so)"/></g><g class="moon"><path transform="translate(0 -8) scale(.9)" d="M6-21A21 21 0 1 0 18 13 17 17 0 0 1 6-21z" fill="#f6f0d5"/></g>
<g class="cA"><g id="cA"><g class="cl">${cloud(320,190,.9)}</g><g class="cl">${cloud(1000,195,.9)}</g></g>${copies("cA",-2800,-1400,1300)}</g><g class="cB"><g id="cB"><g class="cl">${cloud(420,175,1.500)}${cloud(720,140,1.900)}</g><g class="cl">${cloud(600,90,1.700,.95)}${cloud(900,100,2.100)}${cloud(1090,190,1.300)}</g></g>${copies("cB",-2700,-1800,-900,900,1800)}</g>
${base("")}<g class="sno">${base("S")}</g>
<g data-on="door">${img("porteJour")}${img("porteNuit", 'class="nt"')}</g>
${ROOMS.map((r) => `<g class="glow">${img(`lampe_${r}`, `id="l-${r}" class="li" data-l="${r}" data-g="${r === "living_room" ? "pos" : 1}"`)}</g><g clip-path="url(#v-${r})"><g class="li" data-l="${r}">${img(`lampe_${r}`)}</g></g>`).join("")}
<g clip-path="url(#ba)"><g class="cur" data-h="${f(TRAVEL * K)}">${img("voletJour")}${img("voletNuit", 'class="nt"')}</g></g>
<rect class="wet" x="-20000" y="160" width="40000" height="238" fill="#5c6c80"/>
<g class="pl"><g class="rn"><g id="rn" stroke="#d8e8ff" stroke-width="1.500" opacity=".6">${rep(330,i=>`<path d="M${(i*89)%3500-2000} ${-110+(i*53)%540}l-4 20"/>`)}</g>${copies("rn",-3500,3500)}</g></g>
<g class="ne"><g class="sn"><g id="sn" fill="#fff">${rep(300,i=>`<circle cx="${(i*89)%3500-2000}" cy="${-150+(i*53)%600}" r="${1.300+i%3*.7}"/>`)}</g>${copies("sn",-3500,3500)}</g></g>
</svg>`;
