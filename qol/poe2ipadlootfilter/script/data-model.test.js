const test = require("node:test");
const assert = require("node:assert/strict");

const engine = require("./data-model.js");
const { loadSlotMods, deriveAppearsOn } = require("../tools/slot-mods-lib.js");

// Test characters from the design log.
const sparkSorc = engine.createProfile({ name: "LightningLady", classId: "sorceress", primarySkill: "spark", weapon: "wand" });
const laRanger = engine.createProfile({ name: "Arrows", classId: "ranger", primarySkill: "lightningArrow", weapon: "bow" });

const tier = (profile, mod) => engine.getModifierRelevance(profile, mod).tier;
const verdict = (profile, item) => engine.evaluateItem(profile, item).verdict;

// --- data integrity (protects contributors adding skills/mods) --------------
test("every skill, modifier and class has en + es text and valid references", () => {
  for (const s of Object.values(engine.skillData)) {
    assert.ok(s.name.en && s.name.es, `skill ${s.id} name`);
    for (const w of [...s.weapons.required, ...s.weapons.best, ...s.weapons.viable]) {
      assert.ok(engine.equipmentRules.weaponTypes[w], `skill ${s.id} weapon ${w}`);
    }
  }
  for (const m of Object.values(engine.modifierData)) {
    assert.ok(m.name.en && m.name.es, `mod ${m.id} name`);
    assert.ok(m.explain.en && m.explain.es, `mod ${m.id} explain`);
    assert.ok(["offence", "defence", "attribute", "utility"].includes(m.kind), `mod ${m.id} kind`);
    if (m.kind === "offence") assert.ok(engine.TIERS.includes(m.tier), `mod ${m.id} tier`);
  }
  for (const [id, c] of Object.entries(engine.classDefaults)) {
    for (const sk of c.recommendedSkills) assert.ok(engine.skillData[sk], `class ${id} skill ${sk}`);
  }
});

// --- real game data (data/slot-mods.json, from tools/build-slot-mods.js) -----
const slotMods = loadSlotMods();
test("modifierData sources exist and appearsOn matches the game data", { skip: !slotMods && "run node tools/build-slot-mods.js" }, () => {
  const derived = deriveAppearsOn(engine.modifierData, slotMods);
  for (const [id, mod] of Object.entries(engine.modifierData)) {
    assert.deepEqual(derived[id].missing, [], `${id}: sources not in game data`);
    assert.deepEqual([...mod.appearsOn].sort(), derived[id].appearsOn, `${id}: run node tools/sync-appears-on.js`);
  }
});

test("every appearsOn key is a known slot or weapon type", () => {
  const keys = new Set([...Object.keys(engine.equipmentRules.slots), ...Object.keys(engine.equipmentRules.weaponTypes)]);
  for (const mod of Object.values(engine.modifierData)) {
    for (const k of mod.appearsOn) assert.ok(keys.has(k), `${mod.id}: unknown slot ${k}`);
  }
});

// --- modifier relevance ------------------------------------------------------
test("Spark: spell/lightning/cast speed high, +spell levels exceptional", () => {
  assert.equal(tier(sparkSorc, "spellDamage"), "high");
  assert.equal(tier(sparkSorc, "moreSpellDamage"), "high");
  assert.equal(tier(sparkSorc, "lightningSpellLevels"), "exceptional");
  assert.equal(tier(sparkSorc, "fireSpellLevels"), "irrelevant");
  assert.equal(tier(sparkSorc, "lightningDamage"), "high");
  assert.equal(tier(sparkSorc, "castSpeed"), "high");
  assert.equal(tier(sparkSorc, "spellSkillLevels"), "exceptional");
});

test("Spark: attack mods irrelevant, cold is conditional (Cold Infusion)", () => {
  assert.equal(tier(sparkSorc, "localPhysicalDamage"), "irrelevant");
  assert.equal(tier(sparkSorc, "attackSpeed"), "irrelevant");
  assert.equal(tier(sparkSorc, "accuracy"), "irrelevant");
  assert.equal(tier(sparkSorc, "coldDamage"), "conditional");
});

test("exceptional mods must benefit the build: minion levels do nothing for Spark", () => {
  assert.equal(tier(sparkSorc, "minionSkillLevels"), "irrelevant");
});

test("attack builds value weapon physical damage (no blanket 'physical = ignore')", () => {
  assert.equal(tier(laRanger, "localPhysicalDamage"), "high");
  assert.equal(tier(laRanger, "attackSpeed"), "high");
  assert.equal(tier(laRanger, "lightningDamage"), "high");
  assert.equal(tier(laRanger, "spellDamage"), "irrelevant");
});

test("secondary skills widen the list without matching the primary", () => {
  const p = structuredClone(sparkSorc);
  p.skills.push({ id: "frostbolt", role: "secondary" });
  assert.equal(tier(p, "coldDamage"), "useful");
  assert.equal(tier(p, "lightningDamage"), "high");
});

test("defence preference: ES high for Sorceress, armour conditional, overridable", () => {
  assert.equal(tier(sparkSorc, "energyShield"), "high");
  assert.equal(tier(sparkSorc, "armour"), "conditional");
  const p = { ...sparkSorc, defences: ["armour", "energyShield"] };
  assert.equal(tier(p, "armour"), "high");
});

// --- worked examples from the design log ------------------------------------
// Patch 1.0: wands roll "more Spell Damage", not "increased Spell Damage".
test("Rare wand: more spell damage + cast speed + mana → compare", () => {
  assert.equal(verdict(sparkSorc, { weaponType: "wand", rarity: "rare", modifiers: ["moreSpellDamage", "castSpeed", "maximumMana"] }), "compare");
});

test("Rare wand: +spell levels + mana + junk → compare (exceptional override)", () => {
  assert.equal(verdict(sparkSorc, { weaponType: "wand", rarity: "rare", modifiers: ["spellSkillLevels", "maximumMana", "accuracy"] }), "compare");
  assert.equal(verdict(sparkSorc, { weaponType: "wand", rarity: "rare", modifiers: ["lightningSpellLevels", "maximumMana"] }), "compare");
});

test("Rare wand: +fire spell levels + mana → sell for Spark", () => {
  assert.equal(verdict(sparkSorc, { weaponType: "wand", rarity: "rare", modifiers: ["fireSpellLevels", "maximumMana"] }), "sell");
});

test("Rare gloves: life + fire res + cold res → compare (defence counts on armour)", () => {
  assert.equal(verdict(sparkSorc, { slot: "gloves", rarity: "rare", modifiers: ["maximumLife", "fireResistance", "coldResistance"] }), "compare");
});

test("Rare gloves: accuracy + strength + armour → sell for Spark Sorceress", () => {
  assert.equal(verdict(sparkSorc, { slot: "gloves", rarity: "rare", modifiers: ["accuracy", "strength", "armour"] }), "sell");
});

test("Rare gloves: added attack damage + attack speed → sell for Spark, compare for Lightning Arrow", () => {
  const gloves = { slot: "gloves", rarity: "rare", modifiers: ["addedDamageToAttacks", "attackSpeed"] };
  assert.equal(verdict(sparkSorc, gloves), "sell");
  assert.equal(verdict(laRanger, gloves), "compare");
});

test("Rare boots: movement speed + junk → compare (slot exception)", () => {
  assert.equal(verdict(sparkSorc, { slot: "boots", rarity: "rare", modifiers: ["movementSpeed", "accuracy"] }), "compare");
});

test("Chest A (armour base) vs Chest B (ES base) for Sorceress", () => {
  const a = engine.evaluateItem(sparkSorc, { slot: "chest", rarity: "rare", baseDefences: ["armour"], modifiers: ["maximumLife", "fireResistance"] });
  const b = engine.evaluateItem(sparkSorc, { slot: "chest", rarity: "rare", baseDefences: ["energyShield"], modifiers: ["maximumLife"] });
  assert.equal(a.verdict, "compare");
  assert.equal(a.fit, "offPreference");
  assert.equal(b.verdict, "compare");
  assert.equal(b.fit, "preferred");
});

test("Magic ES chest and rare ES chest both pass; rarity doesn't rank them", () => {
  const magic = engine.evaluateItem(sparkSorc, { slot: "chest", rarity: "magic", baseDefences: ["energyShield"], modifiers: ["maximumLife"] });
  const rare = engine.evaluateItem(sparkSorc, { slot: "chest", rarity: "rare", baseDefences: ["energyShield"], modifiers: ["maximumLife", "fireResistance", "coldResistance"] });
  assert.equal(magic.verdict, "compare");
  assert.equal(rare.verdict, "compare");
  assert.equal(magic.fit, rare.fit);
});

test("weapons only count offence: a life-only wand doesn't pass", () => {
  assert.equal(verdict(sparkSorc, { weaponType: "wand", rarity: "magic", modifiers: ["maximumLife"] }), "sell");
});

test("wrong weapon type for the skill → sell, however good the mods", () => {
  assert.equal(verdict(sparkSorc, { weaponType: "bow", rarity: "rare", modifiers: ["localPhysicalDamage", "attackSpeed"] }), "sell");
  assert.equal(verdict(laRanger, { weaponType: "wand", rarity: "rare", modifiers: ["spellDamage", "castSpeed"] }), "sell");
  assert.equal(verdict(laRanger, { weaponType: "bow", rarity: "rare", modifiers: ["localPhysicalDamage", "attackSpeed"] }), "compare");
});

test("uniques go to lookup, normals are skipped", () => {
  assert.equal(verdict(sparkSorc, { slot: "ring", rarity: "unique", modifiers: [] }), "lookup");
  assert.equal(verdict(sparkSorc, { slot: "ring", rarity: "normal", modifiers: [] }), "skip");
});

test("weapon options: Spark suggests wand/staff, Lightning Arrow requires bow", () => {
  const spark = engine.getWeaponOptions("spark");
  assert.equal(spark.find((o) => o.type === "wand").fit, "best");
  const la = engine.getWeaponOptions("lightningArrow");
  assert.equal(la.find((o) => o.type === "wand").allowed, false);
});

// --- legacy adapter keeps the current UI working ----------------------------
test("amulet: +projectile levels count for Spark and Lightning Arrow, +melee levels don't", () => {
  assert.equal(tier(sparkSorc, "projectileSkillLevels"), "exceptional");
  assert.equal(tier(laRanger, "projectileSkillLevels"), "exceptional");
  assert.equal(tier(laRanger, "meleeSkillLevels"), "irrelevant");
});

test("utility mods never count: rarity is irrelevant, flasks useful", () => {
  assert.equal(tier(sparkSorc, "itemRarity"), "irrelevant");
  assert.equal(tier(sparkSorc, "flasks"), "useful");
  assert.equal(verdict(sparkSorc, { slot: "belt", rarity: "magic", modifiers: ["flasks"] }), "sell");
});

test("legacy getRecommendations still returns keep/ignore rows", () => {
  const rows = engine.getRecommendations("spark", "sorceress", "energyShield", "weapons");
  assert.ok(rows.some((r) => r.status === "keep"));
  assert.ok(rows.every((r) => typeof r.name === "string" && r.reason));
});
