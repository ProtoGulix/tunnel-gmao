// Chemin de Chromium headless, partagé par les scripts de capture.
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

export function chromiumPath() {
  if (process.env.TUNNEL_CHROMIUM) return process.env.TUNNEL_CHROMIUM;
  const cache = path.join(homedir(), ".cache/ms-playwright");
  const shell = existsSync(cache) ? readdirSync(cache).filter((n) => n.startsWith("chromium_headless_shell-")).sort().pop() : null;
  if (!shell) throw new Error("Chromium introuvable : définir TUNNEL_CHROMIUM ou installer le cache Playwright");
  const dir = path.join(cache, shell);
  const sub = readdirSync(dir).find((n) => n.startsWith("chrome-headless-shell"));
  return path.join(dir, sub, "chrome-headless-shell");
}
