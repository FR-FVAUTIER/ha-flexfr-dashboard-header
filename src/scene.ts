// Dessin de la maison. Repère : sol à y = 364, maison entre x = 615 et x = 1172.
// Les éléments animés portent une classe ou un attribut data-* lu par header.ts.
const R = (x: number, y: number, w: number, h: number, f: string, o = ''): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
export const rep = (n: number, f: (i: number) => string): string => Array.from({length:n},(_,i)=>f(i)).join('');
/** Répète un décor sur les côtés, pour les écrans très larges. */
export const copies = (id: string, ...xs: number[]): string => xs.map((x) => `<use href="#${id}" x="${x}"/>`).join('');
const cloud = (x: number, y: number, s: number, o = 1): string => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M4 0c-15 0-15-19 1-20 1-16 25-21 33-7 13-9 30 0 28 13 14 0 15 14 2 14z" fill="#fff"/><path d="M4 0C-3 0-7-4-7-9c18 7 52 5 82-1 3 6-1 10-7 10z" fill="#b9cfe2"/></g>`;
const tree = (x: number, y: number, s: number): string => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="1" rx="34" ry="4" fill="#4f8a3e"/><path d="M-4 0c2-14 2-26 1-40h7c-1 14 0 26 3 40zM0-34l-14-16M2-36l15-18" fill="#6e4b34" stroke="#6e4b34" stroke-width="3"/><path d="M-6-104c14-10 32 0 32 14 14 4 16 24 4 30 0 14-20 20-30 12-12 8-32 2-32-12-14-6-12-26 2-30 0-10 10-20 24-14z" fill="#3f8742"/><path d="M-22-88c4-12 20-16 28-8-4 8-14 12-22 12M-30-62c2-8 10-12 18-10 0 8-8 14-18 10M0-74c8-8 20-6 24 2-6 6-18 8-24-2" fill="#67ab54"/><path d="M26-90c14 4 16 24 4 30 0 14-20 20-30 12 16-4 28-20 26-42z" fill="#2c6b39"/></g>`;
const lav = (x: number, y: number, s = 1): string => `<g transform="translate(${x} ${y}) scale(${s})">${[-10,-6,-2,2,6,10].map((k,i)=>`<path d="M${k*.4} 0Q${k*.6}-8 ${k}-${13+i%3*2}" stroke="#5d8a4a" stroke-width="1.5" fill="none"/><path d="M${k}-${12+i%3*2}l${k*.1}-8" stroke="#8b66c9" stroke-width="3.6" stroke-linecap="round"/>`).join('')}</g>`;
/* Une fenêtre : vitre éteinte, intérieur allumé, menuiserie. */
const win = (k: string, x: number, y: number, w: number, h: number, extra = ''): string => `${R(x-3,y-3,w+6,h+6,'#fffaf0')}${R(x,y,w,h,'#46627f')}<path d="M${x} ${y+h}L${x+w*.55} ${y}h${w*.25}L${x+w*.25} ${y+h}z" fill="#7f9db8"/><g class="li" data-l="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#w)"/>${extra}</g><path d="M${x+w/2} ${y}v${h}M${x} ${y+h*.42}h${w}" stroke="#fffaf0" stroke-width="2"/>${R(x-5,y+h+3,w+10,4,'#d9c7a6')}`;
const house = `<g transform="translate(880 364) scale(1.17) translate(-880 -362)">
<path d="M700 362h372l20 7H690z" fill="#3f7a38"/>
${R(846,192,22,44,'#c78a68')}${R(846,192,22,44,'url(#br)')}${R(861,192,7,44,'#8d5a42')}${R(842,187,30,7,'#e5d6bd')}
<path d="M724 258h188v104H724z" fill="#f6ead3"/><path d="M724 258h188v12H724z" fill="#d3bf98"/><path d="M898 258h14v104h-14z" fill="#e2d0ad"/>
${rep(7,i=>R(i%2?724:724,270+i*13.2,i%2?12:18,12,i%3?'#dcc49a':'#cdb285','rx="1.5"'))}${R(724,352,188,10,'#b7a585')}
<path d="M734 200h166l24 60H712z" fill="#bd5634"/><path d="M734 200h166l24 60H712z" fill="url(#ti)"/><path d="M732 197h170v6H732z" fill="#e08a62"/><path d="M710 258h216v6H710z" fill="#7d8894"/>
${[752,808].map((x,i)=>`<path d="M${x} 256v-28l20-15 20 15v28z" fill="#f6ead3"/><path d="M${x+32} 219l8 9v28h-8z" fill="#d9c5a0"/><path d="M${x-6} 231l26-20 26 20-3 4-23-17-23 17z" fill="#8f3d25"/>`+win('bedroom',x+9,230,22,20)).join('')}
${win('kitchen',746,296,38,30,'<path d="M765 296v8M759 310c0-8 12-8 12 0z" stroke="#7a4a22" stroke-width="1.5" fill="#fff6d8"/><path d="M746 320h38v6h-38z" fill="#b3713a"/>')}
<path d="M736 293h7v36h-7zM787 293h7v36h-7z" fill="#5b83b0"/><path d="M736 301h7M736 309h7M736 317h7M787 301h7M787 309h7M787 317h7" stroke="#3f628c" stroke-width="1.6"/>
${R(816,293,42,69,'#fffaf0')}<g class="li" data-on="door"><rect x="820" y="297" width="34" height="65" fill="#e9b368"/><rect x="826" y="312" width="12" height="15" fill="#8a4f2a"/><rect x="828" y="314" width="8" height="11" fill="#fff0c9"/><path d="M820 354h34v8h-34z" fill="#8a5a36"/></g>
<g class="leaf"><rect x="820" y="297" width="34" height="65" fill="#2f6f7c"/><path d="M825 303h24v20h-24zM825 329h24v26h-24z" fill="#3f8a98"/><path d="M825 323h24M825 355h24" stroke="#1f525d" stroke-width="2"/><circle cx="849" cy="334" r="2" fill="#ffd36b"/></g>
<path d="M808 286l29-10 29 10v6h-58z" fill="#a84a2b"/><path d="M808 291h58v3h-58z" fill="#7d3520"/>${R(810,360,54,5,'#cfc3ae')}
<path d="M872 304h9l-2 13h-5z" fill="#39424f"/><g class="li" data-l="entrance"><path d="M873.5 306h6l-1.300 9h-3.400z" fill="#ffe79b"/><path d="M870 318h13l16 44h-45z" fill="url(#c)"/></g>
<path d="M912 280h148v82H912z" fill="#b57b4d"/>${rep(18,i=>R(912+i*8.3,280,1.4,82,i%3?'#935f38':'#cf9767'))}${R(904,270,164,11,'#4c5866')}${R(904,270,164,3,'#7b8a9b')}${R(912,281,148,5,'#74492a')}
${R(931,289,112,73,'#39424f')}${R(934,296,106,64,'#46627f')}<path d="M944 360l44-64h22l-44 64zM1016 360l24-36v36z" fill="#7f9db8"/>
<g class="li" data-l="living_room"><rect x="934" y="296" width="106" height="64" fill="url(#w)"/><path d="M948 300h26v18h-26z" fill="#a5623a"/><path d="M950 302h22v14h-22z" fill="#7fb4c4"/><path d="M1016 306h12l5 13h-22z" fill="#fffbe4"/><path d="M1021 319h2.500v36h-2.500z" fill="#7a4a2c"/><path d="M948 334c0-8 48-8 48 0v24h-48z" fill="#25788a"/><path d="M943 340h10v18h-10zM991 340h10v18h-10z" fill="#1c6070"/><rect x="976" y="334" width="14" height="13" rx="3" fill="#ffcb3d"/></g>
<path d="M986 296h3v64h-3z" fill="#39424f"/>
<g clip-path="url(#b)"><g class="cur"><rect x="934" y="296" width="106" height="64" fill="#e4e8ee"/>${rep(11,i=>`<rect x="934" y="${300+i*5.800}" width="106" height="1.600" fill="#8f9cad"/><rect x="934" y="${302+i*5.800}" width="106" height="1" fill="#fff"/>`)}<rect x="934" y="356" width="106" height="4" fill="#6b7888"/></g></g>${R(929,289,116,8,'#5d6a79')}${R(929,289,116,2.500,'#8a99aa')}
<g class="sno"><path d="M736 196c50-7 120-7 162 0l9 18c-14-5-22 5-34 1-16 6-26-4-42 2-18 4-26-5-44 0-22 5-34-4-58 0zM904 266c50-4 110-4 164 0v6c-50-4-110 3-164 0zM842 183h30v5h-30z" fill="#fff"/></g></g>`;
/** Ce qui change d'un style à l'autre. Le ciel, les étoiles, la pluie et la neige sont communs. */
export interface Parts {
  defs: string;
  sun: string;
  moon: string;
  cloud(x: number, y: number, s: number, o?: number): string;
  land: string;
}
export const frame = (p: Parts): string => `<svg class="sv" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" class="s0"/><stop offset="1" class="s1"/></linearGradient>
${p.defs}</defs>
<rect x="-20000" y="-200" width="40000" height="700" fill="url(#s)"/>
<g class="str" fill="#fff"><g id="str">${rep(130,i=>`<circle cx="${(i*233+90)%3300-1900}" cy="${-20+(i*97)%270}" r="${.7+i%3*.35}"/>`)}</g>${copies("str",-6600,-3300,3300)}</g>
<g class="sun">${p.sun}</g><g class="moon">${p.moon}</g>
<g class="cA"><g id="cA"><g class="cl">${p.cloud(320,190,.9)}</g><g class="cl">${p.cloud(1000,195,.9)}</g></g>${copies("cA",-2800,-1400,1300)}</g><g class="cB"><g id="cB"><g class="cl">${p.cloud(420,175,1.500)}${p.cloud(720,140,1.900)}</g><g class="cl">${p.cloud(600,90,1.700,.95)}${p.cloud(900,100,2.100)}${p.cloud(1090,190,1.300)}</g></g>${copies("cB",-2700,-1800,-900,900,1800)}</g>
${p.land}
<g class="pl"><g class="rn"><g id="rn" stroke="#d8e8ff" stroke-width="1.500" opacity=".6">${rep(330,i=>`<path d="M${(i*89)%3500-2000} ${-110+(i*53)%540}l-4 20"/>`)}</g>${copies("rn",-3500,3500)}</g></g>
<g class="ne"><g class="sn"><g id="sn" fill="#fff">${rep(300,i=>`<circle cx="${(i*89)%3500-2000}" cy="${-150+(i*53)%600}" r="${1.300+i%3*.7}"/>`)}</g>${copies("sn",-3500,3500)}</g></g>
</svg>`;

/** Style « illustre ». */
export const illustre = (): string =>
  frame({
    defs: `<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe7a6"/><stop offset="1" stop-color="#f5a94e"/></linearGradient><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffdf8a" stop-opacity=".6"/><stop offset="1" stop-color="#ffdf8a" stop-opacity="0"/></linearGradient>
<linearGradient id="l"><stop stop-color="#0a1230" stop-opacity=".42"/><stop offset="1" stop-color="#0a1230" stop-opacity="0"/></linearGradient>
<pattern id="ti" width="10" height="9" patternUnits="userSpaceOnUse"><path d="M0 8.500c3 1 7 1 10 0" stroke="#7d3219" stroke-width="1.500" fill="none"/><path d="M0 0v9" stroke="#8f3d22" stroke-width="1"/><path d="M3 1v5" stroke="#e08a62" stroke-width="1.300"/></pattern>
<pattern id="br" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 0h10M0 4h10M3 0v4M8 4v4" stroke="#8d5a42" stroke-width="1"/></pattern><clipPath id="b"><rect x="934" y="296" width="106" height="64"/></clipPath>`,
    sun: `<circle r="24" fill="#ffd84d"/><circle r="17" fill="#ffe88c"/>`,
    moon: `<path d="M6-21A21 21 0 1 0 18 13 17 17 0 0 1 6-21z" fill="#f6f0d5"/>`,
    cloud,
    land: `<g class="land"><g class="wide"><path d="M-400 330C-200 262-60 300 90 284S330 236 470 276s250-34 390-18 210-40 360-6 260 30 400 60v150H-400z" fill="#9cc3cf"/></g>
<g class="wide"><path d="M-400 346c160-34 330-44 520-32s280-34 430-14 300 6 470-8 400 10 600 40v130H-400z" fill="#86b98a"/></g>
<g><path d="M508 296h15v14h-15zM527 290h20v20h-20zM568 294h17v16h-17z" fill="#fff0d6"/><path d="M551 270h12v40h-12z" fill="#efdcb8"/><path d="M505 297l10-9 11 9zM524 291l13-10 13 10zM565 295l11-9 12 9zM550 271l7-18 7 18z" fill="#c2603d"/></g>
<g class="wide"><path d="M-400 352c200-22 420-30 640-20s300-22 480-12 360-12 900 22v120H-400z" fill="#7ab35a"/></g><g id="bush" fill="#4d8f45">${rep(30,i=>`<path d="M${-1500+i*66} ${336-i%2*4}c0-14 6-20 13-20s13 6 13 20z"/>`)}</g>${copies("bush",-3960,-1980)}
<g class="wide"><path d="M-400 366c240-14 500-18 760-12s560-6 1240 8v100H-400z" fill="#64a048"/></g>
${tree(655,366,.95)}${tree(1124,372,1.25)}</g>
<g class="land"><g class="wide"><path class="sno" d="M-400 366c240-14 500-18 760-12s560-6 1240 8v100H-400z" fill="#eef4ff"/></g></g>
<g class="land hs">${house}</g>
<g class="land"><path d="M806 366h62c4 26 28 44 78 60v34H726v-34c50-14 76-36 80-60z" fill="#d9ccb4"/><path d="M800 384h74M784 400h112M756 418h164M836 366v18M818 384l-6 16M858 384l8 16M838 400v18" stroke="#b09f82" stroke-width="2" fill="none"/>
<g fill="#4f8a3e">${rep(64,i=>`<path d="M${-1950+i*52} ${384+i*37%34}l3-9 2 9 4-7-2 8z"/>`)}</g><g fill="#fff6d8">${rep(12,i=>`<circle cx="${620+i*47}" cy="${394+i*29%28}" r="2"/>`)}</g>
<g class="wide"><path class="sno" d="M-400 398c300-8 700 6 1060-2 120 0 260 14 420 4 180-6 300 0 520 2v70H-400z" fill="#fff"/></g>${lav(782,390,1.250)}${lav(752,384,1.100)}${lav(893,390,1.250)}${lav(922,384,1.100)}${lav(952,389,1.200)}
<path d="M698 384h5v28h-5z" fill="#6e4b34"/><path d="M688 372c0-9 26-9 26 0v15h-26z" fill="#d24a3a"/><path d="M706 366c5 0 8 3 8 6v15h-8z" fill="#a33327"/><path d="M692 375h10v2.500h-10z" fill="#fff"/></g>
<g class="glow"><path class="li" data-l="living_room" d="M930 366h124l34 40H916z" fill="#ffd37a" opacity=".5"/><path class="li" data-l="entrance" d="M812 368h66l26 34H792z" fill="#ffd37a"/></g>`,
  });
