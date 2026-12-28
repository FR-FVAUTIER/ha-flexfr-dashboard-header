// Style « papier » : des feuilles découpées, posées les unes sur les autres.
import { frame, rep } from "./scene.ts";

const RED = "#e4572e";
const CREAM = "#fdf0d5";
const TEAL = "#1f7a8c";
const OCHRE = "#f2b134";
const GREEN = "#2a9d6f";
const GLASS = "#457b9d";
const LIT = "#ffd166";

const P = (d: string, fill: string, attr = ""): string => `<path d="${d}" fill="${fill}" ${attr}/>`;
// L'ombre est faite de copies décalées : un filtre SVG ralentirait les téléphones.
const sheet = (d: string, fill: string): string => `${[1, 2.1, 3.3].map((y) => P(d, "#0a1830", `transform="translate(${y * 0.35} ${y})" opacity=".12"`)).join("")}${P(d, fill)}`;
const lit = (room: string, d: string): string => `<g class="li" data-l="${room}">${P(d, LIT)}</g>`;
const disc = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z`;

const tree = (x: number, y: number, s: number, fill: string): string =>
  `<g transform="translate(${x} ${y}) scale(${s})">${sheet("M-3 0h6v-34h-6z", "#7a4b32")}${sheet("M0-86c22 6 27 30 19 46-6 12-32 12-38 0-8-16-3-40 19-46z", fill)}<path d="M0-14v-52M0-34l11-10M0-44l-10-10" stroke="${CREAM}" stroke-width="2" fill="none" opacity=".7"/></g>`;
const wide = (body: string): string => `<g class="wide"><g transform="translate(600 128) scale(.7143 1.35)">${body}</g></g>`;
const near = (body: string): string => `<g transform="translate(602 128) scale(1.35)">${body}</g>`;

const house = `${sheet("M196 40h20v50h-20z", CREAM)}${sheet("M192 36h28v8h-28z", RED)}
${sheet("M222 112h112v66H222z", OCHRE)}${rep(8, (i) => P(`M${230 + i * 13} 118h2v60h-2z`, "#d9982a"))}${sheet("M212 104h132v12H212z", TEAL)}
${sheet("M242 126h76v52h-76z", CREAM)}${P("M247 131h66v47h-66z", GLASS)}${lit("living_room", "M247 131h66v47h-66z")}${P("M279 131h3v47h-3z", CREAM)}
<g clip-path="url(#pb)"><g class="cur" data-h="48">${rep(8, (i) => `${P(`M247 ${131 + i * 6}h66v6h-66z`, "#cfd9dc")}${P(`M247 ${131 + i * 6}h66v4.6h-66z`, "#ffffff")}`)}</g></g>
${sheet("M100 92h124v86H100z", CREAM)}${P("M112 92L162 44l50 48z", CREAM)}${sheet("M86 100L162 32l76 68-10 10-66-59-66 59z", RED)}
<g class="sno">${sheet("M97 90L162 32l65 58-7 2-9-6-10 1-9-9-11 0-19-17-20 18-10 0-9 8-10 0-9 7z", "#ffffff")}${sheet("M210 104h136v6c-20 5-34-1-52 2s-50 3-84-1z", "#ffffff")}${P("M191 34h30v5h-30z", "#ffffff")}</g>
${sheet(disc(162, 80, 13), TEAL)}${P(disc(162, 80, 9), GLASS)}${lit("bedroom", disc(162, 80, 9))}${P("M161 71h2v18h-2zM153 79h18v2h-18z", CREAM)}
${sheet("M112 112h38v34h-38z", TEAL)}${P("M116 116h30v26h-30z", GLASS)}${lit("kitchen", "M116 116h30v26h-30z")}${P("M130 116h2.500v26h-2.500zM116 128h30v2.500h-30z", CREAM)}${sheet("M108 146h46v6h-46z", RED)}
${sheet("M170 178v-46c0-18 34-18 34 0v46z", RED)}<g data-on="door">${P("M175 178v-44c0-12 24-12 24 0v44z", "#f7c873")}${P("M181 146h12v14h-12z", "#ffffff")}</g>
<g class="leaf">${P("M175 178v-44c0-12 24-12 24 0v44z", "#1f5f6e")}${P(disc(194, 154, 2.5), OCHRE)}${P("M181 138c0-6 12-6 12 0v8h-12z", "#a8dadc")}<g class="li" data-l="entrance">${P("M181 138c0-6 12-6 12 0v8h-12z", LIT)}</g></g>`;

export const papier = (): string =>
  frame({
    defs: '<clipPath id="pb"><path d="M247 131h66v47h-66z"/></clipPath>',
    sun: `${P(disc(0, 1.5, 27), "#0a1830", 'opacity=".12"')}<circle r="26" fill="#f9c74f"/>${P(disc(0, 1.5, 18), "#0a1830", 'opacity=".1"')}<circle r="17" fill="#ffe08a"/>`,
    moon: '<path d="M6-21A21 21 0 1 0 18 13 17 17 0 0 1 6-21z" fill="#0a1830" opacity=".25" transform="translate(1 3)"/><path d="M6-21A21 21 0 1 0 18 13 17 17 0 0 1 6-21z" fill="#f4ecd0"/>',
    cloud: (x, y, s, o = 1) => `<g transform="translate(${x} ${y}) scale(${s * 0.9})" opacity="${o}">${["#0a1830", "#fff"].map((c, i) => P("M4 0c-16 0-16-20 0-21 2-18 28-20 35-6 14-7 29 3 27 15 13 0 13 12 1 12z", c, i ? "" : 'opacity=".14" transform="translate(1 2.500)"')).join("")}</g>`,
    land: `<g class="land">
${wide(sheet("M-1400 130C-1200 70-1050 90-900 118S-640 60-460 100-200 70-60 112 160 60 300 104 520 70 700 110 1100 90 1400 120V260H-1400z", "#a8dadc") + sheet("M-1400 140C-1100 110-900 150-640 128S-260 150-80 128 260 148 420 126 760 150 1400 130V260H-1400z", "#57b8a5"))}
${near(`${rep(46, (i) => (Math.abs(i * 137 - 4000 - 180) < 230 ? "" : tree(i * 137 - 4000 + ((i * 53) % 60), 160 + ((i * 7) % 6), 0.66 + ((i * 29) % 30) / 100, i % 3 ? TEAL : GREEN)))}${tree(60, 172, 1.05, TEAL)}${tree(366, 172, 1.2, GREEN)}${house}`)}
${wide(sheet("M-1400 172C-1000 166-600 176-260 172S60 177 160 176 420 177 700 172 1100 177 1400 172V260H-1400z", GREEN))}
<g class="sno">${wide(P("M-1400 172C-1000 166-600 176-260 172S60 177 160 176 420 177 700 172 1100 177 1400 172V260H-1400z", "#eef4ff"))}</g>
${near(sheet("M168 177h40c4 10 26 14 40 24H120c18-8 40-14 48-24z", CREAM))}
${wide(sheet("M-1400 190C-1000 184-700 193-400 189S-20 193 90 190 160 194 240 191 600 189 800 191 1100 187 1400 190V260H-1400z", "#1d7a5a"))}
<g class="sno">${wide(P("M-1400 190C-1000 184-700 193-400 189S-20 193 90 190 160 194 240 191 600 189 800 191 1100 187 1400 190V260H-1400z", "#ffffff"))}</g>
${near(rep(120, (i) => { const x = i * 55 - 4000 + ((i * 37) % 30); return x > 105 && x < 262 ? "" : `<g transform="translate(${x} ${193 + (i % 3) * 2})"><path d="M0 0v-9" stroke="#57b8a5" stroke-width="1.6"/>${P(disc(0, -11, 3.2), [RED, OCHRE, CREAM][i % 3]!)}</g>`; }))}</g>
<g class="glow">${near(`<path class="li" data-l="living_room" d="M247 179h66l22 20H236z" fill="${LIT}" opacity=".5"/><path class="li" data-l="entrance" d="M174 179h26l16 20h-54z" fill="${LIT}"/>`)}</g>`,
  });
