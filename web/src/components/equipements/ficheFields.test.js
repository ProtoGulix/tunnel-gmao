import test from 'node:test';
import assert from 'node:assert/strict';
import { isBlank, splitFields } from './ficheFields.js';

const FIELDS = [
  { key: 'classe', empty: false },
  { key: 'parent', empty: true },
  { key: 'statut', empty: false },
  { key: 'notes', empty: true },
];
const keys = (list) => list.map((f) => f.key);

test('texte vide, espaces ou absent : vide', () => {
  for (const v of [null, undefined, '', '   ']) assert.equal(isBlank(v), true);
  for (const v of ['A12', 0, false]) assert.equal(isBlank(v), false);
});

test('remplis dans l\'ordre d\'origine, vides à part', () => {
  const { filled, empty } = splitFields(FIELDS, true);
  assert.deepEqual(keys(filled), ['classe', 'statut']);
  assert.deepEqual(keys(empty), ['parent', 'notes']);
});

test('sans droit de modifier : aucun champ vide proposé', () => {
  const { filled, empty } = splitFields(FIELDS, false);
  assert.deepEqual(keys(filled), ['classe', 'statut']);
  assert.deepEqual(empty, []);
});
