// Calcule les images du style « maquette » et écrit src/maquette-images.ts.
// Demande three et playwright (non installés par défaut) : npm i --no-save three@0.188 playwright && node tools/maquette/render.mjs
import { buildSync } from "esbuild";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const js = buildSync({ entryPoints: ["tools/maquette/scene.js"], bundle: true, write: false, logLevel: "error" }).outputFiles[0].text;
const args = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const parts = await Promise.all(
  ["base", "lampes", "neige"].map(async (part) => {
    const b = await chromium.launch({ args });
    const p = await b.newPage();
    p.on("pageerror", (e) => console.error(e.message));
    await p.addScriptTag({ content: js });
    const r = await p.evaluate((x) => window.go(x), part);
    await b.close();
    return r;
  }),
);
const images = Object.assign({}, ...parts.map((r) => r.out));
const { panes, baie, course } = parts[1];
for (const [k, v] of Object.entries(images)) console.log(k, v.b.join(), Math.round((v.u.length * 0.75) / 102.4) / 10, "Ko");
const list = Object.entries(images).map(([k, v]) => `  ${k}: [${JSON.stringify(v.u)}, ${v.b.join(", ")}],`).join("\n");
writeFileSync(
  "src/maquette-images.ts",
  `// Fichier produit par tools/maquette/render.mjs, à ne pas modifier à la main.
/** Image, puis x, y, largeur et hauteur en px dans la vue de 1664 x 400. */
export type Img = [string, number, number, number, number];
export const IMAGES: Record<string, Img> = {
${list}
};
/** Vitres de chaque pièce et ouverture de la baie, en px. */
export const PANES: [string, number[][]][] = ${JSON.stringify(panes)};
export const BAY: number[][] = ${JSON.stringify(baie)};
/** Course du volet, en px. */
export const TRAVEL = ${course.toFixed(1)};
`,
);
