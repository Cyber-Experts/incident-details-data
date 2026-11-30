#!/usr/bin/env node
/**
 * Check correction files before they are merged.
 *
 *   node scripts/check.mjs                 check every file under corrections/
 *   node scripts/check.mjs FILE [FILE...]  check only these files
 *   --offline                              skip the comparison with the live record
 *
 * A file fails when it is not valid JSON, when its folder is not the incident it names, when a field
 * is unknown or a value cannot be held by that field, when it gives no https source, or (online) when
 * the incident does not exist or a change's `from` is not what the record says today.
 * No dependencies: Node 20 or later.
 */
import { readFile, readdir } from "node:fs/promises";
import { join, sep, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const vocab = JSON.parse(await readFile(join(root, "schema/vocabulary.json"), "utf8"));
const SITE = process.env.INCIDENT_DETAILS_URL ?? "https://www.incidentdetails.com";
const args = process.argv.slice(2);
const offline = args.includes("--offline");

const ID = /^INC-\d{4}-\d{5}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ISO2 = /^[A-Z]{2}$/;
const CVE = /^CVE-\d{4}-\d{4,}$/;

/** Every field a file can change, what it holds, and where the public API shows its current value. */
const FIELDS = {
  disclosedOn: { kind: "date", required: true, api: (r) => r.dates?.disclosed },
  occurredOn: { kind: "date", api: (r) => r.dates?.occurred },
  confirmedOn: { kind: "date", api: (r) => r.dates?.confirmed },
  vector: { kind: "enum", values: vocab.vector, api: (r) => r.classification?.vector },
  impact: { kind: "enum", values: vocab.impact, api: (r) => r.classification?.impact },
  motive: { kind: "enum", values: vocab.motive, api: (r) => r.classification?.motive },
  confidence: { kind: "enum", values: vocab.confidence, api: (r) => r.classification?.confidence },
  actorType: { kind: "enum", values: vocab.actorType, api: (r) => r.classification?.actorType },
  responseStatus: { kind: "enum", values: vocab.responseStatus, api: (r) => r.classification?.responseStatus },
  recordsAffected: { kind: "count", api: (r) => r.impact?.recordsAffected },
  peopleAffected: { kind: "count", api: (r) => r.impact?.peopleAffected },
  figureBasis: { kind: "enum", values: vocab.figureBasis, required: true, api: (r) => r.impact?.countBasis },
  sectors: { kind: "list", item: (v) => vocab.sector.includes(v), what: "a sector from schema/vocabulary.json", api: (r) => r.victim?.sectors ?? [] },
  countries: { kind: "list", item: (v) => ISO2.test(v), what: "an ISO 3166-1 alpha-2 code such as FR", api: (r) => r.victim?.countries ?? [] },
  // Fields that only take additions.
  references: { kind: "add", item: (v) => isHttps(v), what: "an https URL", api: (r) => r.references ?? [] },
  cves: { kind: "add", item: (v) => CVE.test(v), what: "a CVE identifier such as CVE-2023-4966", api: (r) => (r.vulnerabilities ?? []).map((v) => v.id ?? v.cve ?? v) },
  crosswalk: { kind: "add-map", api: (r) => r.crosswalk ?? {} },
};

function isHttps(v) {
  if (typeof v !== "string") return false;
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const sorted = (a) => (Array.isArray(a) ? [...a].sort() : a);

function valueOk(spec, v) {
  if (v === null) return !spec.required;
  switch (spec.kind) {
    case "date":
      return typeof v === "string" && DAY.test(v) && !Number.isNaN(Date.parse(v));
    case "enum":
      return spec.values.includes(v);
    case "count":
      return Number.isSafeInteger(v) && v >= 0;
    case "list":
      return Array.isArray(v) && v.length > 0 && v.every(spec.item) && new Set(v).size === v.length;
  }
  return false;
}

async function files() {
  const named = args.filter((a) => !a.startsWith("--"));
  if (named.length) return named.filter((f) => f.startsWith(`corrections${sep}`) || f.startsWith("corrections/")).filter((f) => f.endsWith(".json"));
  const out = [];
  for (const dir of await readdir(join(root, "corrections"), { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const f of await readdir(join(root, "corrections", dir.name))) if (f.endsWith(".json")) out.push(join("corrections", dir.name, f));
  }
  return out.sort();
}

const records = new Map();
async function record(id) {
  if (!records.has(id)) {
    const res = await fetch(`${SITE}/api/v1/incidents/${id}`, { headers: { accept: "application/json" } });
    records.set(id, res.status === 404 ? null : res.ok ? await res.json() : Promise.reject(new Error(`${SITE} answered ${res.status}`)));
  }
  return records.get(id);
}

let failed = 0;
const list = await files();
for (const path of list) {
  const problems = [];
  const say = (m) => problems.push(m);
  let doc;
  try {
    doc = JSON.parse(await readFile(join(root, path), "utf8"));
  } catch (e) {
    say(`not valid JSON (${e.message})`);
  }
  if (doc) {
    const folder = basename(dirname(path));
    if (!ID.test(folder)) say(`the folder "${folder}" is not an incident identifier such as INC-2026-00042`);
    if (doc.incident !== folder) say(`"incident" is ${JSON.stringify(doc.incident)} but the file is in corrections/${folder}/`);
    for (const k of Object.keys(doc)) if (!["$schema", "incident", "changes", "sources", "note"].includes(k)) say(`unknown key "${k}"`);
    if (!Array.isArray(doc.sources) || !doc.sources.length || !doc.sources.every(isHttps)) say(`"sources" must list at least one https URL that supports the change`);
    if (typeof doc.note !== "string" || doc.note.trim().length < 10) say(`"note" must say in a sentence or two what the sources show`);
    if (!Array.isArray(doc.changes) || !doc.changes.length) say(`"changes" must list at least one change`);
    const live = !offline && ID.test(folder) ? await record(folder).catch((e) => (say(`could not read the live record: ${e.message}`), undefined)) : undefined;
    if (live === null) say(`${folder} does not exist on ${SITE}`);
    const seen = new Set();
    for (const [n, c] of (Array.isArray(doc.changes) ? doc.changes : []).entries()) {
      const at = `changes[${n}]`;
      const spec = FIELDS[c?.field];
      if (!spec) {
        say(`${at}: unknown field ${JSON.stringify(c?.field)}; the fields are ${Object.keys(FIELDS).join(", ")}`);
        continue;
      }
      if (seen.has(c.field) && !spec.kind.startsWith("add")) say(`${at}: ${c.field} is changed twice in one file`);
      seen.add(c.field);
      const current = live ? spec.api(live) : undefined;
      if (spec.kind === "add" || spec.kind === "add-map") {
        for (const k of Object.keys(c)) if (!["field", "add"].includes(k)) say(`${at}: ${c.field} only takes "add"`);
        if (spec.kind === "add") {
          if (!spec.item(c.add)) say(`${at}: "add" must be ${spec.what}`);
          else if (live && current.includes(c.add)) say(`${at}: the record already has ${c.add}`);
        } else {
          const entries = c.add && typeof c.add === "object" && !Array.isArray(c.add) ? Object.entries(c.add) : [];
          if (!entries.length || !entries.every(([k, v]) => /^[a-z0-9][a-z0-9.\-]{0,40}$/.test(k) && typeof v === "string" && v.trim() && v.length <= 200))
            say(`${at}: "add" must map a tracker's short name (lowercase, e.g. "ransomware.live") to the incident's identifier there`);
          else for (const [k] of entries) if (live && current[k] !== undefined) say(`${at}: the record already gives a ${k} identifier (${current[k]}); a change of it goes in an issue`);
        }
        continue;
      }
      for (const k of Object.keys(c)) if (!["field", "from", "to"].includes(k)) say(`${at}: unknown key "${k}" (a change has "field", "from" and "to")`);
      if (!("from" in c) || !("to" in c)) say(`${at}: a change of ${c.field} needs both "from" (what the record says now) and "to"`);
      if (!valueOk(spec, c.to)) say(`${at}: ${JSON.stringify(c.to)} is not a value ${c.field} can hold${spec.what ? ` (each item must be ${spec.what})` : spec.values ? ` (one of ${spec.values.join(", ")})` : ""}`);
      if (same(sorted(c.from), sorted(c.to))) say(`${at}: ${c.field} does not change (\"from\" and \"to\" are the same): edit \"to\" or delete this line`);
      if (live && "from" in c && !same(sorted(c.from), sorted(current))) say(`${at}: "from" is ${JSON.stringify(c.from)} but the record says ${JSON.stringify(current ?? null)} today`);
    }
  }
  if (problems.length) {
    failed++;
    console.log(`✗ ${path}`);
    for (const p of problems) console.log(`    ${p}`);
    if (process.env.GITHUB_ACTIONS) for (const p of problems) console.log(`::error file=${path}::${p}`);
  } else console.log(`✓ ${path}`);
}
console.log(`${list.length} file(s) checked, ${failed} with problems.`);
process.exit(failed ? 1 : 0);
