import test from 'node:test';
import assert from 'node:assert/strict';
import { userMenuEntries } from './userRowActions.js';

const PERMS = { changeRole: 'users:role', resetPassword: 'users:pwd', setActive: 'users:active' };
const canOnly = (...codes) => (code) => codes.includes(code);

test('aucun droit : menu vide', () => {
  assert.deepEqual(userMenuEntries({ is_active: true }, canOnly(), PERMS), []);
});

test('une entrée par droit accordé, rien de plus', () => {
  const keys = userMenuEntries({ is_active: true }, canOnly('users:pwd'), PERMS).map((e) => e.key);
  assert.deepEqual(keys, ['password']);
});

test('tous les droits : rôle, mot de passe, activation, dans cet ordre', () => {
  const keys = userMenuEntries({ is_active: true }, canOnly(...Object.values(PERMS)), PERMS).map((e) => e.key);
  assert.deepEqual(keys, ['role', 'password', 'active']);
});

test('compte actif : Désactiver, signalé comme destructif', () => {
  const [entry] = userMenuEntries({ is_active: true }, canOnly('users:active'), PERMS);
  assert.deepEqual(entry, { key: 'active', label: 'Désactiver', danger: true });
});

test('compte inactif : Activer, non destructif', () => {
  const [entry] = userMenuEntries({ is_active: false }, canOnly('users:active'), PERMS);
  assert.deepEqual(entry, { key: 'active', label: 'Activer', danger: false });
});
