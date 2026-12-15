#!/usr/bin/env node
/*
 * Writes script/unique-data.js: the unique items a player can find in the
 * campaign (required level 65 or lower), with their stats, base item and
 * picture, so the Found an item tab can judge a unique for a character.
 *
 *   Stats, level and base: poe2wiki.net (Cargo API). The wiki's content is
 *   CC BY-NC-SA 3.0; the page credits it and unique-data.js keeps that licence.
 *   Picture, base defence and handedness: the RePoE export (game files).
 *
 *   node tools/build-uniques.js        download and write the file
 * Then run node tools/fetch-icons.js to copy the pictures into img/uniques/.
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { load, gameVersion } = require("./repoe.js");

const OUT_FILE = path.join(__dirname, "..", "script", "unique-data.js");
const WIKI = "https://www.poe2wiki.net";
const MAX_LEVEL = 65; // last campaign area level is 64
const USER_AGENT = "poe2-campaign-loot-helper/1.0 (static site generator)";

// Wiki item class → the app's slot id or weapon type.
const CLASS_KEYS = {
  Helmet: "helmet", "Body Armour": "chest", Gloves: "gloves", Boots: "boots",
  Belt: "belt", Ring: "ring", Amulet: "amulet",
  Shield: "shield", Buckler: "shield", Focus: "focus", Quiver: "quiver",
  Wand: "wand", Staff: "staff", Warstaff: "quarterstaff", Sceptre: "sceptre", Bow: "bow", Crossbow: "crossbow",
  Spear: "spear", Talisman: "talisman", Dagger: "dagger", Claw: "claw", Flail: "flail",
  "One Hand Sword": "sword", "Two Hand Sword": "sword", "One Hand Mace": "mace", "Two Hand Mace": "mace",
  "One Hand Axe": "axe", "Two Hand Axe": "axe",
};

const toId = (name) =>
  name
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .split(/[\s-]+/)
    .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
    .join("");

const decode = (text) =>
  String(text ?? "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'").replace(/&#(d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&");

// Wiki markup → plain lines: "&lt;br&gt;" breaks, [[link|text]], [[text]].
function statLines(text) {
  if (!text) return [];
  return decode(text)
    // Mods that roll one of several variants: a table whose header row sums
    // up the ranges and whose collapsed rows list every variant. Keep the sum.
    .replace(/<table[^>]*random-modifier-stats[^>]*>.*?<th[^>]*>(.*?)<\/th>.*?<\/table>/gis, "<br>$1<br>")
    .split(/<br\s*\/?>|<hr[^>]*>/i)
    .map((l) => l
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim())
    .filter(Boolean);
}

async function wikiUniques() {
  const fields = [
    "items.name", "items.class_id", "items.base_item", "items.required_level",
    "items.drop_enabled", "items.implicit_stat_text", "items.explicit_stat_text",
  ].join(",");
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const url = `${WIKI}/w/api.php?action=cargoquery&format=json&limit=500&offset=${offset}` +
      `&tables=items&fields=${fields}&where=${encodeURIComponent('items.rarity_id="unique"')}`;
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok) throw new Error(`wiki: HTTP ${res.status}`);
    const json = await res.json();
    if (json.error) throw new Error(`wiki: ${json.error.info}`);
    const page = json.cargoquery.map((r) => r.title);
    rows.push(...page.map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, typeof v === "string" && !/stat text/.test(k) ? decode(v) : v]))));
    if (page.length < 500) break;
  }
  return rows;
}

async function main() {
  const [rows, bases, repoeUniques, version] = await Promise.all([
    wikiUniques(), load("base_items.min.json"), load("uniques.min.json"), gameVersion(),
  ]);
  const baseByName = new Map();
  for (const b of Object.values(bases)) if (b.release_state === "released" && !baseByName.has(b.name)) baseByName.set(b.name, b);
  const artByName = new Map();
  for (const u of Object.values(repoeUniques)) if (!u.is_alternate_art && u.visual_identity?.dds_file) artByName.set(u.name, u.visual_identity.dds_file.replace(/\.dds$/, ""));

  const out = {};
  const skipped = [];
  for (const r of rows) {
    const key = CLASS_KEYS[r["class id"]];
    const level = Number(r["required level"]) || 1;
    if (!key || r["drop enabled"] !== "1" || level > MAX_LEVEL) continue;
    const base = baseByName.get(r["base item"]);
    if (!base) {
      skipped.push(`${r.name} (base "${r["base item"]}" not in game data)`);
      continue;
    }
    const props = base.properties || {};
    const defences = [
      props.armour && "armour", props.evasion && "evasion", props.energy_shield && "energyShield",
    ].filter(Boolean);
    let id = toId(r.name);
    if (out[id]) id = `${id}${Object.keys(out).filter((k) => k.startsWith(id)).length + 1}`;
    out[id] = {
      id,
      name: r.name,
      key,
      base: r["base item"],
      level,
      defences,
      twoHanded: (base.tags || []).includes("twohand"),
      implicits: statLines(r["implicit stat text"]),
      explicits: statLines(r["explicit stat text"]),
      icon: artByName.get(r.name) || null,
    };
  }

  const ids = Object.keys(out).sort((a, b) => out[a].key.localeCompare(out[b].key) || out[a].level - out[b].level || a.localeCompare(b));
  const generated = new Date().toISOString().slice(0, 10);
  const lines = ids.map((id) => `    ${JSON.stringify(id)}: ${JSON.stringify(out[id])},`);
  const js = `/* Generated by tools/build-uniques.js on ${generated}. Do not edit by hand.
 * Unique stats, levels and bases: poe2wiki.net (https://www.poe2wiki.net), CC BY-NC-SA 3.0
 * (https://creativecommons.org/licenses/by-nc-sa/3.0/); this file is shared under the same licence.
 * Pictures, base defences and handedness: RePoE PoE2 export (game version ${version}). */
(function (root) {
  const data = {
    meta: ${JSON.stringify({ source: WIKI, license: "CC BY-NC-SA 3.0", gameVersion: version, generated, maxLevel: MAX_LEVEL })},
    uniques: {
${lines.join("\n")}
    },
  };
  if (typeof module === "object" && module.exports) module.exports = data;
  root.PoeUniqueData = data;
})(typeof globalThis !== "undefined" ? globalThis : this);
`;
  fs.writeFileSync(OUT_FILE, js);
  const noArt = ids.filter((id) => !out[id].icon).length;
  console.log(`${ids.length} campaign uniques written to ${OUT_FILE} (${noArt} without a picture, ${skipped.length} skipped).`);
  for (const s of skipped) console.warn("  skipped:", s);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
