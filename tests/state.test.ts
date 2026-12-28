import { test } from "node:test";
import assert from "node:assert/strict";
import { maquette } from "../src/maquette.ts";
import { papier } from "../src/papier.ts";
import { illustre } from "../src/scene.ts";
import { HOUSE, applyEvent, arrange, coverPosition, live, readSun, sky, weatherKind } from "../src/state.ts";

test("le flux d'états ajoute, modifie et retire", () => {
  let s = applyEvent({}, { a: { "light.a": { s: "off", a: { x: 1, y: 2 } }, "light.b": { s: "on" } } });
  s = applyEvent(s, { c: { "light.a": { "+": { s: "on", a: { x: 3 } }, "-": { a: ["y"] } } }, r: ["light.b"] });
  assert.deepEqual(s, { "light.a": { s: "on", a: { x: 3 } } });
});

test("une entité absente ou indisponible n'est pas lue", () => {
  const s = { "light.a": { s: "unavailable", a: {} }, "light.b": { s: "on", a: {} } };
  assert.equal(live(s, "light.a"), undefined);
  assert.equal(live(s, "light.c"), undefined);
  assert.equal(live(s, undefined), undefined);
  assert.equal(live(s, "light.b")?.s, "on");
});

test("le volet sans position suit ouvert ou fermé", () => {
  assert.equal(coverPosition({ s: "open", a: { current_position: 35 } }), 35);
  assert.equal(coverPosition({ s: "closed", a: {} }), 0);
  assert.equal(coverPosition({ s: "open", a: { current_position: null } }), 100);
  assert.equal(coverPosition(undefined), 100);
});

test("météo inconnue : ciel dégagé", () => {
  assert.equal(weatherKind("pouring"), "rain");
  assert.equal(weatherKind(undefined), "clear");
});

test("le ciel est défini à toute hauteur du soleil", () => {
  for (const rising of [true, false])
    for (let e = -90; e <= 90; e++) {
      const s = sky(e, rising);
      assert.ok([...s.top, ...s.bottom, s.dark, s.glow].every(Number.isFinite), `${e}`);
    }
  assert.equal(sky(40, false).dark, 0);
  assert.equal(sky(-40, false).dark, 0.68);
});

test("avancement du jour et de la nuit", () => {
  const at = (h: string): number => Date.parse(`2026-06-01T${h}:00Z`);
  const day = { s: "above_horizon", a: { elevation: 50, rising: true, next_rising: "2026-06-02T04:00:00Z", next_setting: "2026-06-01T20:00:00Z" } };
  assert.equal(readSun(day, false, at("12:00")).progress, 0.5);
  const night = { s: "below_horizon", a: { elevation: -10, rising: false, next_rising: "2026-06-02T04:00:00Z", next_setting: "2026-06-02T20:00:00Z" } };
  assert.equal(readSun(night, false, at("22:00")).progress, 0.25);
  assert.ok(readSun(undefined, true, 0).elevation < 0);
});

test("la maison reste entière et visible à toutes les largeurs", () => {
  for (let W = 320; W <= 3600; W += 20)
    for (const H of [80, 97, 130, 180, 260]) {
      const right = W < 600 ? W - 96 : W - 330;
      const l = arrange(W, H, [440, 300, 150], right);
      const size = l.scale * HOUSE.width;
      assert.ok(l.house >= 0 && l.house + size <= W, `débordement ${W}x${H}`);
      assert.ok(l.scale * HOUSE.height >= 45, `trop petite ${W}x${H}`);
      assert.ok(l.h <= H + 30);
    }
});

test("un grand écran garde le texte complet, une tablette ne grandit pas", () => {
  assert.equal(arrange(1600, 130, [440, 300, 150], 1270).text, 0);
  assert.equal(arrange(768, 130, [440, 300, 150], 570).h, 130);
  assert.equal(arrange(390, 130, [440, 300, 150], 210).h, 160);
});

test("un texte trop long pour la ligne n'est jamais retenu, même avec un header haut", () => {
  assert.equal(arrange(390, 260, [440, 300, 150], 210).text, 2);
  assert.equal(arrange(844, 260, [440, 300, 150], 400).text, 1);
});

test("une hauteur choisie pour le téléphone est respectée", () => {
  assert.equal(arrange(390, 110, [440, 300, 150], 210, 0).h, 110);
});

test("chaque style réagit aux mêmes entités", () => {
  for (const scene of [illustre, maquette, papier]) {
    const svg = scene();
    for (const room of ["living_room", "kitchen", "bedroom", "entrance"]) assert.ok(svg.includes(`data-l="${room}"`), room);
    for (const part of ['class="cur"', 'data-on="door"', 'class="sno"']) assert.ok(svg.includes(part), part);
    assert.ok(!/undefined|NaN/.test(svg));
  }
});
