// Contrôle visuel du front web (design-web.md, section 9).
//   npm run ecran -- /interventions /achats [--compte resp] [--pleine-page] [--sortie DIR]
//     [--clic "texte"]…  clique, dans l'ordre, sur le premier élément qui porte ce texte ou ce libellé accessible
//                        (« onglet:Nom » pour un onglet)
// Capture chaque page du dev à 1440 × 900 et 1024 × 768, en PNG, et affiche les chemins.
// Identifiants dans ~/.config/tunnel/ecran.env (droits 600, hors du dépôt) :
//   ECRAN_URL=http://127.0.0.1:8080       facultatif
//   ECRAN_EMAIL=...  ECRAN_MOT_DE_PASSE=...                     compte par défaut
//   ECRAN_EMAIL_RESP=...  ECRAN_MOT_DE_PASSE_RESP=...           pour --compte resp
// Lecture seule : toute écriture est bloquée dans le navigateur (ecran-garde.mjs), service
// workers compris ; les WebSocket ne passent pas par la garde (le front n'en ouvre pas vers l'API).
import { mkdtempSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import { chromiumPath } from "./chromium.mjs";
import { isAllowedRequest } from "./ecran-garde.mjs";

const ENV_FILE = path.join(homedir(), ".config/tunnel/ecran.env");
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
];

function parseArgs(argv) {
  const options = { paths: [], account: null, fullPage: false, outDir: null, clicks: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--compte") options.account = argv[++i];
    else if (arg === "--pleine-page") options.fullPage = true;
    else if (arg === "--sortie") options.outDir = argv[++i];
    else if (arg === "--clic") options.clicks.push(argv[++i]);
    else if (arg.startsWith("/")) options.paths.push(arg);
    else throw new Error(`argument inconnu : ${arg}`);
  }
  if (!options.paths.length) throw new Error("aucune page : npm run ecran -- /interventions");
  return options;
}

function readEnv() {
  const mode = statSync(ENV_FILE, { throwIfNoEntry: false })?.mode;
  if (mode === undefined) throw new Error(`${ENV_FILE} absent (voir l'en-tête de ce script)`);
  if (mode & 0o077) throw new Error(`${ENV_FILE} lisible par d'autres : chmod 600`);
  const env = {};
  for (const line of readFileSync(ENV_FILE, "utf8").split("\n")) {
    const match = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (match) env[match[1]] = match[2];
  }
  return env;
}

function credentials(env, account) {
  const suffix = account ? `_${account.toUpperCase()}` : "";
  const email = env[`ECRAN_EMAIL${suffix}`];
  const password = env[`ECRAN_MOT_DE_PASSE${suffix}`];
  if (!email || !password) throw new Error(`ECRAN_EMAIL${suffix} ou ECRAN_MOT_DE_PASSE${suffix} absent de ${ENV_FILE}`);
  return { email, password };
}

async function login(page, baseUrl, { email, password }) {
  await page.goto(`${baseUrl}/login`);
  await page.waitForLoadState("networkidle");
  await page.locator("input[type=email]").fill(email);
  await page.locator("input[type=password]").fill(password);
  await page.locator("button[type=submit]").click();
  try {
    await page.waitForURL((url) => !url.pathname.endsWith("/login"), { timeout: 20000 });
  } catch (error) {
    throw new Error("connexion échouée (identifiants ou instance)", { cause: error });
  }
}

// Les écritures restant bloquées, un clic ne peut que changer l'affichage.
async function clickText(page, text) {
  // « onglet:Nom » vise un onglet ; sinon texte visible, ou libellé accessible d'un bouton icône.
  const target = text.startsWith("onglet:")
    ? page.getByRole("tab", { name: text.slice("onglet:".length) })
    : page.getByText(text, { exact: false }).or(page.getByLabel(text, { exact: false }));
  await target.first().click({ timeout: 10000 });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
}

function fileName(pagePath, viewport, click) {
  const suffix = click ? `-clic-${click.replace(/[^a-zA-Z0-9-]+/g, "_").slice(0, 30)}` : "";
  const slug = pagePath.replace(/^\/+|\/+$/g, "").replace(/[^a-zA-Z0-9-]+/g, "_") || "accueil";
  return `${slug}${suffix}-${viewport.width}.png`;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const env = readEnv();
  const baseUrl = (env.ECRAN_URL || "http://127.0.0.1:8080").replace(/\/$/, "");
  const outDir = options.outDir ?? mkdtempSync(path.join(tmpdir(), "tunnel-ecran-"));
  mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ executablePath: chromiumPath() });
  const blocked = [];
  const consoleErrors = [];
  try {
    const context = await browser.newContext({ viewport: VIEWPORTS[0], locale: "fr-FR", timezoneId: "Europe/Paris", serviceWorkers: "block" });
    await context.route("**/*", (route) => {
      const request = route.request();
      if (isAllowedRequest(request.method(), request.url(), baseUrl)) return route.continue();
      blocked.push(`${request.method()} ${new URL(request.url()).pathname}`);
      return route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    page.on("dialog", (dialog) => dialog.dismiss());
    page.on("console", (msg) => msg.type() === "error" && consoleErrors.push(msg.text().slice(0, 200)));
    await login(page, baseUrl, credentials(env, options.account));

    for (const pagePath of options.paths) {
      for (const viewport of VIEWPORTS) {
        await page.setViewportSize(viewport);
        await page.goto(`${baseUrl}${pagePath}`);
        await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
        for (const text of options.clicks) await clickText(page, text);
        await page.waitForTimeout(800);
        const file = path.join(outDir, fileName(pagePath, viewport, options.clicks.at(-1)));
        await page.screenshot({ path: file, fullPage: options.fullPage });
        console.log(file);
      }
    }
  } finally {
    await browser.close();
  }
  if (blocked.length) console.log(`écritures bloquées : ${[...new Set(blocked)].join(", ")}`);
  if (consoleErrors.length) console.log(`erreurs console : ${[...new Set(consoleErrors)].slice(0, 10).join(" | ")}`);
}

main().catch((error) => {
  console.error(`ecran : ${error.message}`);
  process.exit(1);
});
