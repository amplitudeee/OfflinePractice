#!/usr/bin/env node
/*
 * Rewrites every `appearsOn: [...]` in script/data-model.js from
 * data/slot-mods.json. Run after `node tools/build-slot-mods.js`.
 *
 *   node tools/sync-appears-on.js           rewrite the file
 *   node tools/sync-appears-on.js --check   only report differences (exit 1 if any)
 *   node tools/sync-appears-on.js --unmapped  list campaign mods no entry uses
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { loadSlotMods, campaignIndex, deriveAppearsOn } = require("./slot-mods-lib.js");

const FILE = path.join(__dirname, "..", "script", "data-model.js");
const engine = require(FILE);
const slotMods = loadSlotMods();
if (!slotMods) {
  console.error("data/slot-mods.json missing: run node tools/build-slot-mods.js first");
  process.exit(1);
}

const derived = deriveAppearsOn(engine.modifierData, slotMods);
let problems = 0;
for (const [id, { missing }] of Object.entries(derived)) {
  for (const text of missing) {
    console.warn(`✖ ${id}: source not found in campaign data: "${text}"`);
    problems += 1;
  }
}

if (process.argv.includes("--unmapped")) {
  const used = new Set(Object.values(engine.modifierData).flatMap((m) => m.sources));
  const unmapped = [...campaignIndex(slotMods)].filter(([text]) => !used.has(text));
  for (const [text, slots] of unmapped.sort()) console.log(`${text}  ::  ${[...slots].sort().join(",")}`);
  console.log(`\n${unmapped.length} campaign mods not used by any modifierData entry (they count as irrelevant).`);
  process.exit(0);
}

const ids = Object.keys(engine.modifierData);
const source = fs.readFileSync(FILE, "utf8");
let i = 0;
let changed = 0;
const updated = source.replace(/appearsOn: \[[^\]]*\]/g, (match) => {
  const id = ids[i++];
  const next = `appearsOn: [${derived[id].appearsOn.map((s) => `"${s}"`).join(", ")}]`;
  if (next !== match) {
    changed += 1;
    if (process.argv.includes("--check")) console.warn(`✖ ${id}: ${match} → ${next}`);
  }
  return next;
});
if (i !== ids.length) {
  console.error(`Found ${i} appearsOn arrays but ${ids.length} modifiers; is every entry's appearsOn on one line?`);
  process.exit(1);
}

if (process.argv.includes("--check")) {
  console.log(changed || problems ? `${changed} out of date, ${problems} missing sources` : "appearsOn is in sync");
  process.exit(changed || problems ? 1 : 0);
}
fs.writeFileSync(FILE, updated);
console.log(`Updated ${changed} of ${ids.length} appearsOn lists (game version ${slotMods.gameVersion}).`);
if (problems) process.exit(1);
