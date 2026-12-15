#!/usr/bin/env node
/*
 * Builds the list of modifiers that can roll on each slot / base type, from the
 * RePoE PoE2 data export (https://repoe-fork.github.io/poe2/).
 *
 * Output (in ../data/):
 *   slot-mods.json  machine-readable, for tests / tooling
 *   slot-mods.md    human-readable, to spot-check against poe2db.tw
 *
 * Usage (from the poe2ipadlootfilter folder):
 *   node tools/build-slot-mods.js               download fresh data
 *   node tools/build-slot-mods.js --from DIR    use mods.min.json + base_items.min.json in DIR
 *
 * No npm packages: Node 18+ (built-in fetch).
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const SOURCE = "https://repoe-fork.github.io/poe2";
const OUT_DIR = path.join(__dirname, "..", "data");
// Campaign ends around this area level; mods whose lowest tier needs more are
// flagged as "endgame only" so we don't teach beginners to look for them.
const CAMPAIGN_MAX_LEVEL = 65;

// RePoE item_class → app key. Armour pieces are split further by defence tag.
const CLASS_TO_KEY = {
  Helmet: "helmet",
  "Body Armour": "chest",
  Gloves: "gloves",
  Boots: "boots",
  Belt: "belt",
  Ring: "ring",
  Amulet: "amulet",
  Wand: "wand",
  Staff: "staff",
  Sceptre: "sceptre",
  Bow: "bow",
  Crossbow: "crossbow",
  Spear: "spear",
  "One Hand Mace": "mace",
  "Two Hand Mace": "mace2h",
  Warstaff: "quarterstaff",
  "One Hand Sword": "sword",
  "Two Hand Sword": "sword2h",
  "One Hand Axe": "axe",
  "Two Hand Axe": "axe2h",
  Dagger: "dagger",
  Claw: "claw",
  Flail: "flail",
  Talisman: "talisman",
  Focus: "focus",
  Quiver: "quiver",
  Buckler: "shield",
  Targe: "shield",
  CrestShield: "shield",
  TowerShield: "shield",
};
const DEFENCE_TAGS = [
  "str_dex_int_armour",
  "str_dex_armour",
  "str_int_armour",
  "dex_int_armour",
  "str_armour",
  "dex_armour",
  "int_armour",
];
const DEFENCE_LABEL = {
  str_armour: "armour",
  dex_armour: "evasion",
  int_armour: "energyShield",
  str_dex_armour: "armour+evasion",
  str_int_armour: "armour+energyShield",
  dex_int_armour: "evasion+energyShield",
  str_dex_int_armour: "all",
};

async function load(name, fromDir) {
  if (fromDir) return JSON.parse(fs.readFileSync(path.join(fromDir, name), "utf8"));
  const res = await fetch(`${SOURCE}/${name}`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res.json();
}

// PoE rule: walk spawn_weights in order; the FIRST tag the item has decides.
function canSpawn(mod, itemTags) {
  for (const { tag, weight } of mod.spawn_weights) {
    if (itemTags.has(tag)) return weight > 0;
  }
  return false;
}

// "[Armour|Armour]" / "[Attack]" link markup → plain text
const plain = (text) => text.replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$2").replace(/\[([^\]]+)\]/g, "$1");
// "+(10-19) to maximum Life" → "+# to maximum Life"
const template = (text) => plain(text).replace(/\((-?[\d.]+)-(-?[\d.]+)\)|-?\d+(\.\d+)?/g, "#");

function variantKey(base) {
  const key = CLASS_TO_KEY[base.item_class];
  if (!key) return null;
  if (!["helmet", "chest", "gloves", "boots"].includes(key)) return key;
  const def = DEFENCE_TAGS.find((t) => base.tags.includes(t));
  return def ? `${key}.${DEFENCE_LABEL[def]}` : key;
}

async function main() {
  const fromIdx = process.argv.indexOf("--from");
  const fromDir = fromIdx > -1 ? process.argv[fromIdx + 1] : null;

  console.log(fromDir ? `Reading ${fromDir}` : `Downloading from ${SOURCE}`);
  const [mods, bases] = await Promise.all([
    load("mods.min.json", fromDir),
    load("base_items.min.json", fromDir),
  ]);

  // Only regular prefixes/suffixes that drop on items (no essences, uniques, corruptions…).
  const affixes = Object.entries(mods).filter(
    ([, m]) => m.domain === "item" && (m.generation_type === "prefix" || m.generation_type === "suffix") && m.text,
  );

  // Group released bases into variants, collecting every tag set seen.
  const variants = {};
  for (const base of Object.values(bases)) {
    if (base.domain !== "item" || base.release_state !== "released") continue;
    const key = variantKey(base);
    if (!key) continue;
    (variants[key] ||= { bases: [], tagSets: new Map() }).bases.push(base.name);
    variants[key].tagSets.set(base.tags.slice().sort().join(","), new Set(base.tags));
  }

  const result = {};
  for (const key of Object.keys(variants).sort()) {
    const byType = new Map();
    for (const tags of variants[key].tagSets.values()) {
      for (const [id, m] of affixes) {
        if (!canSpawn(m, tags)) continue;
        // One row per mod "type" (= one line on poe2db), collecting its tiers.
        const row = byType.get(m.type) || {
          type: m.type,
          affix: m.generation_type,
          text: template(m.text),
          tags: m.implicit_tags,
          tiers: new Set(),
          minLevel: Infinity,
          maxLevel: 0,
          topTierText: plain(m.text),
        };
        row.tiers.add(id);
        row.minLevel = Math.min(row.minLevel, m.required_level);
        if (m.required_level >= row.maxLevel) {
          row.maxLevel = m.required_level;
          row.topTierText = plain(m.text);
        }
        byType.set(m.type, row);
      }
    }
    result[key] = {
      bases: variants[key].bases.length,
      mods: [...byType.values()]
        .map((r) => ({
          type: r.type,
          affix: r.affix,
          text: r.text,
          topTier: r.topTierText,
          tiers: r.tiers.size,
          minLevel: r.minLevel,
          maxLevel: r.maxLevel,
          campaign: r.minLevel <= CAMPAIGN_MAX_LEVEL,
          tags: r.tags,
        }))
        .sort((a, b) => a.affix.localeCompare(b.affix) || a.text.localeCompare(b.text)),
    };
  }

  const version = await (fromDir ? Promise.resolve(null) : fetch(SOURCE).then((r) => r.text()))
    .then((html) => (html && html.match(/PoE2 version ([\d.]+)/)?.[1]) || "unknown")
    .catch(() => "unknown");

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const generated = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(
    path.join(OUT_DIR, "slot-mods.json"),
    JSON.stringify({ source: SOURCE, gameVersion: version, generated, campaignMaxLevel: CAMPAIGN_MAX_LEVEL, slots: result }, null, 1),
  );

  const md = [
    `# Modifiers by slot`,
    ``,
    `Generated ${generated} from RePoE PoE2 (game version ${version}). Do not edit by hand; rerun \`node tools/build-slot-mods.js\`.`,
    ``,
    `Columns: lowest tier's item level (lvl) · number of tiers · top tier as shown on poe2db. ⛔ = lowest tier needs item level > ${CAMPAIGN_MAX_LEVEL} (endgame only).`,
    ``,
  ];
  for (const [key, { bases: n, mods: list }] of Object.entries(result)) {
    md.push(`## ${key} (${n} bases)`, ``);
    for (const affix of ["prefix", "suffix"]) {
      md.push(`**${affix}es**`, ``, `| mod | lvl | tiers | top tier |`, `|---|---|---|---|`);
      for (const m of list.filter((x) => x.affix === affix)) {
        md.push(`| ${m.campaign ? "" : "⛔ "}${m.text.replace(/\n/g, " / ")} | ${m.minLevel} | ${m.tiers} | ${m.topTier.replace(/\n/g, " / ")} |`);
      }
      md.push(``);
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, "slot-mods.md"), md.join("\n"));

  console.log(`Game version ${version}: ${Object.keys(result).length} slot variants written to ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
