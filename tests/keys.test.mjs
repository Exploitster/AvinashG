/* The key map (design/keyboard/keys.mjs): every key leads somewhere real. */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { KEYS, ORDER, ICONS, JOB_IDS, keyById, keyByCode, keyName, keyOfPage, roleInfo } from "../design/keyboard/keys.mjs";
import { isPage } from "../design/content/sections.mjs";
import { EXPERIMENTS } from "../design/content/lab.mjs";
import { NEW_ORDER } from "../design/new/order.mjs";

const OWN = ["#/trip", "#/youtube", "#/rate"];   // pages only the keyboard has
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

test("the redesign stops at the same keys, in its own order", () => {
  assert.deepEqual([...NEW_ORDER].sort(), [...ORDER].sort());
});

test("every key's picture exists", () => {
  KEYS.forEach((k) => {
    if (k.logo) assert.ok(existsSync(new URL("../assets/" + k.logo, import.meta.url)), k.logo);
    if (k.icon) assert.ok(ICONS[k.icon], k.icon);
  });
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
