#!/usr/bin/env node
/*
 * Builds script/skill-data.js, the list of skill gems a player can pick, from
 * the RePoE PoE2 export, plus the campaign acts (by town) and one picture per
 * weapon type for the setup screens. It holds GAME FACTS ONLY (tags, attributes, the weapon
 * requirements the data exposes, icon, description). Our recommendations
 * (best weapons, class suggestions, overrides) live in script/data-model.js.
 *
 * Usage (from the poe2ipadlootfilter folder):
 *   node tools/build-skill-data.js              download fresh data
 *   node tools/build-skill-data.js --from DIR   read skill_gems.min.json + skills.min.json from DIR
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { SOURCE, fromDir, load, gameVersion, plain } = require("./repoe.js");

const OUT_FILE = path.join(__dirname, "..", "script", "skill-data.js");

// Gem tags that describe requirements or bookkeeping, not what the skill does.
const DROP_TAGS = new Set(["strength", "dexterity", "intelligence", "grants_active_skill", "repeatable"]);
// Skill types that mean "needs this weapon". Melee weapon needs are NOT in the
// export; data-model.js fills those in.
const WEAPON_TYPES = { Bow: "bow", Spear: "spear", CrossbowAmmoSkill: "crossbow", ShieldSkill: "shield" };
const ATTRIBUTES = { strength: "str", dexterity: "dex", intelligence: "int" };

// "Lightning Arrow" → "lightningArrow", "Kelari's Judgement" → "kelarisJudgement"
const toId = (name) =>
  name
    .replace(/['’]/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
    .join("");

async function main() {
  console.log(fromDir() ? `Reading ${fromDir()}` : `Downloading from ${SOURCE}`);
  const [gems, skills, bases, areas] = await Promise.all([
    load("skill_gems.min.json"),
    load("skills.min.json"),
    load("base_items.min.json"),
    load("world_areas.min.json"),
  ]);

  // Campaign acts, identified by their town (beginners know the town name
  // better than the act number). Act 10+ is the endgame.
  const acts = Object.values(areas)
    .filter((a) => a.is_town && !a.is_hideout && a.act >= 1 && a.act < 10 && a.name !== "Login Scene")
    .sort((a, b) => a.act - b.act)
    .map((a) => ({ act: a.act, town: a.name, areaLevel: a.area_level }));
  // The level range of each act's story zones (G<act>_<n> ids; world maps and
  // "[DNT]" placeholders left out), for the level-vs-act warning.
  for (const act of acts) {
    const levels = Object.values(areas)
      .filter((a) => a.act === act.act && !a.is_town && !a.is_hideout && a.area_level > 0)
      .filter((a) => /^G\d+_\d/.test(a.id || "") && !/DNT/.test(a.name))
      .map((a) => a.area_level);
    if (levels.length) Object.assign(act, { zoneMin: Math.min(...levels), zoneMax: Math.max(...levels) });
  }

  // One picture per weapon type for the weapon cards: the earliest normal base.
  const WEAPON_CLASSES = {
    wand: "Wand", staff: "Staff", sceptre: "Sceptre", bow: "Bow", crossbow: "Crossbow", spear: "Spear",
    mace: "One Hand Mace", quarterstaff: "Warstaff", sword: "One Hand Sword", axe: "One Hand Axe",
    dagger: "Dagger", claw: "Claw", flail: "Flail", talisman: "Talisman", focus: "Focus", quiver: "Quiver", shield: "Buckler",
  };
  const weaponIcons = {};
  for (const [type, itemClass] of Object.entries(WEAPON_CLASSES)) {
    const base = Object.values(bases)
      .filter((b) => b.item_class === itemClass && b.release_state === "released" && b.domain === "item")
      .filter((b) => b.visual_identity?.dds_file && !/Demigod/i.test(b.visual_identity.dds_file))
      .sort((a, b) => a.drop_level - b.drop_level)[0];
    if (base) weaponIcons[type] = base.visual_identity.dds_file.replace(/\.dds$/, "");
  }
  // The same for armour and jewellery slots (the item check's slot cards).
  const SLOT_CLASSES = {
    helmet: "Helmet", chest: "Body Armour", gloves: "Gloves", boots: "Boots", belt: "Belt", ring: "Ring", amulet: "Amulet",
  };
  const slotIcons = {};
  for (const [slot, itemClass] of Object.entries(SLOT_CLASSES)) {
    const base = Object.values(bases)
      .filter((b) => b.item_class === itemClass && b.release_state === "released" && b.domain === "item")
      .filter((b) => b.visual_identity?.dds_file && !/Demigod/i.test(b.visual_identity.dds_file))
      .sort((a, b) => a.drop_level - b.drop_level)[0];
    if (base) slotIcons[slot] = base.visual_identity.dds_file.replace(/\.dds$/, "");
  }

  // Hands each main-hand weapon type needs: "one", "two" or "either" (maces,
  // swords and axes come in both). A one-handed weapon leaves the other hand
  // free for a sceptre, shield or focus.
  const HAND_CLASSES = {
    wand: ["Wand"], staff: ["Staff"], sceptre: ["Sceptre"], bow: ["Bow"], crossbow: ["Crossbow"], spear: ["Spear"],
    mace: ["One Hand Mace", "Two Hand Mace"], quarterstaff: ["Warstaff"], sword: ["One Hand Sword", "Two Hand Sword"],
    axe: ["One Hand Axe", "Two Hand Axe"], dagger: ["Dagger"], claw: ["Claw"], flail: ["Flail"], talisman: ["Talisman"],
  };
  const weaponHands = {};
  for (const [type, classes] of Object.entries(HAND_CLASSES)) {
    const found = new Set(
      Object.values(bases)
        .filter((b) => classes.includes(b.item_class) && b.release_state === "released" && b.domain === "item")
        .map((b) => ((b.tags || []).includes("twohand") ? "two" : "one")),
    );
    weaponHands[type] = found.size > 1 ? "either" : [...found][0] || "two";
  }

  const out = {};
  for (const [gemId, gem] of Object.entries(gems)) {
    // Only active gems a player can actually cut from an Uncut Skill Gem:
    // tier 0 = granted by ascendancies, uniques or items.
    if (gem.gem_type !== "active" || gem.base_item?.release_state !== "released") continue;
    if (!(gem.crafting_level > 0) || /Unique/.test(gemId)) continue;

    const skill = skills[gem.grants_skills[0]]?.active_skill;
    if (!skill) continue;
    const types = skill.types || [];

    const tags = gem.tags.filter((t) => !DROP_TAGS.has(t));
    if ((types.includes("Minion") || types.includes("CreatesMinion")) && !tags.includes("minion")) tags.push("minion");
    const requiredWeapons = Object.entries(WEAPON_TYPES)
      .filter(([type]) => types.includes(type))
      .map(([, weapon]) => weapon);
    for (const w of requiredWeapons) if (!tags.includes(w)) tags.push(w);

    // Can it be someone's main damage skill? (Not a pure buff, aura, mark or herald.)
    const has = (t) => types.includes(t);
    const dealsDamage =
      has("CreatesMinion") ||
      has("Minion") || // spectres, tamed beasts
      has("ThrowsTrap") ||
      has("SummonsTotem") ||
      ((has("Attack") || has("Spell")) && (has("Hit") || has("DamageOverTime")));

    const name = gem.base_item.display_name;
    // Placeholder and internal test gems.
    if (/^coming soon$/i.test(name) || /^\[DNT/i.test(name)) continue;
    const id = toId(name);
    if (out[id]) throw new Error(`Duplicate skill id ${id} (${name})`);
    out[id] = {
      id,
      name,
      gemTier: gem.crafting_level,
      tags: tags.sort(),
      attributes: Object.entries(gem.requirement_weights || {})
        .filter(([, w]) => w > 0)
        .map(([a]) => ATTRIBUTES[a]),
      requiredWeapons,
      canBePrimary: dealsDamage,
      icon: gem.icon_dds_file ? gem.icon_dds_file.replace(/\.dds$/, "") : null,
      description: skill.description ? plain(skill.description).replace(/\n/g, " ") : "",
    };
  }

  const ids = Object.keys(out).sort();
  const version = await gameVersion();
  const generated = new Date().toISOString().slice(0, 10);
  const lines = ids.map((id) => `    ${JSON.stringify(id)}: ${JSON.stringify(out[id])},`);
  const js = `/* Generated by tools/build-skill-data.js from RePoE PoE2 (game version ${version}) on ${generated}.
 * Do not edit by hand: rerun the script after a patch. Recommendations live in data-model.js. */
(function (root) {
  const data = {
    meta: ${JSON.stringify({ source: SOURCE, gameVersion: version, generated, iconBase: `${SOURCE}/`, iconExt: ".webp" })},
    acts: ${JSON.stringify(acts)},
    weaponIcons: ${JSON.stringify(weaponIcons)},
    slotIcons: ${JSON.stringify(slotIcons)},
    weaponHands: ${JSON.stringify(weaponHands)},
    skills: {
${lines.join("\n")}
    },
  };
  if (typeof module === "object" && module.exports) module.exports = data;
  root.PoeSkillData = data;
})(typeof globalThis !== "undefined" ? globalThis : this);
`;
  fs.writeFileSync(OUT_FILE, js);
  const primary = ids.filter((id) => out[id].canBePrimary).length;
  console.log(`Game version ${version}: ${ids.length} skills (${primary} can be a main skill) written to ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
