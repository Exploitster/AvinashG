import test from 'node:test';
import assert from 'node:assert/strict';
import { createPassages, sourcesOf, EMBED_DIM } from '../src/passages.mjs';

/* a passage whose vector points along one axis */
function chunk(source, title, text, axis, sign = 1) {
  const bytes = new Uint8Array(EMBED_DIM);
  bytes[axis] = sign * 127;
  return { source, title, text, embedding: Buffer.from(bytes).toString('base64') };
}
function towards(...axes) {
  const v = new Array(EMBED_DIM).fill(0);
  axes.forEach((axis, i) => { v[axis] = 1 / (i + 1); });
  return v;
}
const site = [
  chunk('#/', 'Overview', 'Voice platform and cruise booking summary.', 0),
  chunk('#/work/chat360', 'Chat360', 'Owned the voice platform for enterprise calls.', 1),
  chunk('#/work/cordelia', 'Cordelia', 'Rebuilt the cruise booking journey.', 2),
  chunk('#/contact', 'Contact', 'Write to avinashdevg09@gmail.com', 3)
];

test('the nearest passages come first, negative components included', () => {
  const found = createPassages(site).nearest(towards(2, 1), 2);
  assert.deepEqual(found.map(p => p.title), ['Cordelia', 'Chat360']);
  const opposite = createPassages([chunk('#/a', 'Away', 'x', 0, -1), chunk('#/b', 'Sideways', 'y', 1)]);
  assert.deepEqual(opposite.nearest(towards(0), 2).map(p => p.title), ['Sideways', 'Away']);
});

test('quotes need most of the question in the text, and prefer the case study to the overview', () => {
  const passages = createPassages(site);
  assert.deepEqual(passages.quoting('Tell me about the voice platform').map(p => p.title), ['Chat360', 'Overview']);
  assert.deepEqual(passages.quoting('What is his salary?'), []);
  assert.deepEqual(passages.quoting('Who is Avinash?'), [], 'a name alone supports nothing');
});

test('passages carry the owner\'s corrections', () => {
  const [contact] = createPassages(site).nearest(towards(3), 1);
  assert(!contact.text.includes('avinashdevg09@gmail.com'));
});

test('a missing or damaged index is not ready', () => {
  assert.equal(createPassages(site).ready(), true);
  for (const bad of [undefined, [], [{ ...site[0], embedding: 'AAAA' }], [{ ...site[0], text: ' ' }]]) {
    assert.equal(createPassages(bad).ready(), false);
  }
});

test('sources list each page once, at most three, the named project first', () => {
  const routes = sourcesOf([site[3], site[0], site[2], site[2], site[1]], 'What did he own at Chat360?').map(s => s.route);
  assert.deepEqual(routes, ['#/work/chat360', '#/work/cordelia', '#/']);
});

test('quotes come from the page of the project the question names first', () => {
  const both = [
    chunk('#/work/cordelia-cruises', 'Cordelia', 'Nosh House break even months, in passing.', 0),
    chunk('#/work/nosh-house', 'Nosh House', 'Nosh House reached break even in nine.', 1)
  ];
  assert.equal(createPassages(both).quoting('Nosh House break even months')[0].title, 'Nosh House');
});
