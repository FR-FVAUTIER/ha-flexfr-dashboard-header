// Style « maquette » : images 3D calculées à l'avance, superposées selon l'état de la maison.
import { BAY, IMAGES, PANES, TRAVEL } from "./maquette-images.ts";
import { frame, rep } from "./scene.ts";

// Un px de l'image vaut K unités de la scène. X0 cale la maison au même endroit que dans les autres styles.
const K = 0.595;
const X0 = 395;
const Y0 = 160;
const TILE = 1664 * K;
const f = (n: number): string => n.toFixed(1);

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

export const maquette = (): string =>
  frame({
    defs: `<radialGradient id="pf" cx=".36" cy=".28" r=".8"><stop stop-color="#fff"/><stop offset=".55" stop-color="#f3f6fb"/><stop offset="1" stop-color="#b9c7dc"/></radialGradient>
<radialGradient id="so" cx=".38" cy=".32" r=".75"><stop stop-color="#fff3b8"/><stop offset=".6" stop-color="#ffd84d"/><stop offset="1" stop-color="#f0a92e"/></radialGradient>
<clipPath id="ba">${poly(BAY)}</clipPath>${ROOMS.map((r) => `<clipPath id="v-${r}">${PANES.filter(([k]) => k === r).map(([, q]) => poly(q)).join("")}</clipPath>`).join("")}`,
    // Les collines montent plus haut que dans les autres styles : le soleil et la lune aussi.
    sun: '<circle cy="-8" r="20" fill="url(#so)"/>',
    moon: '<path transform="translate(0 -8) scale(.9)" d="M6-21A21 21 0 1 0 18 13 17 17 0 0 1 6-21z" fill="#f6f0d5"/>',
    cloud: (x, y, s, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}">${puff(8, -9, 10)}${puff(52, -9, 10)}${puff(22, -15, 13)}${puff(39, -13, 12)}${puff(30, -7, 9)}</g>`,
    land: `${base("")}<g class="sno">${base("S")}</g>
<g data-on="door">${img("porteJour")}${img("porteNuit", 'class="nt"')}</g>
${ROOMS.map((r) => `<g class="glow">${img(`lampe_${r}`, `id="l-${r}" class="li" data-l="${r}" data-g="${r === "living_room" ? "pos" : 1}"`)}</g><g clip-path="url(#v-${r})"><g class="li" data-l="${r}">${img(`lampe_${r}`)}</g></g>`).join("")}
<g clip-path="url(#ba)"><g class="cur" data-h="${f(TRAVEL * K)}">${img("voletJour")}${img("voletNuit", 'class="nt"')}</g></g>
<rect class="wet" x="-20000" y="160" width="40000" height="238" fill="#5c6c80"/>`,
  });
