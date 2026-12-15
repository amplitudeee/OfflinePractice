"use strict";
/*
 * Shared by tools/sync-appears-on.js and script/data-model.test.js.
 * Derives each modifier's `appearsOn` from data/slot-mods.json.
 */
const fs = require("node:fs");
const path = require("node:path");

const SLOT_MODS = path.join(__dirname, "..", "data", "slot-mods.json");

function loadSlotMods() {
  if (!fs.existsSync(SLOT_MODS)) return null;
  return JSON.parse(fs.readFileSync(SLOT_MODS, "utf8"));
}

// "gloves.energyShield" → "gloves", "mace2h" → "mace"
const appKey = (variant) => variant.split(".")[0].replace(/2h$/, "");

// text → Set of app keys where it rolls during the campaign
function campaignIndex(slotMods) {
  const index = new Map();
  for (const [variant, { mods }] of Object.entries(slotMods.slots)) {
    for (const m of mods) {
      if (!m.campaign) continue;
      const text = m.text.replace(/\n/g, " / ");
      if (!index.has(text)) index.set(text, new Set());
      index.get(text).add(appKey(variant));
    }
  }
  return index;
}

// → { [modId]: { appearsOn: [...sorted], missing: [source texts not found] } }
function deriveAppearsOn(modifierData, slotMods) {
  const index = campaignIndex(slotMods);
  const out = {};
  for (const [id, mod] of Object.entries(modifierData)) {
    const slots = new Set();
    const missing = [];
    for (const source of mod.sources) {
      const found = index.get(source);
      if (found) found.forEach((s) => slots.add(s));
      else missing.push(source);
    }
    out[id] = { appearsOn: [...slots].sort(), missing };
  }
  return out;
}

module.exports = { loadSlotMods, campaignIndex, deriveAppearsOn };
