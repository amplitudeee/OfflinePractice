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
test("every skill, modifier and class has text and valid references", () => {
  for (const s of Object.values(engine.skillData)) {
    assert.ok(typeof s.name === "string" && s.name, `skill ${s.id} name`);
    for (const w of [...s.weapons.required, ...s.weapons.best, ...s.weapons.viable]) {
      assert.ok(engine.equipmentRules.weaponTypes[w], `skill ${s.id} weapon ${w}`);
    }
  }
  for (const m of Object.values(engine.modifierData)) {
    assert.ok(typeof m.name === "string" && m.name, `mod ${m.id} name`);
    assert.ok(typeof m.explain === "string" && m.explain, `mod ${m.id} explain`);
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

test("wrong base defence → sell, however good the stats", () => {
  const a = engine.evaluateItem(sparkSorc, { slot: "chest", rarity: "rare", baseDefences: ["armour"], modifiers: ["maximumLife", "fireResistance", "movementSpeed"] });
  assert.equal(a.verdict, "sell");
  assert.equal(a.fit, "offPreference");
  // Even a boots movement-speed exception can't save a wrong base.
  assert.equal(verdict(sparkSorc, { slot: "boots", rarity: "rare", baseDefences: ["evasion"], modifiers: ["movementSpeed"] }), "sell");
  // Two defences, neither of them yours: still wrong.
  assert.equal(verdict(sparkSorc, { slot: "chest", rarity: "rare", baseDefences: ["armour", "evasion"], modifiers: ["maximumLife", "fireResistance"] }), "sell");
});

test("a mixed base that shares your defence is judged on its stats", () => {
  const chest = (baseDefences, modifiers) => engine.evaluateItem(sparkSorc, { slot: "chest", rarity: "rare", baseDefences, modifiers });
  const good = chest(["evasion", "energyShield"], ["maximumLife", "fireResistance"]);
  assert.equal(good.verdict, "compare");
  assert.equal(good.fit, "partial");
  assert.match(good.reasons[0], /Mixed base/);
  assert.equal(chest(["armour", "energyShield"], ["maximumLife", "fireResistance"]).verdict, "compare");
  assert.equal(chest(["evasion", "energyShield"], ["accuracy"]).verdict, "sell", "bad stats still sell");
  assert.equal(engine.baseFit(sparkSorc, ["energyShield"]), "preferred");
  assert.equal(engine.baseFit(sparkSorc, ["armour", "energyShield"]), "partial");
  assert.equal(engine.baseFit(sparkSorc, ["armour"]), "offPreference");
});

test("hybrid characters: single types and the matching hybrid are best, a base with one of theirs is partial", () => {
  const arEv = { ...sparkSorc, defences: ["armour", "evasion"] };
  const item = (baseDefences) => engine.evaluateItem(arEv, { slot: "helmet", rarity: "rare", baseDefences, modifiers: ["maximumLife", "fireResistance"] });
  assert.equal(item(["armour"]).fit, "preferred");
  assert.equal(item(["evasion"]).fit, "preferred");
  assert.equal(item(["armour", "evasion"]).fit, "preferred");
  assert.equal(item(["armour", "energyShield"]).fit, "partial");
  assert.equal(item(["armour", "energyShield"]).verdict, "compare");
  assert.equal(item(["energyShield"]).verdict, "sell");
});

test("a matching base is required, not a bonus stat", () => {
  const es = (rarity, modifiers) => engine.evaluateItem(sparkSorc, { slot: "chest", rarity, baseDefences: ["energyShield"], modifiers });
  assert.equal(es("magic", []).verdict, "sell", "magic needs one real stat");
  assert.equal(es("magic", ["maximumLife"]).verdict, "compare");
  assert.equal(es("rare", ["maximumLife"]).verdict, "sell");
  assert.equal(es("rare", ["maximumLife"]).fit, "preferred");
  // A focus is always Energy Shield: useless to an Armour character.
  const warrior = { ...sparkSorc, defences: ["armour"] };
  assert.equal(verdict(warrior, { weaponType: "focus", rarity: "rare", baseDefences: ["energyShield"], modifiers: ["castSpeed", "maximumLife", "fireResistance"] }), "sell");
});

test("required stats rise from act 3 on armour, jewellery and off-hands, not weapons or quivers", () => {
  const at = (act) => ({ ...sparkSorc, act });
  const need = (act, key, rarity) => engine.requiredStats(at(act), key, rarity);
  for (const key of ["helmet", "chest", "gloves", "boots", "belt", "ring", "amulet", "shield", "focus"]) {
    assert.deepEqual([need(1, key, "magic"), need(2, key, "rare")], [1, 2], `${key} early`);
    assert.deepEqual([need(3, key, "magic"), need(4, key, "rare")], [2, 3], `${key} late`);
  }
  for (const key of ["wand", "mace", "crossbow", "quiver"]) {
    assert.deepEqual([need(6, key, "magic"), need(6, key, "rare")], [1, 2], `${key} stays`);
  }
  assert.equal(need(1, "helmet", "unique"), null);
  assert.equal(need(1, "helmet", "normal"), null);
});

test("act 3 rare helmet: two good stats → sell, three → compare; a ⭐ stat still passes alone", () => {
  const p = { ...sparkSorc, act: 3 };
  const helmet = (modifiers) => engine.evaluateItem(p, { slot: "helmet", rarity: "rare", baseDefences: ["energyShield"], modifiers });
  assert.equal(helmet(["maximumLife", "fireResistance"]).verdict, "sell");
  assert.equal(helmet(["maximumLife", "fireResistance"]).needed, 3);
  assert.equal(helmet(["maximumLife", "fireResistance", "coldResistance"]).verdict, "compare");
  const boots = engine.evaluateItem(p, { slot: "boots", rarity: "magic", baseDefences: ["energyShield"], modifiers: ["movementSpeed"] });
  assert.equal(boots.verdict, "compare");
  // weapons keep the early bar
  assert.equal(verdict(p, { weaponType: "wand", rarity: "rare", modifiers: ["moreSpellDamage", "castSpeed"] }), "compare");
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

// --- generated skill data (script/skill-data.js, from tools/build-skill-data.js)
const skill = (id) => engine.skillData[id];
const fit = (skillId, weapon) => engine.getWeaponOptions(skillId).find((o) => o.type === weapon);

test("skill data is generated from the game, not hand-written", () => {
  assert.ok(Object.keys(engine.skillData).length > 200);
  assert.ok(engine.meta.gameVersion);
  assert.deepEqual(skill("spark").tags, ["duration", "lightning", "projectile", "spell"]);
  assert.deepEqual(skill("lightningArrow").requiredWeapons, ["bow"]);
  assert.equal(skill("spark").gemTier, 1);
});

test("buffs, curses and marks can't be a main skill; traps, totems and minions can", () => {
  assert.equal(skill("vulnerability").canBePrimary, false);
  assert.equal(skill("spark").canBePrimary, true);
  assert.equal(skill("raiseZombie").canBePrimary, true);
  assert.ok(Object.values(engine.skillData).some((s) => s.tags.includes("trap") && s.canBePrimary));
});

test("default weapon advice by skill type", () => {
  // spells → wand/staff; minions → sceptre
  assert.equal(fit("frostbolt", "wand").fit, "best");
  assert.equal(fit("raiseZombie", "sceptre").fit, "best");
  // weapon-locked skills from the game data
  assert.equal(fit("explosiveSpear", "spear").fit, "best");
  assert.equal(fit("explosiveSpear", "mace").allowed, false);
  assert.equal(fit("armourPiercingRounds", "crossbow").fit, "best");
  // melee without an override: every melee weapon viable, ranged/caster weapons not
  assert.equal(fit("boneshatter", "mace").fit, "viable");
  assert.equal(fit("boneshatter", "bow").fit, "other");
  // hand-written override
  assert.equal(fit("rollingSlam", "mace").fit, "best");
});

test("Rolling Slam Warrior: maces compare, bows sell, +melee levels exceptional", () => {
  const warrior = engine.createProfile({ classId: "warrior", primarySkill: "rollingSlam", weapon: "mace" });
  assert.equal(verdict(warrior, { weaponType: "mace", rarity: "rare", modifiers: ["localPhysicalDamage", "attackSpeed"] }), "compare");
  assert.equal(verdict(warrior, { weaponType: "bow", rarity: "rare", modifiers: ["localPhysicalDamage", "attackSpeed"] }), "sell");
  assert.equal(tier(warrior, "meleeSkillLevels"), "exceptional");
  assert.equal(tier(warrior, "spellDamage"), "irrelevant");
});

test("Raise Zombie Witch: minion levels exceptional, spell damage not", () => {
  const witch = engine.createProfile({ classId: "witch", primarySkill: "raiseZombie", weapon: "sceptre" });
  assert.equal(tier(witch, "minionSkillLevels"), "exceptional");
  assert.equal(tier(witch, "allyDamage"), "high");
  assert.equal(tier(witch, "castSpeed"), "irrelevant");
});

test("sceptres: each ally stat counts on its own, so a minion sceptre can pass", () => {
  const witch = engine.createProfile({ classId: "witch", primarySkill: "raiseZombie", weapon: "sceptre" });
  const counted = engine.getItemStats(witch, "sceptre").filter((s) => !s.exceptional);
  assert.ok(counted.length >= 4, counted.map((s) => s.id).join(", "));
  const sceptre = (modifiers) => verdict(witch, { weaponType: "sceptre", rarity: "rare", modifiers });
  assert.equal(sceptre(["allyDamage"]), "sell");
  assert.equal(sceptre(["allyDamage", "minionLife"]), "compare");
});

test("sceptres: 40%+ Spirit passes alone for minion builds; under 40% is one good stat", () => {
  const witch = engine.createProfile({ classId: "witch", primarySkill: "raiseZombie", weapon: "sceptre" });
  const stats = engine.getItemStats(witch, "sceptre");
  assert.ok(stats.find((s) => s.id === "sceptreSpiritHigh").exceptional);
  assert.equal(verdict(witch, { weaponType: "sceptre", rarity: "magic", modifiers: ["sceptreSpiritHigh"] }), "compare");
  assert.equal(verdict(witch, { weaponType: "sceptre", rarity: "rare", modifiers: ["sceptreSpirit"] }), "sell");
  assert.equal(verdict(witch, { weaponType: "sceptre", rarity: "rare", modifiers: ["sceptreSpirit", "allyDamage"] }), "compare");
  // Ally stats do nothing for a build without minions.
  assert.equal(tier(sparkSorc, "allyDamage"), "irrelevant");
});

test("weapon hands come from the game data", () => {
  assert.equal(engine.weaponHands.spear, "one");
  assert.equal(engine.weaponHands.bow, "two");
  assert.equal(engine.weaponHands.mace, "either");
});

test("spirit sceptre: any build with a free hand values it, two-handers can't hold one", () => {
  const huntress = engine.createProfile({ classId: "huntress", primarySkill: "explosiveSpear", weapon: "spear" });
  const witch = engine.createProfile({ classId: "witch", primarySkill: "raiseZombie", weapon: "sceptre" });
  assert.equal(engine.sceptreUse(huntress), "spirit");
  assert.equal(engine.sceptreUse(sparkSorc), "spirit");
  assert.equal(engine.sceptreUse(witch), "main");
  assert.equal(engine.sceptreUse(laRanger), null);

  // Huntress: only Spirit counts, and one Spirit stat is enough.
  assert.deepEqual(engine.getItemStats(huntress, "sceptre").map((s) => s.id), ["sceptreSpiritHigh", "sceptreSpirit"]);
  const sceptre = (profile, rarity, modifiers) => engine.evaluateItem(profile, { weaponType: "sceptre", rarity, modifiers });
  assert.equal(sceptre(huntress, "rare", ["sceptreSpirit"]).verdict, "compare");
  assert.equal(sceptre(huntress, "rare", ["sceptreSpirit"]).needed, 1);
  assert.equal(sceptre(huntress, "magic", ["sceptreSpiritHigh"]).verdict, "compare");
  assert.equal(sceptre(huntress, "rare", ["allyDamage", "minionLife"]).verdict, "sell");

  // Ranger with a bow: no free hand.
  assert.equal(tier(laRanger, "sceptreSpiritHigh"), "irrelevant");
  const ranger = sceptre(laRanger, "rare", ["sceptreSpiritHigh"]);
  assert.equal(ranger.verdict, "sell");
  assert.match(ranger.reasons[0], /both hands/);
});

test("class suggestions: hand-picked first, then attribute matches, exact matches before partial", () => {
  const sorc = engine.getSuggestedSkills("sorceress");
  assert.deepEqual(sorc.slice(0, 2), ["spark", "frostbolt"]);
  assert.ok(sorc.every((id) => skill(id).attributes.every((a) => a === "int")));
  assert.ok(sorc.every((id) => skill(id).canBePrimary));
  const monk = engine.getSuggestedSkills("monk");
  const firstSingle = monk.findIndex((id, i) => i >= 2 && skill(id).attributes.length === 1);
  assert.ok(monk.slice(2, firstSingle).every((id) => skill(id).attributes.length === 2));
  assert.notDeepEqual(engine.getSuggestedSkills("huntress").slice(0, 2), engine.getSuggestedSkills("ranger").slice(0, 2));
});

test("all 10 released classes, including Duelist and Shadow", () => {
  const classes = Object.keys(engine.classDefaults);
  assert.equal(classes.length, 10);
  assert.deepEqual(engine.classDefaults.duelist.attributes, ["str", "dex"]);
  assert.deepEqual(engine.classDefaults.duelist.defences, ["armour", "evasion"]);
  assert.deepEqual(engine.classDefaults.shadow.attributes, ["dex", "int"]);
  assert.deepEqual(engine.classDefaults.shadow.defences, ["evasion", "energyShield"]);
  for (const id of classes) assert.ok(engine.getSuggestedSkills(id).length > 0, `${id} has suggestions`);
});

test("same-attribute classes are told apart by their signature weapon", () => {
  const duelist = engine.getSuggestedSkills("duelist").slice(0, 3);
  const mercenary = engine.getSuggestedSkills("mercenary").slice(0, 3);
  assert.ok(duelist.every((id) => skill(id).tags.includes("sword")));
  assert.ok(mercenary.every((id) => skill(id).tags.includes("crossbow")));
});

test("every skill, weapon and slot picture is in img/ (run node tools/fetch-icons.js)", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.join(__dirname, "..");
  for (const id of Object.keys(engine.skillData)) {
    const url = engine.skillIconUrl(id);
    if (url) assert.ok(fs.existsSync(path.join(root, url)), `missing ${url}`);
  }
  for (const type of Object.keys(engine.weaponIcons)) {
    assert.ok(fs.existsSync(path.join(root, engine.weaponIconUrl(type))), `missing weapon ${type}`);
  }
  for (const slot of ["helmet", "chest", "gloves", "boots", "belt", "ring", "amulet"]) {
    const url = engine.slotIconUrl(slot);
    assert.ok(url && fs.existsSync(path.join(root, url)), `missing slot ${slot}`);
  }
});

test("skill search finds by name, main skills first", () => {
  const hits = engine.searchSkills("arrow");
  assert.ok(hits.includes("lightningArrow"));
  const firstNonPrimary = hits.findIndex((id) => !skill(id).canBePrimary);
  assert.ok(firstNonPrimary === -1 || hits.slice(firstNonPrimary).every((id) => !skill(id).canBePrimary));
});

// --- item-check screen ---------------------------------------------------------

test("item stats: boots offer movement speed as exceptional, listed first", () => {
  const stats = engine.getItemStats(sparkSorc, "boots");
  assert.equal(stats[0].id, "movementSpeed");
  assert.equal(stats[0].exceptional, true);
  assert.ok(stats.some((s) => s.id === "maximumLife"));
});

test("item stats: a weapon offers only damage stats", () => {
  const stats = engine.getItemStats(sparkSorc, "wand");
  assert.ok(stats.length > 0);
  assert.ok(stats[0].exceptional, "spell levels come first");
  assert.ok(stats.every((s) => engine.modifierData[s.id].kind === "offence"));
});

test("item stats: unknown slot gives an empty list", () => {
  assert.deepEqual(engine.getItemStats(sparkSorc, "nope"), []);
});

// The screen hides every stat getItemStats leaves out, so those must never
// be able to change a verdict. Check it for every class, slot and weapon type.
test("item stats: hidden stats never turn sell into compare", () => {
  const keys = [...Object.keys(engine.equipmentRules.slots), ...Object.keys(engine.equipmentRules.weaponTypes)];
  for (const classId of Object.keys(engine.classDefaults)) {
    const skillId = engine.getSuggestedSkills(classId)[0];
    const profile = engine.createProfile({ classId, primarySkill: skillId, weapon: null });
    for (const key of keys) {
      const shown = new Set(engine.getItemStats(profile, key).map((s) => s.id));
      const hidden = Object.keys(engine.modifierData).filter(
        (id) => engine.modifierData[id].appearsOn.includes(key) && !shown.has(id),
      );
      const isType = key in engine.equipmentRules.weaponTypes;
      const item = { slot: isType ? undefined : key, weaponType: isType ? key : undefined, rarity: "magic", modifiers: hidden };
      const result = engine.evaluateItem(profile, item);
      assert.notEqual(result.verdict, "compare", `${classId} ${key}: ${hidden.join(", ")}`);
    }
  }
});

test("item check: two shown stats pass a rare, one doesn't", () => {
  const p = sparkSorc;
  const ids = engine.getItemStats(p, "helmet").filter((s) => !s.exceptional).map((s) => s.id);
  const rare = (modifiers) => engine.evaluateItem(p, { slot: "helmet", rarity: "rare", modifiers });
  assert.equal(rare(ids.slice(0, 1)).verdict, "sell");
  assert.equal(rare(ids.slice(0, 2)).verdict, "compare");
});

// --- vendor search -------------------------------------------------------------
const searchData = require("./search-data.js");
const { campaignIndex } = require("../tools/slot-mods-lib.js");
const { asShown } = require("../tools/search-lib.js");

test("search fragments: each source is found, and no other campaign mod is (run node tools/build-search.js)", () => {
  const texts = [...campaignIndex(slotMods).keys()];
  for (const [id, mod] of Object.entries(engine.modifierData)) {
    const fragments = searchData.fragments[id];
    assert.ok(Array.isArray(fragments), `${id} has no fragments: rerun tools/build-search.js`);
    const res = fragments.map((f) => new RegExp(f, "i"));
    const wanted = mod.sources.filter((s) => texts.includes(s));
    const lines = (text) => text.split(" / ").map(asShown);
    for (const source of wanted)
      assert.ok(res.some((re) => lines(source).some((l) => re.test(l))), `${id}: nothing finds "${source}"`);
    const wantedLines = wanted.flatMap(lines);
    for (const text of texts.filter((t) => !wanted.includes(t)))
      for (const line of lines(text)) {
        if (wantedLines.some((w) => line.includes(w))) continue; // unavoidable overlap
        assert.ok(!res.some((re) => re.test(line)), `${id}: ${fragments.join("|")} also finds "${line}"`);
      }
    assert.ok(fragments.every((f) => !/\s/.test(f)), `${id}: a space would split the game's search`);
  }
});

test("vendor search fits the search box for every class, suggested skill and weapon", () => {
  for (const classId of Object.keys(engine.classDefaults))
    for (const skillId of engine.getSuggestedSkills(classId).slice(0, 5))
      for (const option of engine.getWeaponOptions(skillId).filter((o) => o.allowed && o.fit !== "other")) {
        const p = engine.createProfile({ classId, primarySkill: skillId, weapon: option.type });
        const r = engine.vendorRegex(p);
        assert.ok(r.regex.length > 0 && r.regex.length <= r.limit, `${classId} ${skillId} ${option.type}: ${r.regex.length}`);
        assert.ok(r.included.some((s) => s.id === "movementSpeed"), `${classId} ${skillId}: no movement speed`);
        assert.doesNotThrow(() => new RegExp(r.regex, "i"));
      }
});

test("vendor search: Spark wants spell levels first, a bow user gets no Spirit sceptres", () => {
  const spark = engine.vendorRegex(sparkSorc);
  assert.equal(spark.included[0].id, "spellSkillLevels");
  assert.ok(new RegExp(spark.regex, "i").test("+2 to Level of all Spell Skills"));
  assert.ok(new RegExp(spark.regex, "i").test("25% increased Movement Speed"));
  assert.ok(!new RegExp(spark.regex, "i").test("+12 to Accuracy Rating"));
  const ranger = engine.vendorRegex(laRanger);
  assert.ok(!ranger.included.some((s) => s.id.startsWith("sceptreSpirit")));
  const huntress = engine.createProfile({ classId: "huntress", primarySkill: "explosiveSpear", weapon: "spear" });
  assert.ok(engine.vendorRegex(huntress).included.some((s) => s.id === "sceptreSpiritHigh"));
});

// --- uniques, runes and other items -------------------------------------------
const actProfile = (base, act) => ({ ...base, act });

test("unique data: known slots, stat lines, pictures on disk", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.join(__dirname, "..");
  const keys = new Set([...Object.keys(engine.equipmentRules.slots), ...Object.keys(engine.equipmentRules.weaponTypes)]);
  const list = Object.values(engine.uniqueList);
  assert.ok(list.length > 300, "uniques loaded");
  for (const u of list) {
    assert.ok(keys.has(u.key), `${u.name}: unknown slot ${u.key}`);
    assert.ok(u.explicits.length, `${u.name}: no stats`);
    for (const line of [...u.implicits, ...u.explicits]) assert.ok(!/<|\[\[|&#|&lt;/.test(line), `${u.name}: markup in "${line}"`);
    const url = engine.uniqueIconUrl(u.id);
    if (url) assert.ok(fs.existsSync(path.join(root, url)), `missing ${url}`);
  }
  assert.equal(engine.uniqueMeta.license, "CC BY-NC-SA 3.0");
});

test("judgeLine: good, drawback, neutral and special lines", () => {
  const mark = (slot, text) => engine.judgeLine(sparkSorc, slot, text).mark;
  assert.equal(mark("ring", "+(25-35)% to all Elemental Resistances"), "good");
  assert.equal(mark("ring", "-(20-10)% to Fire Resistance"), "bad");
  assert.equal(mark("ring", "(10-15)% reduced maximum Life"), "bad");
  assert.equal(mark("belt", "Has 2 Charm Slots"), "plain");
  assert.equal(mark("helmet", "Every 3 seconds, Consume a nearby Corpse to Recover 20% of maximum Life"), "special");
});

test("evaluateUnique: base rule, stats like a rare, level check", () => {
  // Goldrim is an Evasion helmet: wrong base for an ES sorceress.
  const gold = engine.evaluateUnique(sparkSorc, "goldrim");
  assert.equal(gold.verdict, "market", "a unique is never vendored on our say-so");
  assert.match(gold.reasons[0], /Wrong base/);
  // ES + life helmet at level 10: wear it in act 1.
  assert.equal(engine.evaluateUnique(actProfile(sparkSorc, 1), "theDevouringDiadem").verdict, "use");
  // Evasion + all res: 2 good stats pass early, act 3 wants 3.
  assert.equal(engine.evaluateUnique(actProfile(laRanger, 1), "goldrim").verdict, "use");
  assert.equal(engine.evaluateUnique(actProfile(laRanger, 3), "goldrim").verdict, "market");
  // A good unique above the act's level waits in the stash.
  const later = Object.keys(engine.uniqueList)
    .map((id) => engine.evaluateUnique(actProfile(sparkSorc, 1), id))
    .find((r) => r.verdict === "later");
  assert.ok(later && later.level > 15, "some unique is kept for later");
  // Quivers only for bows; off-hands not with a two-handed weapon.
  const quiver = Object.values(engine.uniqueList).find((u) => u.key === "quiver");
  assert.equal(engine.evaluateUnique(sparkSorc, quiver.id).verdict, "market");
  const focus = Object.values(engine.uniqueList).find((u) => u.key === "focus");
  assert.equal(engine.evaluateUnique(laRanger, focus.id).verdict, "market");
});

test("evaluateRune: sockets follow the weapon", () => {
  assert.deepEqual(engine.runeSockets(sparkSorc), ["all", "armour", "caster"]);
  assert.deepEqual(engine.runeSockets(laRanger), ["all", "armour", "martial"]);
  const desert = engine.evaluateRune(sparkSorc, "desertRune");
  assert.equal(desert.verdict, "use");
  assert.deepEqual(desert.places.map((p) => p.socket).sort(), ["armour", "caster"]);
  const iron = engine.evaluateRune(laRanger, "ironRune");
  assert.ok(iron.places.some((p) => p.socket === "martial"));
});

test("evaluateRune: a rune that doesn't help is stashed, never sold", () => {
  const verdicts = new Set();
  for (const p of [sparkSorc, laRanger]) for (const r of engine.itemData.runes) verdicts.add(engine.evaluateRune(p, r.id).verdict);
  assert.deepEqual([...verdicts].sort(), ["stash", "use"]);
});

test("item guide: bilingual advice, pictures for every item and rune", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.join(__dirname, "..");
  const ids = new Set();
  for (const c of engine.itemGuide.categories) {
    assert.ok(typeof c.name === "string" && c.name, `${c.id} name`);
    assert.ok(engine.itemIconUrl(c.icon), `${c.id} icon`);
    for (const item of c.items) {
      assert.ok(!ids.has(item.id), `duplicate ${item.id}`);
      ids.add(item.id);
      assert.ok(engine.itemGuide.verdicts[item.verdict], `${item.id} verdict`);
      assert.ok(typeof item.advice === "string" && item.advice, `${item.id} advice`);
      if (item.onlyFor) assert.ok(typeof item.otherwise === "string" && item.otherwise, `${item.id} otherwise`);
      assert.ok(fs.existsSync(path.join(root, engine.itemIconUrl(item.id))), `missing picture ${item.id}`);
    }
  }
  for (const r of engine.itemData.runes) assert.ok(fs.existsSync(path.join(root, engine.itemIconUrl(r.id))), `missing picture ${r.id}`);
});

test("itemAdvice tailors weapon currency", () => {
  assert.equal(engine.itemAdvice(laRanger, "blacksmithsWhetstone").verdict, "use");
  assert.equal(engine.itemAdvice(sparkSorc, "blacksmithsWhetstone").verdict, "stash", "not useful to this character: stash it");
  assert.equal(engine.itemAdvice(sparkSorc, "arcanistsEtcher").verdict, "use");
  assert.equal(engine.itemAdvice(sparkSorc, "nope"), null);
  assert.match(engine.itemAdvice(sparkSorc, "scrollOfWisdom").advice, /Identifies an item/);
});

test("loot filter: weapon and off-hand classes follow the character", () => {
  const classes = (o) => engine.filterWeaponClasses(o);
  assert.deepEqual(classes({ weapon: "sword", defences: ["armour", "evasion"] }), { main: ["One Hand Swords", "Two Hand Swords"], offhand: ["Targes"] });
  assert.deepEqual(classes({ weapon: "bow", defences: ["evasion"] }).offhand, ["Quivers"]);
  assert.deepEqual(classes({ weapon: "wand", defences: ["energyShield"], spiritSceptre: true }).offhand, ["Foci", "Sceptres"]);
  assert.deepEqual(classes({ weapon: "quarterstaff", defences: ["evasion"] }).offhand, []);
  assert.deepEqual(classes({ weapon: "mace", defences: ["armour"] }).offhand, ["Tower Shields"]);
});

test("loot filter: valid syntax and only real class names", () => {
  // Filter class names from the game's item_classes.json.
  const known = new Set([
    "Stackable Currency", "Augment", "Omen", "Uncut Skill Gems", "Uncut Support Gems", "Uncut Spirit Gems", "Jewels",
    "Inscribed Ultimatum", "Trial Coins", "Waystones", "Pinnacle Keys", "Relics", "Life Flasks", "Mana Flasks", "Charms",
    "Body Armours", "Boots", "Gloves", "Helmets", "Amulets", "Belts", "Rings", "Quivers", "Foci", "Tower Shields", "Bucklers",
    "Targes", "Crest Shields", "Wands", "Staves", "Sceptres", "Bows", "Crossbows", "Spears", "One Hand Maces", "Two Hand Maces",
    "Quarterstaves", "One Hand Swords", "Two Hand Swords", "One Hand Axes", "Two Hand Axes", "Daggers", "Claws", "Flails", "Talismans",
  ]);
  const keywords = /^(Class|BaseType|Rarity|AreaLevel|DropLevel|StackSize|Sockets|Quality|Width|Height|BaseArmour|BaseEvasion|BaseEnergyShield|SetTextColor|SetBorderColor|SetBackgroundColor|SetFontSize|PlayAlertSound|MinimapIcon)\b/;
  const p = engine.createProfile({ name: "", classId: "duelist", primarySkill: "rollingSlam", weapon: "mace" });
  for (const weapon of Object.keys(engine.equipmentRules.weaponTypes).filter((w) => engine.equipmentRules.weaponTypes[w] === "weapon")) {
    for (const defences of engine.defenceOptions) {
      const text = engine.buildLootFilter({ ...engine.filterOptions({ ...p, weapon, defences }) });
      assert.match(text, new RegExp(`# VERSION: ${engine.FILTER_VERSION}`));
      for (const line of text.split("\n")) {
        if (!line.trim() || line.startsWith("#") || line === "Show" || line === "Hide") continue;
        assert.ok(line.startsWith("    ") && keywords.test(line.trim()), `bad line for ${weapon}: ${line}`);
        if (line.trim().startsWith("Class")) {
          for (const name of line.match(/"[^"]+"/g)) assert.ok(known.has(name.slice(1, -1)), `unknown class ${name}`);
        }
      }
      assert.ok(text.trimEnd().endsWith("SetFontSize 24"), "ends with the hide-all rule");
    }
  }
});

test("loot filter: exact defence bases first, then bases that share a defence", () => {
  const text = engine.buildLootFilter({ weapon: "wand", defences: ["energyShield"] });
  assert.match(text, /BaseArmour 0\n {4}BaseEvasion 0\n {4}BaseEnergyShield > 0/);
  assert.doesNotMatch(text, /BaseArmour > 0/, "no rule asks for a defence the character doesn't use");
  assert.match(text, /ARMOUR THAT SHARES YOUR DEFENCE[\s\S]*Class == [^\n]+\n {4}BaseEnergyShield > 0\n {4}Rarity == Rare/);
  const hybrid = engine.buildLootFilter({ weapon: "sword", defences: ["armour", "evasion"] });
  assert.match(hybrid, /\n {4}BaseArmour > 0\n {4}Rarity == Rare/, "a pure Armour base is shown for Armour/Evasion");
  assert.match(hybrid, /\n {4}BaseEvasion > 0\n {4}Rarity == Rare/);
});

test("recommended equipment follows the game's hand rules", () => {
  const mk = (classId, skill, weapon, defences) => ({ ...engine.createProfile({ classId, primarySkill: skill, weapon }), ...(defences ? { defences } : {}) });
  const l = (...a) => engine.recommendedLoadout(mk(...a));
  assert.equal(l("sorceress", "spark", "wand").offhand, "sceptre");
  assert.equal(l("sorceress", "spark", "wand").alternative, "focus");
  assert.equal(l("ranger", "lightningArrow", "bow").offhand, "quiver");
  // Warrior and Duelist hold a mace, sword or axe in both hands; others get the shield of their defences.
  assert.equal(l("warrior", "rollingSlam", "mace", ["armour"]).twoHandedGrip, true);
  const mace = l("monk", "rollingSlam", "mace", ["armour"]);
  assert.deepEqual([mace.offhand, mace.shield, mace.twoHandedToo], ["shield", "towerShield", true]);
  assert.equal(l("monk", "rollingSlam", "mace", ["armour", "evasion"]).shield, "targe");
  assert.equal(l("monk", "rollingSlam", "mace", ["evasion"]).shield, "buckler");
  assert.equal(l("monk", "rollingSlam", "mace", ["armour", "energyShield"]).shield, "crestShield");
  assert.equal(engine.recommendedLoadout({ ...mk("sorceress", "spark", "wand"), weapon: null }), null);
  // Every two-handed weapon except the bow has no off-hand; every one-handed one has one.
  const p = mk("monk", "rollingSlam", "mace");
  for (const [weapon, hands] of Object.entries(engine.weaponHands)) {
    const r = engine.recommendedLoadout({ ...p, weapon });
    if (weapon === "bow") assert.equal(r.offhand, "quiver");
    else if (hands === "two") assert.equal(r.offhand, null, weapon);
    else assert.ok(r.offhand, weapon);
    if (r.offhand) assert.ok(engine.equipmentRules.weaponTypes[r.offhand] === "offhand" || r.offhand === "sceptre", weapon);
  }
});

test("level warnings use each act's zone levels and never fire inside the safe band", () => {
  for (const a of engine.acts) assert.ok(a.zoneMin >= 1 && a.zoneMax >= a.zoneMin, `act ${a.act} has a zone range`);
  assert.equal(engine.levelCheck(null, 1), null);
  assert.equal(engine.levelCheck(10, 1), null);
  assert.equal(engine.levelCheck(30, 1).kind, "high");
  assert.equal(engine.levelCheck(5, 3).kind, "low");
  for (const a of engine.acts) {
    for (const level of [a.zoneMin, a.zoneMax, Math.round((a.zoneMin + a.zoneMax) / 2)]) assert.equal(engine.levelCheck(level, a.act), null, `act ${a.act} level ${level}`);
  }
});

test("loot filter: one key and file name per weapon + defence set", () => {
  assert.equal(engine.filterFileName({ weapon: "wand", defences: ["energyShield"] }), "poe2-helper-wand-es.filter");
  assert.equal(engine.filterFileName({ weapon: "sword", defences: ["evasion", "armour"] }), "poe2-helper-sword-ar-ev.filter");
  assert.equal(engine.filterKey({ weapon: "sword", defences: ["evasion", "armour"] }), engine.filterKey({ weapon: "sword", defences: ["armour", "evasion"] }));
  assert.notEqual(engine.filterKey({ weapon: "sword", defences: ["armour"] }), engine.filterKey({ weapon: "mace", defences: ["armour"] }));
});

// --- Off-hand choice (profile.offhand) ---------------------------------------
test("off-hand choices: one-handed weapons pick, bows and two-handers don't", () => {
  assert.deepEqual(engine.offhandChoices(sparkSorc), ["towerShield", "buckler", "targe", "crestShield", "focus", "sceptre"]);
  assert.deepEqual(engine.offhandChoices(laRanger), []);
  const warrior = engine.createProfile({ classId: "warrior", primarySkill: "rollingSlam", weapon: "mace" });
  assert.equal(engine.offhandChoices(warrior)[0], "twoHanded", "two-handed first for a mace");
  const staff = { ...sparkSorc, weapon: "staff" };
  assert.deepEqual(engine.offhandChoices(staff), []);
});

test("no pick: the suggestion, unchanged (old saves)", () => {
  const l = engine.recommendedLoadout(sparkSorc);
  assert.equal(l.offhand, "sceptre");
  assert.equal(l.chosen, false);
  assert.equal(l.suggested, "sceptre");
  assert.equal(engine.filterKey(engine.filterOptions(sparkSorc)), "wand|energyShield");
});

test("wand + Buckler: shield in the off-hand, no Spirit sceptre, own filter file", () => {
  const p = { ...sparkSorc, offhand: "buckler" };
  const l = engine.recommendedLoadout(p);
  assert.equal(l.offhand, "shield");
  assert.equal(l.shield, "buckler");
  assert.equal(l.chosen, true);
  assert.equal(l.suggested, "sceptre");
  assert.equal(engine.sceptreUse(p), null);
  const o = engine.filterOptions(p);
  assert.deepEqual(engine.filterWeaponClasses(o), { main: ["Wands"], offhand: ["Bucklers"] });
  assert.equal(engine.filterFileName(o), "poe2-helper-wand-buckler-es.filter");
  assert.notEqual(engine.filterKey(o), engine.filterKey(engine.filterOptions(sparkSorc)));
});

test("wand + focus: Foci only", () => {
  const o = engine.filterOptions({ ...sparkSorc, offhand: "focus" });
  assert.deepEqual(engine.filterWeaponClasses(o), { main: ["Wands"], offhand: ["Foci"] });
});

test("two-handed sword: no off-hand, only Two Hand Swords, no Spirit sceptre", () => {
  const duelist = { ...engine.createProfile({ classId: "duelist", primarySkill: "rollingSlam", weapon: "sword" }), offhand: "twoHanded" };
  const l = engine.recommendedLoadout(duelist);
  assert.equal(l.twoHandedGrip, true);
  assert.equal(l.offhand, null);
  assert.equal(engine.sceptreUse(duelist), null);
  const o = engine.filterOptions(duelist);
  assert.deepEqual(engine.filterWeaponClasses(o), { main: ["Two Hand Swords"], offhand: [] });
  assert.match(engine.filterFileName(o), /^poe2-helper-sword-2h-/);
});

test("Warrior and Duelist: two-handed is the suggestion; a shield is a pick", () => {
  const warrior = engine.createProfile({ classId: "warrior", primarySkill: "rollingSlam", weapon: "mace" });
  const l = engine.recommendedLoadout(warrior);
  assert.equal(l.suggested, "twoHanded");
  assert.equal(l.chosen, false);
  assert.equal(l.twoHandedGrip, true);
  assert.equal(l.offhand, null);
  assert.equal(engine.sceptreUse(warrior), null);
  const o = engine.filterOptions(warrior);
  assert.deepEqual(engine.filterWeaponClasses(o), { main: ["Two Hand Maces"], offhand: [] });
  // Picking it explicitly is the same file.
  assert.equal(engine.filterKey(engine.filterOptions({ ...warrior, offhand: "twoHanded" })), engine.filterKey(o));
  // A shield is now a pick of its own.
  const shield = engine.recommendedLoadout({ ...warrior, offhand: "towerShield" });
  assert.equal(shield.chosen, true);
  assert.equal(shield.offhand, "shield");
  // Other classes with a mace keep the shield suggestion.
  const monk = engine.createProfile({ classId: "monk", primarySkill: "rollingSlam", weapon: "mace" });
  assert.equal(engine.recommendedLoadout(monk).offhand, "shield");
});

test("picking the suggestion changes nothing; an invalid pick falls back", () => {
  const same = { ...sparkSorc, offhand: "sceptre" };
  assert.equal(engine.filterKey(engine.filterOptions(same)), engine.filterKey(engine.filterOptions(sparkSorc)));
  const bad = { ...laRanger, offhand: "buckler" };
  assert.equal(engine.recommendedLoadout(bad).offhand, "quiver");
  assert.equal(engine.recommendedLoadout({ ...sparkSorc, offhand: "twoHanded" }).chosen, false);
});

// --- share code (open a character on the PC) --------------------------------
test("a share code round-trips every class, skill, weapon, defence set, off-hand and act", () => {
  const classes = Object.keys(engine.classDefaults);
  const skills = Object.keys(engine.skillData);
  const weapons = Object.keys(engine.equipmentRules.weaponTypes).filter((w) => engine.equipmentRules.weaponTypes[w] === "weapon");
  const offhands = [null, ...Object.keys(engine.shieldNames), "focus", "sceptre", "twoHanded"];
  const seen = new Set();
  let i = 0;
  for (const skill of skills) {
    i++;
    const p = {
      ...engine.createProfile({ classId: classes[i % classes.length], primarySkill: skill, weapon: weapons[i % weapons.length], act: (i % engine.acts.length) + 1 }),
      defences: engine.defenceOptions[i % engine.defenceOptions.length],
      offhand: offhands[i % offhands.length],
    };
    const code = engine.shareCode(p);
    assert.match(code, /^[0-9A-HJKMNP-TV-Z]{7}$/);
    seen.add(code);
    const back = engine.profileFromShareCode(code);
    for (const k of ["classId", "weapon", "act", "offhand"]) assert.equal(back[k], p[k], `${skill} ${k}`);
    assert.deepEqual(back.skills, [{ id: skill, role: "primary" }]);
    assert.deepEqual([...back.defences].sort(), [...p.defences].sort());
    // The vendor search and filter on the PC match the phone's.
    assert.equal(engine.vendorRegex(back).regex, engine.vendorRegex(p).regex);
    assert.equal(engine.filterKey(engine.filterOptions(back)), engine.filterKey(engine.filterOptions(p)));
  }
  assert.equal(seen.size, skills.length);
});

test("a share code forgives case, dashes and look-alike letters, and catches typos", () => {
  const code = engine.shareCode(sparkSorc);
  const pretty = `${code.slice(0, 4)}-${code.slice(4)}`.toLowerCase();
  assert.equal(engine.profileFromShareCode(` ${pretty} `).weapon, "wand");
  assert.equal(engine.profileFromShareCode(code.replace(/1/g, "l").replace(/0/g, "O"))?.classId, "sorceress");
  let caught = 0;
  const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  for (let pos = 0; pos < 7; pos++)
    for (const ch of alphabet) {
      if (ch === code[pos]) continue;
      if (!engine.profileFromShareCode(code.slice(0, pos) + ch + code.slice(pos + 1))) caught++;
    }
  assert.ok(caught / (7 * 31) > 0.98, `caught ${caught} of ${7 * 31} one-letter typos`);
  for (const bad of ["", "ABC", "ABCDEFGH", "!!!!!!!"]) assert.equal(engine.profileFromShareCode(bad), null);
});

test("marketCheck: rares with stats other builds want, late sceptres", () => {
  const actProfile2 = (p, act) => ({ ...p, act });
  // A wand with +fire spell levels is a vendor for Spark, but worth checking.
  const wand = { weaponType: "wand", rarity: "rare", modifiers: ["fireSpellLevels", "maximumMana"] };
  assert.equal(verdict(sparkSorc, wand), "sell");
  assert.ok(engine.marketCheck(sparkSorc, wand));
  // The same stat on a magic item: vendor.
  assert.equal(engine.marketCheck(sparkSorc, { ...wand, rarity: "magic" }), null);
  // Off-build boots: the market question's movement speed flags them.
  assert.ok(engine.marketCheck(sparkSorc, { slot: "boots", rarity: "rare", modifiers: [], market: ["movementSpeed"] }));
  // A stat that can't roll on the slot never counts.
  assert.equal(engine.marketCheck(sparkSorc, { slot: "ring", rarity: "rare", modifiers: [], market: ["movementSpeed"] }), null);
  // Plain rares: vendor.
  assert.equal(engine.marketCheck(sparkSorc, { slot: "gloves", rarity: "rare", modifiers: ["accuracy"] }), null);
  // Rare sceptres from act 3 on.
  assert.equal(engine.marketCheck(actProfile2(laRanger, 2), { weaponType: "sceptre", rarity: "rare", modifiers: [] }), null);
  assert.ok(engine.marketCheck(actProfile2(laRanger, 3), { weaponType: "sceptre", rarity: "rare", modifiers: [] }));
  // marketStats lists only what rolls there.
  assert.deepEqual(engine.marketStats("boots").map((s) => s.id), ["movementSpeed"]);
  assert.deepEqual(engine.marketStats("ring"), []);
});

test("uniques: one card per name, exact copies dropped, versions asked after", () => {
  const chest = engine.uniquesFor("chest").filter((u) => u.name === "Atziri's Splendour");
  assert.equal(chest.length, 1, "Atziri's Splendour shows once");
  const versions = engine.uniqueVersions(chest[0].id);
  assert.equal(versions.length, 7);
  assert.ok(versions.every((v) => v.label && engine.uniqueList[v.id]), "every version has a label");
  assert.equal(new Set(versions.map((v) => v.label)).size, 7, "labels tell the versions apart");
  // Exact copies on the wiki become one entry with no version question.
  assert.equal(engine.uniqueVersions("deidbell").length, 1);
  assert.equal(engine.uniquesFor("helmet").filter((u) => u.name === "Deidbell").length, 1);
  // No name shows twice in any slot.
  for (const key of new Set(Object.values(engine.uniqueList).map((u) => u.key))) {
    const names = engine.uniquesFor(key).map((u) => u.name);
    assert.equal(names.length, new Set(names).size, key);
  }
});

test("index.html loads every script and stylesheet with the same ?v= version", () => {
  const html = require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "index.html"), "utf8");
  const refs = [...html.matchAll(/(?:src|href)="(\.\/(?:script|css)\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 5);
  const versions = new Set(refs.map((r) => r.match(/\?v=([\w-]+)$/)?.[1]));
  assert.equal(versions.size, 1, refs.join(" "));
  assert.ok([...versions][0], "every file needs a ?v= version");
});
