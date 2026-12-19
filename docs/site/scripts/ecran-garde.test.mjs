import assert from "node:assert/strict";
import { test } from "node:test";
import { isAllowedRequest } from "./ecran-garde.mjs";

const BASE = "http://127.0.0.1:8080";

test("lecture permise", () => {
  for (const method of ["GET", "HEAD", "OPTIONS", "get"]) assert.ok(isAllowedRequest(method, `${BASE}/api/interventions`, BASE));
});

test("connexion et renouvellement du jeton permis", () => {
  assert.ok(isAllowedRequest("POST", `${BASE}/api/auth/login`, BASE));
  assert.ok(isAllowedRequest("POST", `${BASE}/api/auth/refresh`, BASE));
});

test("toute autre écriture bloquée", () => {
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
    assert.equal(isAllowedRequest(method, `${BASE}/api/interventions/12`, BASE), false);
  }
  assert.equal(isAllowedRequest("POST", `${BASE}/api/auth/logout`, BASE), false);
  assert.equal(isAllowedRequest("POST", `${BASE}/api/auth/login/../users`, BASE), false);
  assert.equal(isAllowedRequest("POST", `${BASE}/api/auth/login?x=1`, BASE), true);
});

test("connexion vers un autre hôte bloquée", () => {
  assert.equal(isAllowedRequest("POST", "http://exemple.test/api/auth/login", BASE), false);
});
