import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breadcrumbTrail } from './breadcrumbTrail.js';

const SECTIONS = { stock: 'Stock', admin: 'Administration', maintenance: 'Maintenance' };

test('section omise quand elle porte le nom de la page', () => {
  assert.deepEqual(breadcrumbTrail({ section: 'stock', label: 'Stock' }, SECTIONS), ['Stock']);
  assert.deepEqual(breadcrumbTrail({ section: 'admin', label: 'Administration' }, SECTIONS), ['Administration']);
});

test('section gardée pour une page de nom différent', () => {
  assert.deepEqual(
    breadcrumbTrail({ section: 'admin', label: 'Plans Préventifs' }, SECTIONS),
    ['Administration', 'Plans Préventifs'],
  );
});

test('page sans section connue', () => {
  assert.deepEqual(breadcrumbTrail({ section: 'inconnue', label: 'Bilan' }, SECTIONS), ['Bilan']);
});
