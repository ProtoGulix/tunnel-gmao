// Lecture seule du contrôle visuel : la base de dev contient des données réelles
// (CLAUDE.md 11.4). Seules la connexion et le renouvellement du jeton peuvent écrire.
const READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const ALLOWED_WRITES = new Set(["/api/auth/login", "/api/auth/refresh"]);

export function isAllowedRequest(method, url, baseUrl) {
  if (READ_METHODS.has(method.toUpperCase())) return true;
  const target = new URL(url);
  return target.origin === new URL(baseUrl).origin && ALLOWED_WRITES.has(target.pathname);
}
