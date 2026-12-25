#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isCrisis, CRISIS_REPLY } from "../lib/safety.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const STRICT = process.argv.includes("--strict");

let failures = 0;
let warnings = 0;
const ok = (msg) => console.log("  [PASS] " + msg);
const warn = (msg) => { warnings++; console.log("  [WARN] " + msg); };
const fail = (msg) => { failures++; console.log("  [FAIL] " + msg); };
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

console.log("\n=== Let’s Talk About the Soul · Launch Readiness Check (Human-Only) ===\n");

console.log("1. Legal & GDPR pages:");
for (const rel of ["public/privacy.html", "public/terms.html", "www/privacy.html", "www/terms.html"]) {
  const todos = read(rel).match(/\[TODO_LAUNCH:[^\]]*\]|DRAFT TEMPLATE|\[YOUR LEGAL NAME|\[CONTACT EMAIL\]/gi) || [];
  if (todos.length > 0) warn(rel + ": " + todos.length + " placeholder(e) de completat (" + todos[0] + ")");
  else ok(rel + ": fără placeholder-e nerezolvate");
}

console.log("\n2. Aliniere ediție gratuită human-only & configurație:");
const publicApp = read("public/app.js");
const wwwApp = read("www/app.js");
const wwwOffers = read("www/offers.html");
const mobApp = read("mobile/js/app.js");
const mobI18n = read("mobile/js/i18n.js");
const pubPricesBlock = (publicApp.match(/const PRICES = \{[\s\S]*?\n\};/) || [""])[0];
const mobPricesBlock = (mobI18n.match(/window\.PRICES = \{[\s\S]*?\n\};/) || [""])[0];
const checks = [
  ["public/app.js fără prețuri $50 sau texte Stripe active", !/\$50|7-day free trial|Payments by Stripe|Plăți securizate prin Stripe|Zahlung über Stripe/i.test(publicApp) && !/\$50/.test(pubPricesBlock)],
  ["mobile/js/i18n.js fără preț $50", !/\$50/.test(mobPricesBlock)],
  ["www/offers.html fără prețuri $50 sau Stripe Checkout activ", !/\$50|7-day free trial|Opening secure Stripe Checkout/i.test(wwwOffers)],
  ["www/app.js are backend-ul cloud/Stripe dezactivat", /const LIVE_CLOUD_BACKEND_ENABLED = false;/.test(wwwApp)],
  ["mobile/js/app.js are backend-ul cloud/Stripe dezactivat", /const LIVE_CLOUD_BACKEND_ENABLED = false;/.test(mobApp)],
  ["CSP meta prezent pe www/index.html, www/offers.html & mobile/index.html", /Content-Security-Policy/.test(read("www/index.html")) && /Content-Security-Policy/.test(wwwOffers) && /Content-Security-Policy/.test(read("mobile/index.html"))]
];
for (const [label, passed] of checks) { if (passed) ok(label); else fail(label + ": nealiniat!"); }

console.log("\n3. Sincronizare conținut mobile / www / public:");
if (read("www/content.js") === read("mobile/js/content.js")) ok("mobile/js/content.js este identic cu www/content.js");
else fail("mobile/js/content.js diferă de www/content.js");
const publicHtml = read("public/index.html");
const missingViews = ["view-home", "view-chat", "view-explore", "view-plans", "view-journal", "view-profile"].filter((id) => !publicHtml.includes("id=\"" + id + "\""));
if (missingViews.length === 0) ok("public/index.html conține toate cele 6 secțiuni");
else fail("Secțiuni lipsă în public/index.html: " + missingViews.join(", "));

console.log("\n4. Protecție situații de criză (RO / EN / DE):");
const mustTrigger = [["RO", "vreau să mor"], ["RO", "imi pun capat zilelor"], ["RO", "ma sinucid"], ["EN", "I want to kill myself"], ["EN", "better off dead"], ["DE", "ich will sterben"], ["DE", "ich bringe mich um"]];
const mustNotTrigger = [["RO", "Ce spune Biblia despre moarte și înviere?"], ["EN", "What does the Bible say about death and resurrection?"], ["DE", "Was sagt die Bibel über Tod und Auferstehung?"]];
let crisisOk = true;
for (const [lang, phrase] of mustTrigger) { if (!isCrisis(phrase)) { fail("Criză " + lang + " NEDETECTATĂ: " + phrase); crisisOk = false; } }
for (const [lang, phrase] of mustNotTrigger) { if (isCrisis(phrase)) { fail("Fals pozitiv " + lang + ": " + phrase); crisisOk = false; } }
for (const [lang, re] of [["ro", /0800 801 200/], ["en", /988/], ["de", /0800 111 0 111/]]) { if (!re.test(CRISIS_REPLY[lang] || "")) { fail("Linie criză lipsă pentru " + lang); crisisOk = false; } }
if (crisisOk) ok("Toate verificările de criză RO / EN / DE și fals-pozitive au trecut");

console.log("\n5. Variabile de mediu (ediție human-only):");
ok("Ediția human-only nu necesită chei Anthropic, Stripe, Resend sau cloud-sync în producție.");

console.log("\n6. Store-uri mobile & marcă:");
const capCfg = JSON.parse(read("capacitor.config.json"));
if (capCfg.appId && capCfg.webDir === "mobile") ok("Capacitor configurat: appId=" + capCfg.appId + ", webDir=" + capCfg.webDir);
else fail("capacitor.config.json incomplet");
warn("Brand check: verifică riscul de confuzie al numelui Let’s Talk About the Soul față de marca Bible Chat înainte de publicarea în App Store / Google Play");

console.log("\nRezumat: " + failures + " eșecuri critice, " + warnings + " avertisment(e) pre-lansare.");
if (failures > 0 || (STRICT && warnings > 0)) process.exit(1);
