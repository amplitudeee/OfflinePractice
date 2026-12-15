#!/usr/bin/env node
/*
 * Copies the game art the page uses into the repo, so the site doesn't depend
 * on another website staying up:
 *   img/skills/<skillId>.webp     one per skill in script/skill-data.js
 *   img/weapons/<weaponType>.webp one per weapon type
 *   img/slots/<slot>.webp         one per armour / jewellery slot
 *   img/uniques/<uniqueId>.webp   one per unique in script/unique-data.js
 *   img/items/<itemId>.webp       currency, gems, runes… (script/item-data.js)
 *
 * Run after the build-* tools. Only missing files are
 * downloaded; pass --force to re-download everything, --prune to delete
 * pictures of skills that no longer exist.
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { SOURCE } = require("./repoe.js");

const ROOT = path.join(__dirname, "..");
const IMG = path.join(ROOT, "img");
const data = require(path.join(ROOT, "script", "skill-data.js"));
const uniques = require(path.join(ROOT, "script", "unique-data.js"));
const items = require(path.join(ROOT, "script", "item-data.js"));
const force = process.argv.includes("--force");

const jobs = [
  ...Object.values(data.skills)
    .filter((s) => s.icon)
    .map((s) => ({ art: s.icon, file: path.join(IMG, "skills", `${s.id}.webp`) })),
  ...Object.entries(data.weaponIcons).map(([type, art]) => ({ art, file: path.join(IMG, "weapons", `${type}.webp`) })),
  ...Object.entries(data.slotIcons || {}).map(([slot, art]) => ({ art, file: path.join(IMG, "slots", `${slot}.webp`) })),
  ...Object.values(uniques.uniques)
    .filter((u) => u.icon)
    .map((u) => ({ art: u.icon, file: path.join(IMG, "uniques", `${u.id}.webp`) })),
  ...Object.entries(items.icons).map(([id, art]) => ({ art, file: path.join(IMG, "items", `${id}.webp`) })),
  ...items.runes.map((r) => ({ art: r.icon, file: path.join(IMG, "items", `${r.id}.webp`) })),
];

async function download({ art, file }) {
  if (!force && fs.existsSync(file)) return "kept";
  const res = await fetch(`${SOURCE}/${art}.webp`);
  if (!res.ok) return `missing (HTTP ${res.status}): ${art}`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return "downloaded";
}

async function main() {
  const results = { kept: 0, downloaded: 0 };
  const failures = [];
  // A few at a time, to be polite to the host.
  for (let i = 0; i < jobs.length; i += 8) {
    const batch = await Promise.all(jobs.slice(i, i + 8).map(download));
    for (const r of batch) {
      if (r in results) results[r] += 1;
      else failures.push(r);
    }
  }

  if (process.argv.includes("--prune")) {
    const wanted = new Set(jobs.map((j) => path.resolve(j.file)));
    for (const dir of ["skills", "weapons", "slots", "uniques", "items"]) {
      const full = path.join(IMG, dir);
      if (!fs.existsSync(full)) continue;
      for (const name of fs.readdirSync(full)) {
        const file = path.resolve(full, name);
        if (!wanted.has(file)) {
          fs.unlinkSync(file);
          console.log("pruned", path.relative(ROOT, file));
        }
      }
    }
  }

  console.log(`${results.downloaded} downloaded, ${results.kept} already present, ${failures.length} failed`);
  for (const f of failures) console.warn("✖", f);
  if (failures.length) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
