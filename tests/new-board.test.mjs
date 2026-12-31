/* The redesign's board (design/new/board.mjs): every key moved, none lost. */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { KEYS, keyByCode, keyCap, pressable, setBoard } from "../design/keyboard/keys.mjs";
import { NEW_BOARD } from "../design/new/board.mjs";

const before = KEYS.map((k) => [k.id, k.act]);
setBoard(NEW_BOARD);

test("moving the keys changes where they are, not what they open", () => {
  assert.deepEqual(KEYS.map((k) => [k.id, k.act]), before);
  assert.equal(new Set(KEYS.map((k) => k.code)).size, KEYS.length);
  KEYS.forEach((k) => assert.equal(keyByCode(k.code), k));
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

test("no key is left with an outlined icon", () => {
  KEYS.forEach((k) => {
    assert.ok(k.pic || k.logo || k.mark, k.id);
    if (k.pic) assert.ok(existsSync(new URL("../assets/" + k.pic, import.meta.url)), k.pic);
  });
});
