/* The key map (design/keyboard/keys.mjs): every key leads somewhere real. */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { KEYS, ORDER, JOB_IDS, keyById, keyByCode, keyCap, keyName, keyOfPage, pressable, roleInfo } from "../design/keyboard/keys.mjs";
import { isPage } from "../design/content/sections.mjs";
import { EXPERIMENTS } from "../design/content/lab.mjs";

const OWN = ["#/youtube", "#/rate"];   // pages only the keyboard has
const DOES = ["film", "ask", "top", "linkedin"];

test("no two keys share an id or a place on the keyboard", () => {
  assert.equal(new Set(KEYS.map((k) => k.id)).size, KEYS.length);
  assert.equal(new Set(KEYS.map((k) => k.code)).size, KEYS.length);
  KEYS.forEach((k) => { assert.equal(keyById(k.id), k); assert.equal(keyByCode(k.code), k); });
});

test("every key opens a page that exists, or does one of the four things", () => {
  KEYS.forEach((k) => {
    const lab = /^#\/lab\/(\d+)$/.exec(k.act);
    assert.ok(lab ? EXPERIMENTS[+lab[1]] : isPage(k.act) || OWN.includes(k.act) || DOES.includes(k.act), k.id + ": " + k.act);
    assert.ok(keyName(k), k.id + " has a name");
  });
});

test("the scroll stops only at keys that exist, once each", () => {
  assert.equal(new Set(ORDER).size, ORDER.length);
  ORDER.forEach((id) => assert.ok(keyById(id), id));
});

test("the strongest work comes first, and every role and project is a stop", () => {
  assert.deepEqual(ORDER.slice(0, 3), ["chat360", "nosh", "cordelia"]);
  KEYS.filter((k) => ["role", "project", "story"].includes(k.kind)).forEach((k) => assert.ok(ORDER.includes(k.id), k.id));
});

test("every key has a filled icon, a logo or a name, and its picture exists", () => {
  KEYS.forEach((k) => {
    assert.ok(k.pic || k.logo || k.mark, k.id);
    for (const file of [k.pic, k.logo]) if (file) assert.ok(existsSync(new URL("../assets/" + file, import.meta.url)), file);
  });
});

test("the career runs along the number row, oldest first", () => {
  const row = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => keyByCode("Digit" + n));
  assert.deepEqual(row.map((k) => k.id), ["fest", "aiesec", "yapita", "cordelia", "chat360", "nosh", "ef", "mu"]);
  assert.deepEqual(row.map((k) => k.year), row.map((k) => k.year).sort());
  assert.deepEqual(row.map(keyCap), ["1", "2", "3", "4", "5", "6", "7", "8"]);
});

test("the projects sit on the arrows, which stay free to step along the board", () => {
  ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"].forEach((c) => {
    assert.equal(keyByCode(c).kind, "project"); assert.ok(!pressable(keyByCode(c)));
  });
  assert.equal(keyByCode("Space").act, "ask");
  assert.equal(keyByCode("Enter").act, keyByCode("NumpadEnter").act);
});

test("every job has its role and dates from the career page", () => {
  assert.ok(JOB_IDS.length >= 7);
  JOB_IDS.forEach((id) => { const r = roleInfo(keyById(id)); assert.ok(r.role && r.points.length, id); });
});

test("a page belongs to the key it was opened with, and otherwise to the first that opens it", () => {
  const twice = KEYS.filter((k) => /^#/.test(k.act)).find((k, i, all) => all.some((o) => o !== k && o.act === k.act));
  const twin = KEYS.find((k) => k !== twice && k.act === twice.act);
  assert.equal(keyOfPage(twice.act, twin.id), twin);
  assert.equal(keyOfPage(twice.act, null), KEYS.find((k) => k.act === twice.act));
  assert.equal(keyOfPage("#/resume", null), null);
});
