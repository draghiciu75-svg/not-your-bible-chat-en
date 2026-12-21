#!/usr/bin/env node
/**
 * Validates www/cloud-content.json structure so manual GitHub edits never break the site.
 * Usage: npm run check:content
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const cloudPath = path.join(ROOT, "www/cloud-content.json");

let failures = 0;
const fail = (msg) => { failures++; console.error(`  [FAIL] ${msg}`); };
const pass = (msg) => { console.log(`  [PASS] ${msg}`); };

let doc;
try {
  doc = JSON.parse(fs.readFileSync(cloudPath, "utf8"));
  pass("www/cloud-content.json is valid JSON");
} catch (err) {
  fail(`www/cloud-content.json JSON syntax error: ${err.message}`);
  process.exit(1);
}

for (const key of ["notes", "daily", "qas", "plans", "articles"]) {
  if (!Array.isArray(doc[key])) fail(`cloud-content.json.${key} must be an array`);
}

if (Array.isArray(doc.daily)) {
  const bad = doc.daily.filter((d) => !d || !d.id || !d.title || !d.body);
  if (bad.length) fail(`${bad.length} daily item(s) missing id, title, or body`);
  else pass(`daily[]: ${doc.daily.length} valid reflection(s)`);
}

if (Array.isArray(doc.notes)) {
  const bad = doc.notes.filter((n) => !n || !n.id || !n.title || !n.joke);
  if (bad.length) fail(`${bad.length} note(s) missing id, title, or joke`);
  else pass(`notes[]: ${doc.notes.length} valid lesson(s)`);
}

if (Array.isArray(doc.qas)) {
  const bad = doc.qas.filter((q) => !q || !q.id || !q.question || !q.answer);
  if (bad.length) fail(`${bad.length} qa item(s) missing id, question, or answer`);
  else pass(`qas[]: ${doc.qas.length} valid Q&A item(s)`);
}

if (Array.isArray(doc.plans)) {
  const bad = doc.plans.filter((p) => !p || !p.id || !p.title || !Array.isArray(p.days) || !p.days.length);
  if (bad.length) fail(`${bad.length} plan(s) missing id, title, or days[]`);
  else pass(`plans[]: ${doc.plans.length} valid study plan(s)`);
}

if (Array.isArray(doc.articles)) {
  const bad = doc.articles.filter((a) => !a || !a.slug || !a.title || !Array.isArray(a.paras) || !a.paras.length);
  if (bad.length) fail(`${bad.length} article(s) missing slug, title, or paras[]`);
  else pass(`articles[]: ${doc.articles.length} valid blog/podcast item(s)`);
}

if (failures > 0) {
  console.error(`\nContent check failed (${failures} issue(s)).`);
  process.exit(1);
}
console.log("\nContent validation passed.");
