(function (root, factory) {
  const isNode = typeof module === "object" && module.exports;
  // Generated game data (tools/build-skill-data.js). In the browser,
  // script/skill-data.js must load before this file.
  const generatedSkills = isNode ? require("./skill-data.js") : root.PoeSkillData;
  // Vendor-search fragments (tools/build-search.js); loads before this file too.
  const generatedSearch = isNode ? require("./search-data.js") : root.PoeSearchData;
  // Uniques (tools/build-uniques.js, from poe2wiki), item pictures and runes
  // (tools/build-items.js) and the hand-written item advice (item-guide.js).
  const generatedUniques = isNode ? require("./unique-data.js") : root.PoeUniqueData;
  const generatedItems = isNode ? require("./item-data.js") : root.PoeItemData;
  const itemGuide = isNode ? require("./item-guide.js") : root.PoeItemGuide;
  const api = factory(generatedSkills, generatedSearch, generatedUniques, generatedItems, itemGuide);

  if (isNode) {
    module.exports = api;
  }

  root.PoeRecommendationEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (generatedSkills, generatedSearch, generatedUniques, generatedItems, itemGuide) {
  "use strict";

  /*
   * PoE 2 campaign loot engine.
   *
   * Four static data structures + one runtime structure:
   *   skillData       what a skill IS (generated game facts + our weapon advice)
   *   modifierData    what a modifier HELPS (match rules, base tier, explanation)
   *   equipmentRules  how each SLOT and RARITY is judged
   *   classDefaults   starting defence / attribute / skill suggestions per class
   *   profile         (runtime, saved per character in localStorage later)
   *
   * Relevance comes from shared tags between skills and modifiers, never from
   * per-skill modifier lists. `verified: false` marks game data that still has
   * to be checked against the live game / poe2db before release.
   */

  const meta = {
    dataVersion: 2,
    gameVersion: generatedSkills?.meta?.gameVersion || "unknown",
  };

  // ---------------------------------------------------------------------------
  // Tiers (the five agreed relevance categories), ordered weakest → strongest.
  // ---------------------------------------------------------------------------
  const TIERS = ["irrelevant", "conditional", "useful", "high", "exceptional"];
  const rank = (tier) => TIERS.indexOf(tier);
  const best = (a, b) => (rank(a) >= rank(b) ? a : b);
  const cap = (tier, max) => (rank(tier) > rank(max) ? max : tier);

  // Skill roles. Additional skills widen the list without matching the
  // primary's importance; "setup" skills (which enhance the primary) may still
  // introduce exceptional modifiers.
  const roleRules = {
    primary: { maxTier: "exceptional", allowExceptional: true },
    secondary: { maxTier: "useful", allowExceptional: false },
    setup: { maxTier: "useful", allowExceptional: true },
    utility: { maxTier: "conditional", allowExceptional: false },
  };

  // ---------------------------------------------------------------------------
  // 1. skillData = generated game facts (script/skill-data.js)
  //               + default weapon advice by skill type
  //               + hand-written overrides below
  // ---------------------------------------------------------------------------
  // tags             : gem tags (spell/attack/minion/melee, damage types, mechanics)
  // conditionalTags  : tags the skill CAN use through an optional mechanic;
  //                    matching mods are shown as "conditional", never counted
  // weapons          : required (must use) / best (⭐) / viable (✓); anything
  //                    else is "other" and sold by evaluateItem
  // attributes       : from the gem's requirement weights
  // gemTier          : Uncut Skill Gem level needed (when it becomes available)
  // canBePrimary     : deals damage (not a pure buff / curse / mark / warcry)
  const MELEE_WEAPONS = ["mace", "quarterstaff", "sword", "axe", "spear", "dagger", "claw", "flail", "talisman"];
  const OFFHANDS = ["focus", "quiver", "shield"];

  // Weapon advice when no override exists. Melee weapon needs are not in the
  // game export, so melee skills get "all melee weapons viable" rather than a
  // guess that could make the app sell a usable weapon.
  function defaultWeapons(skill) {
    const required = skill.requiredWeapons.filter((w) => !OFFHANDS.includes(w));
    const has = (t) => skill.tags.includes(t);
    if (required.length) return { required, best: [...required], viable: [] };
    if (has("minion")) return { required: [], best: ["sceptre"], viable: ["wand", "staff", "focus"] };
    if (has("spell") && !has("attack")) return { required: [], best: ["wand", "staff"], viable: ["focus", "sceptre"] };
    if (has("sword")) return { required: [], best: ["sword"], viable: MELEE_WEAPONS.filter((w) => w !== "sword") };
    if (has("melee")) return { required: [], best: [], viable: [...MELEE_WEAPONS] };
    if (has("projectile")) return { required: [], best: [], viable: ["bow", "crossbow", "spear"] };
    return { required: [], best: [], viable: [...MELEE_WEAPONS, "bow", "crossbow"] };
  }

  // Our own knowledge on top of the generated data. Keep this list short:
  // only what the export can't tell us. `verified: true` once checked in game.
  const skillOverrides = {
    spark: {
      conditionalTags: ["cold"],
      conditionalNote: {
        en: "Spark can consume Cold Infusion to add cold damage.",
        es: "Spark puede consumir Infusión de Frío para añadir daño de frío.",
      },
    },
    rollingSlam: { weapons: { required: [], best: ["mace"], viable: MELEE_WEAPONS.filter((w) => w !== "mace") } },
    tempestFlurry: { weapons: { required: [], best: ["quarterstaff"], viable: MELEE_WEAPONS.filter((w) => w !== "quarterstaff") } },
    iceStrike: { weapons: { required: [], best: ["quarterstaff"], viable: MELEE_WEAPONS.filter((w) => w !== "quarterstaff") } },
  };

  const skillData = {};
  for (const [id, raw] of Object.entries(generatedSkills?.skills || {})) {
    const override = skillOverrides[id] || {};
    skillData[id] = {
      ...raw,
      name: { en: raw.name, es: raw.name }, // the export is English-only
      conditionalTags: [],
      weapons: defaultWeapons(raw),
      defaultRole: raw.canBePrimary ? "secondary" : "utility",
      verified: false,
      ...override,
    };
  }

  // ---------------------------------------------------------------------------
  // 2. modifierData
  // ---------------------------------------------------------------------------
  // One entry = one checkbox the player can tick. Built from real game data:
  //
  // kind       : offence | defence | attribute | utility
  // match      : { all, any } skill tags needed for relevance (offence only).
  //              Both empty = applies to everyone at its base tier.
  // tier       : tier vs the PRIMARY skill (offence) or fixed tier (defence,
  //              utility). Role rules cap it for additional skills.
  // defenceType: armour / evasion / energyShield → tier follows the preference
  // attribute  : str / dex / int / all
  // sources    : exact mod texts from data/slot-mods.json ("#" = number,
  //              " / " joins hybrid lines). One text may feed several entries.
  // appearsOn  : slots / weapon types where a source rolls in the campaign.
  //              DERIVED: the test fails if it differs from slot-mods.json.
  // explain    : beginner text; {skill} = the skill that makes it relevant
  const t = (en, es) => ({ en, es });
  const NONE = { all: [], any: [] };

  const modifierData = {
    // === Spell offence ======================================================
    spellSkillLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["spell"], any: [] },
      name: t("+# to Level of all Spell Skills", "+# al nivel de todas las gemas de hechizo"),
      sources: ["+# to Level of all Spell Skills"],
      appearsOn: ["amulet", "focus", "staff", "wand"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    lightningSpellLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["spell", "lightning"], any: [] },
      name: t("+# to Level of all Lightning Spell Skills", "+# al nivel de todas las gemas de hechizo de rayo"),
      sources: ["+# to Level of all Lightning Spell Skills"],
      appearsOn: ["staff", "wand"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    coldSpellLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["spell", "cold"], any: [] },
      name: t("+# to Level of all Cold Spell Skills", "+# al nivel de todas las gemas de hechizo de frío"),
      sources: ["+# to Level of all Cold Spell Skills"],
      appearsOn: ["staff", "wand"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    fireSpellLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["spell", "fire"], any: [] },
      name: t("+# to Level of all Fire Spell Skills", "+# al nivel de todas las gemas de hechizo de fuego"),
      sources: ["+# to Level of all Fire Spell Skills"],
      appearsOn: ["staff", "wand"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    chaosSpellLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["spell", "chaos"], any: [] },
      name: t("+# to Level of all Chaos Spell Skills", "+# al nivel de todas las gemas de hechizo de caos"),
      sources: ["+# to Level of all Chaos Spell Skills"],
      appearsOn: ["staff", "wand"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    physicalSpellLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["spell", "physical"], any: [] },
      name: t("+# to Level of all Physical Spell Skills", "+# al nivel de todas las gemas de hechizo físico"),
      sources: ["+# to Level of all Physical Spell Skills"],
      appearsOn: ["staff", "wand"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    moreSpellDamage: {
      kind: "offence", tier: "high", match: { all: ["spell"], any: [] },
      name: t("#% more Spell Damage", "#% más daño de hechizos"),
      sources: ["#% more Spell Damage", "#% more Spell Damage / +# to maximum Mana"],
      appearsOn: ["focus", "staff", "wand"],
      explain: t("Directly increases {skill}'s damage.", "Aumenta directamente el daño de {skill}."),
    },
    spellDamage: {
      kind: "offence", tier: "high", match: { all: ["spell"], any: [] },
      name: t("#% increased Spell Damage", "#% de daño de hechizos aumentado"),
      sources: ["#% increased Spell Damage"],
      appearsOn: ["amulet"],
      explain: t("Directly increases {skill}'s damage.", "Aumenta directamente el daño de {skill}."),
    },
    castSpeed: {
      kind: "offence", tier: "high", match: { all: ["spell"], any: [] },
      name: t("#% increased Cast Speed", "#% de velocidad de lanzamiento aumentada"),
      sources: ["#% increased Cast Speed"],
      appearsOn: ["amulet", "focus", "ring", "staff", "wand"],
      explain: t("Lets you cast {skill} more often.", "Te permite lanzar {skill} más seguido."),
    },
    spellProjectiles: {
      kind: "offence", tier: "high", match: { all: ["spell", "projectile"], any: [] },
      name: t("Chance for Spells to fire additional Projectiles", "Probabilidad de que los hechizos disparen proyectiles adicionales"),
      sources: ["#% chance for Spell Skills to fire # additional Projectiles"],
      appearsOn: ["staff", "wand"],
      explain: t("More {skill} projectiles means more hits.", "Más proyectiles de {skill} significa más golpes."),
    },
    spellCritChance: {
      kind: "offence", tier: "useful", match: { all: ["spell"], any: [] },
      name: t("#% increased Critical Hit Chance for Spells", "#% de probabilidad de golpe crítico con hechizos"),
      sources: ["#% increased Critical Hit Chance for Spells"],
      appearsOn: ["focus", "staff", "wand"],
      explain: t("More critical hits with {skill}.", "Más golpes críticos con {skill}."),
    },
    spellCritDamage: {
      kind: "offence", tier: "conditional", match: { all: ["spell"], any: [] },
      name: t("#% increased Critical Spell Damage Bonus", "#% de bonificación de daño crítico de hechizos"),
      sources: ["#% increased Critical Spell Damage Bonus"],
      appearsOn: ["focus", "staff", "wand"],
      explain: t("Only good if {skill} crits often.", "Solo sirve si {skill} hace muchos críticos."),
    },
    maximumMana: {
      kind: "offence", tier: "useful", match: { all: [], any: ["spell", "attack"] },
      name: t("+# to maximum Mana / % increased maximum Mana", "+# de maná máximo / % de maná máximo aumentado"),
      sources: [
        "+# to maximum Mana", "#% increased maximum Mana", "#% more Spell Damage / +# to maximum Mana",
        "#% increased Armour / +# to maximum Mana", "#% increased Evasion Rating / +# to maximum Mana",
        "#% increased Energy Shield / +# to maximum Mana", "#% increased Armour and Evasion / +# to maximum Mana",
        "#% increased Armour and Energy Shield / +# to maximum Mana", "#% increased Evasion and Energy Shield / +# to maximum Mana",
        "#% increased Spirit / +# to maximum Mana",
      ],
      appearsOn: ["amulet", "belt", "boots", "focus", "gloves", "helmet", "ring", "sceptre", "staff", "wand"],
      explain: t("More mana to keep using {skill}.", "Más maná para seguir usando {skill}."),
    },
    manaSustain: {
      kind: "offence", tier: "useful", match: { all: [], any: ["spell", "attack"] },
      name: t("Mana Regeneration / Mana per enemy killed", "Regeneración de maná / maná por enemigo asesinado"),
      sources: ["#% increased Mana Regeneration Rate", "#% increased Light Radius / #% increased Mana Regeneration Rate", "Gain # Mana per enemy killed"],
      appearsOn: ["amulet", "axe", "bow", "claw", "crossbow", "dagger", "flail", "focus", "gloves", "mace", "quarterstaff", "quiver", "ring", "sceptre", "spear", "staff", "sword", "talisman", "wand"],
      explain: t("Helps you keep using {skill} without running dry.", "Te ayuda a seguir usando {skill} sin quedarte sin maná."),
    },
    // === Damage for any skill ===============================================
    damageAsExtra: {
      kind: "offence", tier: "high", match: { all: [], any: ["spell", "attack"] },
      name: t("Gain #% of Damage as Extra Fire / Cold / Lightning", "Gana #% del daño como daño extra de fuego / frío / rayo"),
      sources: ["Gain #% of Damage as Extra Fire Damage", "Gain #% of Damage as Extra Cold Damage", "Gain #% of Damage as Extra Lightning Damage"],
      appearsOn: ["staff", "wand"],
      explain: t("Adds extra damage to every {skill} hit.", "Añade daño extra a cada golpe de {skill}."),
    },
    lightningDamage: {
      kind: "offence", tier: "high", match: { all: ["lightning"], any: [] },
      name: t("#% increased Lightning Damage", "#% de daño de rayo aumentado"),
      sources: ["#% increased Lightning Damage"],
      appearsOn: ["ring"],
      explain: t("Increases {skill}'s lightning damage.", "Aumenta el daño de rayo de {skill}."),
    },
    coldDamage: {
      kind: "offence", tier: "high", match: { all: ["cold"], any: [] },
      name: t("#% increased Cold Damage", "#% de daño de frío aumentado"),
      sources: ["#% increased Cold Damage"],
      appearsOn: ["ring"],
      explain: t("Increases {skill}'s cold damage.", "Aumenta el daño de frío de {skill}."),
    },
    fireDamage: {
      kind: "offence", tier: "high", match: { all: ["fire"], any: [] },
      name: t("#% increased Fire Damage", "#% de daño de fuego aumentado"),
      sources: ["#% increased Fire Damage"],
      appearsOn: ["ring"],
      explain: t("Increases {skill}'s fire damage.", "Aumenta el daño de fuego de {skill}."),
    },
    chaosDamage: {
      kind: "offence", tier: "high", match: { all: ["chaos"], any: [] },
      name: t("#% increased Chaos Damage", "#% de daño de caos aumentado"),
      sources: ["#% increased Chaos Damage"],
      appearsOn: ["ring"],
      explain: t("Increases {skill}'s chaos damage.", "Aumenta el daño de caos de {skill}."),
    },
    shockChance: {
      kind: "offence", tier: "useful", match: { all: ["lightning"], any: [] },
      name: t("#% increased chance to Shock", "#% de probabilidad de electrocutar aumentada"),
      sources: ["#% increased chance to Shock"],
      appearsOn: ["staff", "wand"],
      explain: t("Shocked enemies take more damage from {skill}.", "Los enemigos electrocutados reciben más daño de {skill}."),
    },
    freezeBuildup: {
      kind: "offence", tier: "useful", match: { all: ["cold"], any: [] },
      name: t("#% increased Freeze Buildup", "#% de acumulación de congelación aumentada"),
      sources: ["#% increased Freeze Buildup"],
      appearsOn: ["staff", "wand"],
      explain: t("{skill} freezes enemies faster.", "{skill} congela a los enemigos más rápido."),
    },
    igniteChance: {
      kind: "offence", tier: "useful", match: { all: ["fire"], any: [] },
      name: t("#% increased Flammability Magnitude", "#% de magnitud de inflamabilidad aumentada"),
      sources: ["#% increased Flammability Magnitude"],
      appearsOn: ["staff", "wand"],
      explain: t("{skill} ignites enemies more easily.", "{skill} incendia a los enemigos más fácilmente."),
    },
    critChance: {
      kind: "offence", tier: "conditional", match: NONE,
      name: t("#% increased Critical Hit Chance", "#% de probabilidad de golpe crítico aumentada"),
      sources: ["#% increased Critical Hit Chance", "#% increased Critical Hit Chance for Attacks"],
      appearsOn: ["amulet", "axe", "bow", "claw", "crossbow", "dagger", "flail", "gloves", "helmet", "mace", "quarterstaff", "quiver", "spear", "sword", "talisman"],
      explain: t("Only good if your build crits often.", "Solo sirve si tu build hace muchos críticos."),
    },
    critDamage: {
      kind: "offence", tier: "conditional", match: NONE,
      name: t("Critical Damage Bonus", "Bonificación de daño crítico"),
      sources: ["#% increased Critical Damage Bonus", "+#% to Critical Damage Bonus", "#% increased Critical Damage Bonus for Attack Damage"],
      appearsOn: ["amulet", "axe", "bow", "claw", "crossbow", "dagger", "flail", "mace", "quarterstaff", "quiver", "spear", "sword", "talisman"],
      explain: t("Only good if your build crits often.", "Solo sirve si tu build hace muchos críticos."),
    },
    // === Attack offence =====================================================
    meleeSkillLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["attack", "melee"], any: [] },
      name: t("+# to Level of all Melee Skills", "+# al nivel de todas las gemas cuerpo a cuerpo"),
      sources: ["+# to Level of all Melee Skills"],
      appearsOn: ["amulet", "axe", "claw", "dagger", "flail", "gloves", "mace", "quarterstaff", "spear", "sword", "talisman"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    projectileSkillLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["projectile"], any: [] },
      name: t("+# to Level of all Projectile Skills", "+# al nivel de todas las gemas de proyectil"),
      sources: ["+# to Level of all Projectile Skills"],
      appearsOn: ["amulet", "bow", "crossbow", "quiver", "spear"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    localPhysicalDamage: {
      kind: "offence", tier: "high", match: { all: ["attack"], any: [] },
      name: t("#% increased Physical Damage (weapon)", "#% de daño físico aumentado (arma)"),
      sources: ["#% increased Physical Damage", "#% increased Physical Damage / +# to Accuracy Rating"],
      appearsOn: ["axe", "bow", "claw", "crossbow", "dagger", "flail", "mace", "quarterstaff", "spear", "sword", "talisman"],
      explain: t("Raises the weapon's base damage, which {skill} uses for every hit.", "Sube el daño base del arma, que {skill} usa en cada golpe."),
    },
    localAddedDamage: {
      kind: "offence", tier: "high", match: { all: ["attack"], any: [] },
      name: t("Adds # to # Damage (weapon)", "Añade # a # de daño (arma)"),
      sources: ["Adds # to # Physical Damage", "Adds # to # Fire Damage", "Adds # to # Cold Damage", "Adds # to # Lightning Damage"],
      appearsOn: ["axe", "bow", "claw", "crossbow", "dagger", "flail", "mace", "quarterstaff", "spear", "sword", "talisman"],
      explain: t("Adds flat damage to every {skill} hit.", "Añade daño fijo a cada golpe de {skill}."),
    },
    addedDamageToAttacks: {
      kind: "offence", tier: "high", match: { all: ["attack"], any: [] },
      name: t("Adds # to # Damage to Attacks", "Añade # a # de daño a los ataques"),
      sources: [
        "Adds # to # Physical Damage to Attacks", "Adds # to # Fire damage to Attacks",
        "Adds # to # Cold damage to Attacks", "Adds # to # Lightning damage to Attacks",
      ],
      appearsOn: ["gloves", "quiver", "ring"],
      explain: t("Adds flat damage to every {skill} hit.", "Añade daño fijo a cada golpe de {skill}."),
    },
    elementalAttackDamage: {
      kind: "offence", tier: "high", match: { all: ["attack"], any: ["fire", "cold", "lightning"] },
      name: t("#% increased Elemental Damage with Attacks", "#% de daño elemental con ataques aumentado"),
      sources: ["#% increased Elemental Damage with Attacks"],
      appearsOn: ["axe", "bow", "claw", "crossbow", "dagger", "flail", "mace", "quarterstaff", "spear", "sword", "talisman"],
      explain: t("Increases {skill}'s elemental damage.", "Aumenta el daño elemental de {skill}."),
    },
    bowDamage: {
      kind: "offence", tier: "high", match: { all: ["bow"], any: [] },
      name: t("#% increased Damage with Bow Skills", "#% de daño con habilidades de arco aumentado"),
      sources: ["#% increased Damage with Bow Skills"],
      appearsOn: ["quiver"],
      explain: t("Increases {skill}'s damage.", "Aumenta el daño de {skill}."),
    },
    attackSpeed: {
      kind: "offence", tier: "high", match: { all: ["attack"], any: [] },
      name: t("#% increased Attack Speed", "#% de velocidad de ataque aumentada"),
      sources: ["#% increased Attack Speed"],
      appearsOn: ["axe", "bow", "claw", "crossbow", "dagger", "flail", "gloves", "mace", "quarterstaff", "quiver", "spear", "sword", "talisman"],
      explain: t("Lets you use {skill} more often.", "Te permite usar {skill} más seguido."),
    },
    bowProjectiles: {
      kind: "offence", tier: "useful", match: { all: ["bow"], any: [] },
      name: t("Bow Attacks fire an additional Projectile", "Los ataques con arco disparan un proyectil adicional"),
      sources: ["Bow Attacks have +#% Surpassing chance to fire an additional Projectile"],
      appearsOn: ["bow", "quiver"],
      explain: t("More {skill} arrows means more hits.", "Más flechas de {skill} significa más golpes."),
    },
    projectileSpeed: {
      kind: "offence", tier: "useful", match: { all: ["projectile"], any: [] },
      name: t("#% increased Projectile Speed", "#% de velocidad de proyectiles aumentada"),
      sources: ["#% increased Projectile Speed"],
      appearsOn: ["quiver"],
      explain: t("{skill} projectiles travel faster.", "Los proyectiles de {skill} viajan más rápido."),
    },
    accuracy: {
      kind: "offence", tier: "useful", match: { all: ["attack"], any: [] },
      name: t("+# to Accuracy Rating", "+# de precisión"),
      sources: ["+# to Accuracy Rating", "#% increased Light Radius / +# to Accuracy Rating", "#% increased Physical Damage / +# to Accuracy Rating"],
      appearsOn: ["amulet", "axe", "bow", "claw", "crossbow", "dagger", "flail", "gloves", "helmet", "mace", "quarterstaff", "quiver", "ring", "spear", "sword", "talisman"],
      explain: t("Makes {skill} miss less.", "Hace que {skill} falle menos."),
    },
    attackSustain: {
      kind: "offence", tier: "useful", match: { all: ["attack"], any: [] },
      name: t("Life Leech / Life per Enemy Hit", "Robo de vida / vida por enemigo golpeado"),
      sources: [
        "Leech #% of Physical Attack Damage as Life", "Leech #% of Physical Attack Damage as Mana",
        "Leeches #% of Physical Damage as Life", "Leeches #% of Physical Damage as Mana",
        "Gain # Life per Enemy Hit with Attacks", "Grants # Life per Enemy Hit",
      ],
      appearsOn: ["axe", "bow", "claw", "crossbow", "dagger", "flail", "gloves", "mace", "quarterstaff", "ring", "spear", "sword", "talisman"],
      explain: t("Heals you while you hit with {skill}.", "Te cura mientras golpeas con {skill}."),
    },
    // === Minions ============================================================
    minionSkillLevels: {
      kind: "offence", tier: "exceptional", match: { all: ["minion"], any: [] },
      name: t("+# to Level of all Minion Skills", "+# al nivel de todas las gemas de esbirro"),
      sources: ["+# to Level of all Minion Skills"],
      appearsOn: ["amulet", "helmet", "sceptre"],
      explain: t("Raises the level of {skill}, a big damage jump on its own.", "Sube el nivel de {skill}; por sí solo es un gran aumento de daño."),
    },
    // Sceptre Spirit, the one place a roll value matters: 40%+ increased Spirit
    // (tier 4+, item level 33+) is worth comparing on its own. Sceptres have
    // 100 base Spirit, so the item then shows Spirit 140+. Every build can
    // spend Spirit on buffs, so these count for anyone who can hold a sceptre
    // (needsFreeHand: not with a bow, crossbow, staff, quarterstaff or
    // talisman); see sceptreUse().
    sceptreSpiritHigh: {
      kind: "offence", tier: "exceptional", match: NONE, needsFreeHand: true,
      name: t("40% or more increased Spirit (item shows Spirit 140+)", "40% o más de espíritu aumentado (el objeto muestra 140+ de espíritu)"),
      sources: ["#% increased Spirit"],
      appearsOn: ["sceptre"],
      explain: t("Lots of Spirit: room for more minions and buffs.", "Mucho espíritu: espacio para más esbirros y bonificaciones."),
    },
    sceptreSpirit: {
      kind: "offence", tier: "high", match: NONE, needsFreeHand: true,
      name: t("Increased Spirit, under 40%", "Espíritu aumentado, menos del 40%"),
      sources: ["#% increased Spirit", "#% increased Spirit / +# to maximum Mana"],
      appearsOn: ["sceptre"],
      explain: t("More Spirit: room for more minions and buffs.", "Más espíritu: espacio para más esbirros y bonificaciones."),
    },
    // One entry per line that can roll, so a sceptre with three ally stats
    // counts three good stats (they used to share one checkbox).
    allyDamage: {
      kind: "offence", tier: "high", match: { all: ["minion"], any: [] },
      name: t("Allies in your Presence deal #% increased Damage", "Los aliados en tu presencia infligen #% de daño aumentado"),
      sources: ["Allies in your Presence deal #% increased Damage"],
      appearsOn: ["sceptre"],
      explain: t("Your minions hit harder.", "Tus esbirros golpean más fuerte."),
    },
    allyAddedDamage: {
      kind: "offence", tier: "high", match: { all: ["minion"], any: [] },
      name: t("Allies in your Presence deal # to # added Attack Damage (any element)", "Los aliados en tu presencia infligen # a # de daño de ataque añadido (cualquier elemento)"),
      sources: [
        "Allies in your Presence deal # to # added Attack Physical Damage", "Allies in your Presence deal # to # added Attack Fire Damage",
        "Allies in your Presence deal # to # added Attack Cold Damage", "Allies in your Presence deal # to # added Attack Lightning Damage",
      ],
      appearsOn: ["sceptre"],
      explain: t("Your minions hit harder.", "Tus esbirros golpean más fuerte."),
    },
    allySpeed: {
      kind: "offence", tier: "high", match: { all: ["minion"], any: [] },
      name: t("Allies in your Presence have #% increased Attack / Cast Speed", "Los aliados en tu presencia tienen #% de velocidad de ataque / lanzamiento aumentada"),
      sources: ["Allies in your Presence have #% increased Attack Speed", "Allies in your Presence have #% increased Cast Speed"],
      appearsOn: ["sceptre"],
      explain: t("Your minions attack faster.", "Tus esbirros atacan más rápido."),
    },
    minionLife: {
      kind: "offence", tier: "high", match: { all: ["minion"], any: [] },
      name: t("Minions have #% increased maximum Life", "Los esbirros tienen #% de vida máxima aumentada"),
      sources: ["Minions have #% increased maximum Life"],
      appearsOn: ["sceptre"],
      explain: t("Your minions die less often.", "Tus esbirros mueren menos."),
    },
    allyCritical: {
      kind: "offence", tier: "useful", match: { all: ["minion"], any: [] },
      name: t("Allies in your Presence: Critical Hit Chance / Critical Damage", "Aliados en tu presencia: probabilidad / daño de golpe crítico"),
      sources: ["Allies in your Presence have #% increased Critical Hit Chance", "Allies in your Presence have #% increased Critical Damage Bonus"],
      appearsOn: ["sceptre"],
      explain: t("A little more minion damage.", "Un poco más de daño de esbirros."),
    },
    allyDefences: {
      kind: "offence", tier: "useful", match: { all: ["minion"], any: [] },
      name: t("Allies in your Presence: Resistances / Life Regeneration", "Aliados en tu presencia: resistencias / regeneración de vida"),
      sources: ["Allies in your Presence have +#% to all Elemental Resistances", "Allies in your Presence Regenerate # Life per second"],
      appearsOn: ["sceptre"],
      explain: t("Your minions survive a bit longer.", "Tus esbirros sobreviven un poco más."),
    },
    spirit: {
      kind: "offence", tier: "conditional", match: NONE,
      name: t("+# to Spirit", "+# de espíritu"),
      sources: ["+# to Spirit"],
      appearsOn: ["amulet", "chest"],
      explain: t("Lets you keep more minions and buffs active.", "Te permite mantener más esbirros y bonificaciones activos."),
    },

    // === Defence (same for everyone) =========================================
    maximumLife: {
      kind: "defence", tier: "high",
      name: t("+# to maximum Life / % increased maximum Life", "+# de vida máxima / % de vida máxima aumentada"),
      sources: [
        "+# to maximum Life", "#% increased maximum Life",
        "#% increased Armour / +# to maximum Life", "#% increased Evasion Rating / +# to maximum Life",
        "#% increased Energy Shield / +# to maximum Life", "#% increased Armour and Evasion / +# to maximum Life",
        "#% increased Armour and Energy Shield / +# to maximum Life", "#% increased Evasion and Energy Shield / +# to maximum Life",
      ],
      appearsOn: ["amulet", "belt", "boots", "chest", "gloves", "helmet", "ring", "shield"],
      explain: t("More life means fewer deaths in the campaign.", "Más vida significa menos muertes en la campaña."),
    },
    fireResistance: {
      kind: "defence", tier: "high",
      name: t("+#% to Fire Resistance", "+#% de resistencia al fuego"),
      sources: ["+#% to Fire Resistance"],
      appearsOn: ["amulet", "belt", "boots", "chest", "focus", "gloves", "helmet", "ring", "shield"],
      explain: t("Resistances matter more each act.", "Las resistencias importan más en cada acto."),
    },
    coldResistance: {
      kind: "defence", tier: "high",
      name: t("+#% to Cold Resistance", "+#% de resistencia al frío"),
      sources: ["+#% to Cold Resistance"],
      appearsOn: ["amulet", "belt", "boots", "chest", "focus", "gloves", "helmet", "ring", "shield"],
      explain: t("Resistances matter more each act.", "Las resistencias importan más en cada acto."),
    },
    lightningResistance: {
      kind: "defence", tier: "high",
      name: t("+#% to Lightning Resistance", "+#% de resistencia al rayo"),
      sources: ["+#% to Lightning Resistance"],
      appearsOn: ["amulet", "belt", "boots", "chest", "focus", "gloves", "helmet", "ring", "shield"],
      explain: t("Resistances matter more each act.", "Las resistencias importan más en cada acto."),
    },
    allResistances: {
      kind: "defence", tier: "high",
      name: t("+#% to all Elemental Resistances", "+#% a todas las resistencias elementales"),
      sources: ["+#% to all Elemental Resistances"],
      appearsOn: ["amulet", "ring", "shield"],
      explain: t("Three resistances in one line.", "Tres resistencias en una sola línea."),
    },
    chaosResistance: {
      kind: "defence", tier: "useful",
      name: t("+#% to Chaos Resistance", "+#% de resistencia al caos"),
      sources: ["+#% to Chaos Resistance"],
      appearsOn: ["amulet", "belt", "boots", "chest", "focus", "gloves", "helmet", "ring", "shield"],
      explain: t("Nice to have; less urgent than other resistances.", "Útil, pero menos urgente que otras resistencias."),
    },
    movementSpeed: {
      kind: "defence", tier: "high",
      name: t("#% increased Movement Speed", "#% de velocidad de movimiento aumentada"),
      sources: ["#% increased Movement Speed"],
      appearsOn: ["boots"],
      explain: t("Faster campaign runs and easier dodging.", "Campaña más rápida y esquivar es más fácil."),
    },
    lifeSustain: {
      kind: "defence", tier: "useful",
      name: t("Life Regeneration / Life per enemy killed / Recoup", "Regeneración de vida / vida por enemigo asesinado / recuperación"),
      sources: ["# Life Regeneration per second", "Gain # Life per enemy killed", "#% of Damage taken Recouped as Life", "#% of Damage taken Recouped as Mana"],
      appearsOn: ["amulet", "axe", "belt", "boots", "bow", "chest", "claw", "crossbow", "dagger", "flail", "gloves", "helmet", "mace", "quarterstaff", "quiver", "ring", "spear", "staff", "sword", "talisman", "wand"],
      explain: t("Keeps your life topped up between fights.", "Mantiene tu vida llena entre combates."),
    },
    stunThreshold: {
      kind: "defence", tier: "useful",
      name: t("+# to Stun Threshold", "+# de umbral de aturdimiento"),
      sources: [
        "+# to Stun Threshold", "#% increased Armour / +# to Stun Threshold", "#% increased Evasion Rating / +# to Stun Threshold",
        "#% increased Energy Shield / +# to Stun Threshold", "#% increased Armour and Evasion / +# to Stun Threshold",
        "#% increased Armour and Energy Shield / +# to Stun Threshold", "#% increased Evasion and Energy Shield / +# to Stun Threshold",
      ],
      appearsOn: ["belt", "boots", "chest", "shield"],
      explain: t("You get stunned less often.", "Te aturden con menos frecuencia."),
    },
    // === Defence (follows the character's preference) ========================
    armour: {
      kind: "defence", defenceType: "armour",
      name: t("Armour (+# / % increased)", "Armadura (+# / % aumentada)"),
      sources: [
        "+# to Armour", "#% increased Armour", "#% increased Armour / +# to Armour", "#% increased Armour / +# to maximum Life",
        "#% increased Armour / +# to maximum Mana", "#% increased Armour / +# to Stun Threshold",
        "#% increased Armour and Evasion", "#% increased Armour and Evasion / +# to Armour / +# to Evasion Rating",
        "#% increased Armour and Evasion / +# to maximum Life", "#% increased Armour and Evasion / +# to maximum Mana",
        "#% increased Armour and Evasion / +# to Stun Threshold",
        "#% increased Armour and Energy Shield", "#% increased Armour and Energy Shield / +# to Armour / +# to maximum Energy Shield",
        "#% increased Armour and Energy Shield / +# to maximum Life", "#% increased Armour and Energy Shield / +# to maximum Mana",
        "#% increased Armour and Energy Shield / +# to Stun Threshold",
        "#% increased Armour, Evasion and Energy Shield", "+# to Armour / +# to Evasion Rating", "+# to Armour / +# to maximum Energy Shield",
        "+#% of Armour also applies to Elemental Damage",
      ],
      appearsOn: ["amulet", "belt", "boots", "chest", "gloves", "helmet", "shield"],
      explain: t("Matches your Armour defence.", "Coincide con tu defensa de armadura."),
    },
    evasion: {
      kind: "defence", defenceType: "evasion",
      name: t("Evasion Rating (+# / % increased)", "Evasión (+# / % aumentada)"),
      sources: [
        "+# to Evasion Rating", "#% increased Evasion Rating", "#% increased Evasion Rating / +# to Evasion Rating",
        "#% increased Evasion Rating / +# to maximum Life", "#% increased Evasion Rating / +# to maximum Mana",
        "#% increased Evasion Rating / +# to Stun Threshold",
        "#% increased Armour and Evasion", "#% increased Armour and Evasion / +# to Armour / +# to Evasion Rating",
        "#% increased Armour and Evasion / +# to maximum Life", "#% increased Armour and Evasion / +# to maximum Mana",
        "#% increased Armour and Evasion / +# to Stun Threshold",
        "#% increased Evasion and Energy Shield", "#% increased Evasion and Energy Shield / +# to Evasion Rating / +# to maximum Energy Shield",
        "#% increased Evasion and Energy Shield / +# to maximum Life", "#% increased Evasion and Energy Shield / +# to maximum Mana",
        "#% increased Evasion and Energy Shield / +# to Stun Threshold",
        "#% increased Armour, Evasion and Energy Shield", "+# to Armour / +# to Evasion Rating", "+# to Evasion Rating / +# to maximum Energy Shield",
        "Gain Deflection Rating equal to #% of Evasion Rating",
      ],
      appearsOn: ["amulet", "boots", "chest", "gloves", "helmet", "ring", "shield"],
      explain: t("Matches your Evasion defence.", "Coincide con tu defensa de evasión."),
    },
    energyShield: {
      kind: "defence", defenceType: "energyShield",
      name: t("Energy Shield (+# / % increased)", "Escudo de energía (+# / % aumentado)"),
      sources: [
        "+# to maximum Energy Shield", "#% increased Energy Shield", "#% increased maximum Energy Shield",
        "#% increased Energy Shield / +# to maximum Energy Shield", "#% increased Energy Shield / +# to maximum Life",
        "#% increased Energy Shield / +# to maximum Mana", "#% increased Energy Shield / +# to Stun Threshold",
        "#% increased Armour and Energy Shield", "#% increased Armour and Energy Shield / +# to Armour / +# to maximum Energy Shield",
        "#% increased Armour and Energy Shield / +# to maximum Life", "#% increased Armour and Energy Shield / +# to maximum Mana",
        "#% increased Armour and Energy Shield / +# to Stun Threshold",
        "#% increased Evasion and Energy Shield", "#% increased Evasion and Energy Shield / +# to Evasion Rating / +# to maximum Energy Shield",
        "#% increased Evasion and Energy Shield / +# to maximum Life", "#% increased Evasion and Energy Shield / +# to maximum Mana",
        "#% increased Evasion and Energy Shield / +# to Stun Threshold",
        "#% increased Armour, Evasion and Energy Shield", "+# to Armour / +# to maximum Energy Shield", "+# to Evasion Rating / +# to maximum Energy Shield",
        "#% increased Energy Shield Recharge Rate",
      ],
      appearsOn: ["amulet", "boots", "chest", "focus", "gloves", "helmet", "shield"],
      explain: t("Matches your Energy Shield defence.", "Coincide con tu defensa de escudo de energía."),
    },

    // === Attributes =========================================================
    strength: {
      kind: "attribute", attribute: "str",
      name: t("+# to Strength", "+# de fuerza"),
      sources: ["+# to Strength"],
      appearsOn: ["amulet", "axe", "belt", "boots", "chest", "crossbow", "flail", "gloves", "helmet", "mace", "ring", "sceptre", "shield", "spear", "sword", "talisman"],
      explain: t("Helps meet gear and gem requirements.", "Ayuda a cumplir requisitos de equipo y gemas."),
    },
    dexterity: {
      kind: "attribute", attribute: "dex",
      name: t("+# to Dexterity", "+# de destreza"),
      sources: ["+# to Dexterity"],
      appearsOn: ["amulet", "boots", "bow", "chest", "claw", "crossbow", "dagger", "gloves", "helmet", "quarterstaff", "quiver", "ring", "shield", "spear", "sword"],
      explain: t("Helps meet gear and gem requirements.", "Ayuda a cumplir requisitos de equipo y gemas."),
    },
    intelligence: {
      kind: "attribute", attribute: "int",
      name: t("+# to Intelligence", "+# de inteligencia"),
      sources: ["+# to Intelligence"],
      appearsOn: ["amulet", "boots", "chest", "dagger", "flail", "focus", "gloves", "helmet", "quarterstaff", "ring", "sceptre", "shield", "staff", "talisman", "wand"],
      explain: t("Helps meet gear and gem requirements.", "Ayuda a cumplir requisitos de equipo y gemas."),
    },
    allAttributes: {
      kind: "attribute", attribute: "all",
      name: t("+# to all Attributes", "+# a todos los atributos"),
      sources: ["+# to all Attributes"],
      appearsOn: ["amulet", "ring"],
      explain: t("Helps meet gear and gem requirements.", "Ayuda a cumplir requisitos de equipo y gemas."),
    },

    // === Utility (never makes an item worth keeping on its own) ============
    flasks: {
      kind: "utility", tier: "useful",
      name: t("Flask charges / recovery", "Cargas / recuperación de frascos"),
      sources: [
        "#% increased Flask Charges gained", "#% reduced Flask Charges used", "Flasks gain # charges per Second",
        "#% increased Flask Life Recovery rate", "#% increased Flask Mana Recovery rate",
      ],
      appearsOn: ["belt"],
      explain: t("Your potions refill faster or heal more.", "Tus frascos se recargan más rápido o curan más."),
    },
    ailmentDurationOnYou: {
      kind: "utility", tier: "conditional",
      name: t("Reduced Chill / Freeze / Shock / Ignite / Bleed / Poison duration on you", "Menor duración de congelación / electrocución / ignición / sangrado / veneno en ti"),
      sources: [
        "#% reduced Chill Duration on you", "#% reduced Freeze Duration on you", "#% reduced Shock duration on you",
        "#% reduced Ignite Duration on you", "#% reduced Duration of Bleeding on You", "#% reduced Poison Duration on you",
      ],
      appearsOn: ["boots", "chest"],
      explain: t("Nice, but rarely worth keeping an item for.", "Útil, pero rara vez vale la pena guardar un objeto por esto."),
    },
    attributeRequirements: {
      kind: "utility", tier: "conditional",
      name: t("#% reduced Attribute Requirements", "#% de requisitos de atributos reducidos"),
      sources: ["#% reduced Attribute Requirements"],
      appearsOn: ["axe", "boots", "bow", "chest", "claw", "crossbow", "dagger", "flail", "focus", "gloves", "helmet", "mace", "quarterstaff", "sceptre", "shield", "spear", "staff", "sword", "talisman", "wand"],
      explain: t("Only matters if you can't equip something yet.", "Solo importa si aún no puedes equipar algo."),
    },
    itemRarity: {
      kind: "utility", tier: "irrelevant",
      name: t("#% increased Rarity of Items found", "#% de rareza de objetos encontrados"),
      sources: ["#% increased Rarity of Items found"],
      appearsOn: ["amulet", "boots", "gloves", "helmet", "ring"],
      explain: t("Not worth giving up life or damage for in the campaign.", "En la campaña no vale la pena cambiar vida o daño por esto."),
    },
  };
  for (const id of Object.keys(modifierData)) {
    modifierData[id].id = id;
    modifierData[id].verified = false;
  }

  // ---------------------------------------------------------------------------
  // 3. equipmentRules
  // ---------------------------------------------------------------------------
  // counts        : which modifier kinds count toward the rarity threshold
  // baseDefence   : the item's base type (AR/EV/ES) is part of the evaluation
  // slotExceptions: modifiers that make the item worth comparing on their own
  // stricterLate  : from act `lateFromAct` on, magic/rare need `lateMinimum`
  //                 good stats instead of `minimum`. Weapons stay at
  //                 `minimum`: few damage stats count on them (a mace or
  //                 crossbow has ~3), so a higher bar would fail nearly all.
  //                 Quivers are damage items too and get the same exemption.
  const equipmentRules = {
    lateFromAct: 3,
    lateExempt: ["quiver"],
    rarity: {
      normal: { action: "skip" },
      magic: { action: "threshold", minimum: 1, lateMinimum: 2 },
      rare: { action: "threshold", minimum: 2, lateMinimum: 3 },
      unique: { action: "lookup" },
    },
    slots: {
      weapon: { counts: ["offence"], baseDefence: false, slotExceptions: [], stricterLate: false },
      offhand: { counts: ["offence", "defence"], baseDefence: true, slotExceptions: [], stricterLate: true },
      helmet: { counts: ["defence", "offence"], baseDefence: true, slotExceptions: [], stricterLate: true },
      chest: { counts: ["defence", "offence"], baseDefence: true, slotExceptions: [], stricterLate: true },
      gloves: { counts: ["defence", "offence"], baseDefence: true, slotExceptions: [], stricterLate: true },
      boots: { counts: ["defence", "offence"], baseDefence: true, slotExceptions: ["movementSpeed"], stricterLate: true },
      belt: { counts: ["defence", "offence"], baseDefence: false, slotExceptions: [], stricterLate: true },
      ring: { counts: ["defence", "offence"], baseDefence: false, slotExceptions: [], stricterLate: true },
      amulet: { counts: ["defence", "offence"], baseDefence: false, slotExceptions: [], stricterLate: true },
    },
    // Weapon/off-hand types the player taps (icons) and which slot they use.
    weaponTypes: {
      wand: "weapon", staff: "weapon", sceptre: "weapon",
      bow: "weapon", crossbow: "weapon", spear: "weapon", mace: "weapon",
      quarterstaff: "weapon", sword: "weapon", axe: "weapon",
      dagger: "weapon", claw: "weapon", flail: "weapon", talisman: "weapon",
      focus: "offhand", quiver: "offhand", shield: "offhand",
    },
  };

  // ---------------------------------------------------------------------------
  // 4. classDefaults
  // ---------------------------------------------------------------------------
  // defences        : suggested preference (player can override any time)
  // attributes      : the class's main starting attributes (game data,
  //                   characters.min.json: the highest base stats)
  // recommendedSkills: hand-picked skills shown first; getSuggestedSkills()
  //                   adds every main skill whose attributes fit the class
  // signatureTags   : the class's signature weapon, so classes with the same
  //                   attributes get different suggestions (Duelist swords,
  //                   Mercenary crossbows)
  // The 10 released classes. The game data also has Marauder and Templar, but
  // only with unused placeholder ascendancies, so they're not playable yet.
  const classDefaults = {
    warrior: { name: { en: "Warrior", es: "Guerrero" }, defences: ["armour"], attributes: ["str"], recommendedSkills: ["rollingSlam"], signatureTags: [] },
    sorceress: { name: { en: "Sorceress", es: "Hechicera" }, defences: ["energyShield"], attributes: ["int"], recommendedSkills: ["spark", "frostbolt"], signatureTags: [] },
    ranger: { name: { en: "Ranger", es: "Cazadora" }, defences: ["evasion"], attributes: ["dex"], recommendedSkills: ["lightningArrow"], signatureTags: ["bow"] },
    huntress: { name: { en: "Huntress", es: "Cazadora" }, defences: ["evasion"], attributes: ["dex"], recommendedSkills: ["explosiveSpear", "fangsOfFrost"], signatureTags: ["spear"] },
    monk: { name: { en: "Monk", es: "Monje" }, defences: ["evasion", "energyShield"], attributes: ["dex", "int"], recommendedSkills: ["tempestFlurry", "iceStrike"], signatureTags: [] },
    mercenary: { name: { en: "Mercenary", es: "Mercenario" }, defences: ["armour", "evasion"], attributes: ["str", "dex"], recommendedSkills: [], signatureTags: ["crossbow"] },
    duelist: { name: { en: "Duelist", es: "Duelista" }, defences: ["armour", "evasion"], attributes: ["str", "dex"], recommendedSkills: [], signatureTags: ["sword"] },
    shadow: { name: { en: "Shadow", es: "Sombra" }, defences: ["evasion", "energyShield"], attributes: ["dex", "int"], recommendedSkills: [], signatureTags: [] },
    witch: { name: { en: "Witch", es: "Bruja" }, defences: ["energyShield"], attributes: ["int"], recommendedSkills: ["raiseZombie"], signatureTags: [] },
    druid: { name: { en: "Druid", es: "Druida" }, defences: ["armour", "energyShield"], attributes: ["str", "int"], recommendedSkills: [], signatureTags: [] },
  };

  // Skill picker list for a class: hand-picked first, then every main skill
  // whose attribute needs fit the class, easiest-to-get (lowest gem tier) first.
  // Players can still search all skills; this only orders the suggestions.
  function getSuggestedSkills(classId) {
    const cls = classDefaults[classId];
    if (!cls) return [];
    const fits = (s) => s.attributes.length > 0 && s.attributes.every((a) => cls.attributes.includes(a));
    // Signature-weapon skills first, then exact attribute matches: a Dex/Int
    // Monk sees Dex/Int skills before Dex-only ones.
    const signature = (s) => (s.tags.some((t) => cls.signatureTags.includes(t)) ? 0 : 1);
    const exact = (s) => (s.attributes.length === cls.attributes.length ? 0 : 1);
    const rest = Object.values(skillData)
      .filter((s) => s.canBePrimary && fits(s) && !cls.recommendedSkills.includes(s.id))
      .sort((a, b) => signature(a) - signature(b) || exact(a) - exact(b) || a.gemTier - b.gemTier || a.name.en.localeCompare(b.name.en))
      .map((s) => s.id);
    return [...cls.recommendedSkills.filter((id) => skillData[id]), ...rest];
  }

  // Search all skills by name (case-insensitive), main skills first.
  function searchSkills(query, { primaryOnly = false } = {}) {
    const q = query.trim().toLowerCase();
    return Object.values(skillData)
      .filter((s) => (!primaryOnly || s.canBePrimary) && s.name.en.toLowerCase().includes(q))
      .sort((a, b) => Number(b.canBePrimary) - Number(a.canBePrimary) || a.name.en.localeCompare(b.name.en))
      .map((s) => s.id);
  }

  // ---------------------------------------------------------------------------
  // Runtime: character profile (one per saved character)
  // ---------------------------------------------------------------------------
  // { id, name, classId, skills: [{ id, role }], weapon, defences: [], act, level }
  function createProfile({ name, classId, primarySkill, weapon, act = 1, level = null }) {
    const cls = classDefaults[classId];
    return {
      id: `${classId}-${Date.now().toString(36)}`,
      name: name || "",
      classId,
      skills: [{ id: primarySkill, role: "primary" }],
      weapon,
      defences: cls ? [...cls.defences] : [],
      act,
      level,
    };
  }

  // ---------------------------------------------------------------------------
  // Display data for the setup screens
  // ---------------------------------------------------------------------------
  const defenceNames = {
    armour: { en: "Armour", es: "Armadura" },
    evasion: { en: "Evasion", es: "Evasión" },
    energyShield: { en: "Energy Shield", es: "Escudo de energía" },
  };
  // The six choices the player can switch between at any time.
  const defenceOptions = [
    ["armour"], ["evasion"], ["energyShield"],
    ["armour", "evasion"], ["armour", "energyShield"], ["evasion", "energyShield"],
  ];
  const weaponNames = {
    wand: { en: "Wand", es: "Varita" }, staff: { en: "Staff", es: "Bastón" }, sceptre: { en: "Sceptre", es: "Cetro" },
    bow: { en: "Bow", es: "Arco" }, crossbow: { en: "Crossbow", es: "Ballesta" }, spear: { en: "Spear", es: "Lanza" },
    mace: { en: "Mace", es: "Maza" }, quarterstaff: { en: "Quarterstaff", es: "Bastón de combate" },
    sword: { en: "Sword", es: "Espada" }, axe: { en: "Axe", es: "Hacha" }, dagger: { en: "Dagger", es: "Daga" },
    claw: { en: "Claw", es: "Garra" }, flail: { en: "Flail", es: "Mangual" }, talisman: { en: "Talisman", es: "Talismán" },
    focus: { en: "Focus", es: "Foco" }, quiver: { en: "Quiver", es: "Carcaj" }, shield: { en: "Shield", es: "Escudo" },
  };
  const attributeNames = {
    str: { en: "Str", es: "Fue" }, dex: { en: "Dex", es: "Des" }, int: { en: "Int", es: "Int" },
  };
  // Campaign acts by town, from the game data.
  const acts = generatedSkills?.acts || [];
  const weaponIcons = generatedSkills?.weaponIcons || {};
  // One picture per armour / jewellery slot (helmet, ring…), from the game data.
  const slotIcons = generatedSkills?.slotIcons || {};
  // "one" | "two" | "either" per main-hand weapon type, from the game data.
  const weaponHands = generatedSkills?.weaponHands || {};
  // Game art copied into the repo by tools/fetch-icons.js (paths relative to
  // index.html); null when the game has no picture for it.
  const skillIconUrl = (skillId) => (skillData[skillId]?.icon ? `img/skills/${skillId}.webp` : null);
  const weaponIconUrl = (type) => (weaponIcons[type] ? `img/weapons/${type}.webp` : null);
  const slotIconUrl = (slot) => (slotIcons[slot] ? `img/slots/${slot}.webp` : null);

  // ---------------------------------------------------------------------------
  // Engine
  // ---------------------------------------------------------------------------
  const pick = (text, lang) => (text ? text[lang] || text.en : "");
  const hasAll = (tags, list) => list.every((t) => tags.includes(t));
  const hasAny = (tags, list) => list.length === 0 || list.some((t) => tags.includes(t));
  const matches = (tags, match) =>
    (match.all.length > 0 || match.any.length > 0) && hasAll(tags, match.all) && hasAny(tags, match.any);

  function profileAttributes(profile) {
    const set = new Set((classDefaults[profile.classId] || {}).attributes || []);
    for (const { id } of profile.skills) (skillData[id]?.attributes || []).forEach((a) => set.add(a));
    return [...set];
  }

  // How relevant is one modifier to this character? → { tier, reason, skillId }
  function getModifierRelevance(profile, modifierId, lang = "en") {
    const mod = modifierData[modifierId];
    if (!mod) return { tier: "irrelevant", reason: "", skillId: null };
    const say = (text, skillId) =>
      pick(text, lang).replace("{skill}", skillId ? pick(skillData[skillId].name, lang) : "");

    if (mod.kind === "defence" && mod.defenceType) {
      const preferred = profile.defences.includes(mod.defenceType);
      return preferred
        ? { tier: "high", reason: say(mod.explain), skillId: null }
        : {
            tier: "conditional",
            reason: lang === "es" ? "No coincide con tu defensa preferida." : "Doesn't match your preferred defence.",
            skillId: null,
          };
    }
    if (mod.kind === "defence" || mod.kind === "utility") return { tier: mod.tier, reason: say(mod.explain), skillId: null };
    if (mod.needsFreeHand) {
      if (sceptreUse(profile)) return { tier: mod.tier, reason: say(mod.explain), skillId: null };
      const weapon = pick(weaponNames[profile.weapon], lang);
      return {
        tier: "irrelevant",
        reason: lang === "es" ? `Tu ${weapon} usa las dos manos: no puedes llevar un cetro.` : `Your ${weapon} needs both hands, so you can't hold a sceptre.`,
        skillId: null,
      };
    }
    if (mod.kind === "attribute") {
      const tier = mod.attribute === "all" || profileAttributes(profile).includes(mod.attribute) ? "useful" : "conditional";
      return { tier, reason: say(mod.explain), skillId: null };
    }

    // offence: best result across the character's skills, capped by role
    let result = { tier: mod.tier === "conditional" ? "conditional" : "irrelevant", reason: say(mod.explain), skillId: null };
    for (const { id, role } of profile.skills) {
      const skill = skillData[id];
      if (!skill) continue;
      const rules = roleRules[role] || roleRules.secondary;
      let tier = null;
      let reason = say(mod.explain, id);
      if (matches(skill.tags, mod.match)) {
        tier = mod.tier;
        if (tier === "exceptional" && !rules.allowExceptional) tier = "useful";
        if (tier !== "exceptional") tier = cap(tier, rules.maxTier);
      } else if (matches([...skill.tags, ...skill.conditionalTags], mod.match)) {
        tier = "conditional";
        reason = pick(skill.conditionalNote, lang) || reason;
      }
      if (tier && rank(tier) > rank(result.tier)) result = { tier, reason, skillId: id };
    }
    return result;
  }

  // Which weapon types suit the primary skill? → [{ type, fit: best|viable|other, required }]
  function getWeaponOptions(skillId) {
    const skill = skillData[skillId];
    if (!skill) return [];
    const { required, best: bestList, viable } = skill.weapons;
    return Object.keys(equipmentRules.weaponTypes).map((type) => ({
      type,
      fit: bestList.includes(type) ? "best" : viable.includes(type) ? "viable" : "other",
      allowed: required.length === 0 || required.includes(type),
    }));
  }

  // "What to look for" screen: mods that can roll on this slot, grouped by tier.
  // `key` is a slot id (gloves, ring…) or a weapon type (wand, bow…).
  function getChecklist(profile, key, lang = "en") {
    const groups = { exceptional: [], high: [], useful: [], conditional: [], irrelevant: [] };
    for (const id of Object.keys(modifierData)) {
      const mod = modifierData[id];
      if (!mod.appearsOn.includes(key)) continue;
      const rel = getModifierRelevance(profile, id, lang);
      groups[rel.tier].push({ id, name: pick(mod.name, lang), ...rel });
    }
    return groups;
  }

  // Build summary for the setup screen: the important mods and why they matter
  // (decision: always explain why), plus what to ignore.
  // → { exceptional, offence, defence, ignore }: arrays of { id, name, reason }
  function getBuildSummary(profile, lang = "en") {
    const out = { exceptional: [], offence: [], defence: [], ignore: [] };
    const primary = skillData[profile.skills.find((s) => s.role === "primary")?.id];
    const skillName = primary ? pick(primary.name, lang) : "";
    for (const [id, mod] of Object.entries(modifierData)) {
      const rel = getModifierRelevance(profile, id, lang);
      const row = { id, name: pick(mod.name, lang), reason: rel.reason };
      if (rel.tier === "exceptional") out.exceptional.push(row);
      else if (rel.tier === "high") (mod.kind === "offence" ? out.offence : out.defence).push(row);
      // "Usually ignore": stats that are important for OTHER builds only.
      else if (rel.tier === "irrelevant" && mod.kind === "offence" && rank(mod.tier) >= rank("high")) {
        row.reason = lang === "es" ? `No ayuda a ${skillName}.` : `Doesn't help ${skillName}.`;
        out.ignore.push(row);
      }
    }
    return out;
  }

  // How would this character hold a sceptre?
  //   "main"  : as its weapon (it uses one, or it's the best weapon: minions)
  //   "spirit": in the free hand next to a one-handed weapon, for its Spirit
  //   null    : not at all: the main weapon needs both hands, or the player
  //             picked another off-hand (shield, focus, two-handed grip)
  // With no off-hand picked, a free hand gets the benefit of the doubt.
  function sceptreUse(profile) {
    const primary = profile.skills.find((s) => s.role === "primary")?.id;
    const fit = getWeaponOptions(primary).find((o) => o.type === "sceptre")?.fit;
    if (profile.weapon === "sceptre" || fit === "best") return "main";
    const l = recommendedLoadout(profile);
    if (!l || l.twoHandedGrip || weaponHands[profile.weapon] === "two") return null;
    return l.chosen && l.choice !== "sceptre" ? null : "spirit";
  }

  // One search for both town vendors: highlights items with the stats this
  // character wants, most important first, cut to fit the search box.
  // → { regex, limit, included: [{ id, name }], left: [{ id, name }] }
  function vendorRegex(profile, lang = "en") {
    const fragments = generatedSearch?.fragments || {};
    const limit = generatedSearch?.meta?.limit || 250;
    const keys = ["helmet", "chest", "gloves", "boots", "belt", "ring", "amulet"];
    if (profile.weapon) keys.push(profile.weapon);
    if (profile.weapon === "bow") keys.push("quiver");
    if (sceptreUse(profile) === "spirit") keys.push("sceptre");
    if (weaponHands[profile.weapon] !== "two" && profile.defences.includes("energyShield")) keys.push("focus");

    const stats = new Map(); // id → { tier, exceptional }
    for (const key of keys)
      for (const s of getItemStats(profile, key, lang)) {
        const prev = stats.get(s.id);
        if (!prev || (s.exceptional && !prev.exceptional)) stats.set(s.id, s);
      }
    // ⭐ first, then movement speed and life (every build), then damage,
    // then resistances and the rest; ties keep modifierData order.
    const order = Object.keys(modifierData);
    const group = (s) =>
      s.exceptional ? 0 : s.id === "movementSpeed" ? 1 : s.id === "maximumLife" ? 2 : modifierData[s.id].kind === "offence" ? 3 : /Resistance/.test(s.id) || s.id === "allResistances" ? 4 : 5;
    const ranked = [...stats.values()]
      .filter((s) => (fragments[s.id] || []).length)
      .sort((a, b) => group(a) - group(b) || order.indexOf(a.id) - order.indexOf(b.id));

    const parts = [];
    const included = [];
    const left = [];
    for (const s of ranked) {
      const add = fragments[s.id].filter((f) => !parts.includes(f));
      const next = [...parts, ...add].join("|");
      if (next.length <= limit) {
        parts.push(...add);
        included.push({ id: s.id, name: s.name });
      } else left.push({ id: s.id, name: s.name });
    }
    return { regex: parts.join("|"), limit, included, left };
  }

  // How many good stats a magic/rare item needs for this character, slot
  // (slot id or weapon type) and rarity. null when rarity has no threshold.
  function requiredStats(profile, key, rarity) {
    const rarityRule = equipmentRules.rarity[rarity];
    const slotRule = equipmentRules.slots[equipmentRules.weaponTypes[key] || key];
    if (!rarityRule || rarityRule.action !== "threshold" || !slotRule) return null;
    // A sceptre held only for Spirit has one stat that matters.
    if (key === "sceptre" && sceptreUse(profile) === "spirit") return 1;
    const late = slotRule.stricterLate && !equipmentRules.lateExempt.includes(key) && (profile.act || 1) >= equipmentRules.lateFromAct;
    return late ? rarityRule.lateMinimum : rarityRule.minimum;
  }

  // Checks that sell an item whatever its stats: a weapon type the main skill
  // can't use, a sceptre with no free hand, an off-hand the weapon leaves no
  // room for, or a base whose defence doesn't match the character's.
  // → { ok, fit: preferred|offPreference|neutral, reasons }
  function itemGates(profile, item, slot, lang = "en") {
    const es = lang === "es";
    const slotRule = equipmentRules.slots[slot];
    const reasons = [];
    let fit = "neutral";
    // Quivers hold arrows; other off-hands need a free hand.
    if (item.weaponType === "quiver" && profile.weapon !== "bow") {
      reasons.push(es ? "Los carcajes solo sirven con arco." : "Quivers are only for bows.");
      return { ok: false, fit, reasons };
    }
    if (slot === "offhand" && item.weaponType !== "quiver" && weaponHands[profile.weapon] === "two") {
      const weapon = pick(weaponNames[profile.weapon], lang);
      reasons.push(es ? `Tu ${weapon} usa las dos manos.` : `Your ${weapon} needs both hands.`);
      return { ok: false, fit, reasons };
    }
    // A sceptre for a non-minion build goes in the free hand for its Spirit;
    // a two-handed main weapon leaves no hand free.
    const sceptre = item.weaponType === "sceptre" ? sceptreUse(profile) : null;
    if (item.weaponType === "sceptre" && sceptre !== "main") {
      if (!sceptre) {
        const weapon = pick(weaponNames[profile.weapon], lang);
        reasons.push(
          es ? `Tu ${weapon} usa las dos manos: no puedes llevar un cetro.` : `Your ${weapon} needs both hands, so you can't hold a sceptre.`,
        );
        return { ok: false, fit, reasons };
      }
      reasons.push(
        es ? "Llévalo en la otra mano por su espíritu (más bonificaciones activas)." : "Hold it in your other hand for its Spirit (more buffs active).",
      );
    }
    // A weapon the primary skill can't (or shouldn't) use is never an upgrade.
    else if (item.weaponType && slot === "weapon") {
      const primary = profile.skills.find((s) => s.role === "primary");
      const option = getWeaponOptions(primary?.id).find((o) => o.type === item.weaponType);
      if (option && (!option.allowed || option.fit === "other")) {
        reasons.push(
          es ? "Este tipo de arma no sirve para tu habilidad principal." : "This weapon type doesn't suit your main skill.",
        );
        return { ok: false, fit, reasons };
      }
    }

    // The base must match: every defence on it has to be one the character
    // uses. ES-only → ES bases only; Armour/Evasion → Armour, Evasion or both.
    if (slotRule.baseDefence && item.baseDefences?.length) {
      if (!item.baseDefences.every((d) => profile.defences.includes(d))) {
        const names = (list) => list.map((d) => pick(defenceNames[d], lang)).join(" / ");
        fit = "offPreference";
        reasons.push(
          es
            ? `Base equivocada: tiene ${names(item.baseDefences)} y tú usas ${names(profile.defences)}.`
            : `Wrong base: it has ${names(item.baseDefences)}, you use ${names(profile.defences)}.`,
        );
        return { ok: false, fit, reasons };
      }
      fit = "preferred";
    }
    return { ok: true, fit, reasons };
  }

  // Quick evaluation of one item. The player only taps: slot / weapon type,
  // rarity, base defence type (armour pieces) and which modifiers are present.
  // A base whose defence doesn't match the character's is always sold; a
  // matching base doesn't count as a stat (it's required, not a bonus).
  //
  // item = { slot, weaponType?, rarity, baseDefences?: [], modifiers: [ids] }
  // → { verdict: compare|sell|skip|lookup, fit: preferred|offPreference|neutral,
  //     importantCount, reasons: [], modifiers: [{ id, tier, counted }] }
  function evaluateItem(profile, item, lang = "en") {
    const es = lang === "es";
    const slot = item.weaponType ? equipmentRules.weaponTypes[item.weaponType] : item.slot;
    const slotRule = equipmentRules.slots[slot];
    const rarityRule = equipmentRules.rarity[item.rarity];
    const out = { verdict: "sell", fit: "neutral", importantCount: 0, needed: null, reasons: [], modifiers: [] };
    if (!slotRule || !rarityRule) return { ...out, verdict: "skip", reasons: ["Unknown slot or rarity."] };

    if (rarityRule.action === "lookup") {
      out.verdict = "lookup";
      out.reasons.push(es ? "Único: búscalo en la lista de únicos." : "Unique: look it up in the unique list.");
      return out;
    }
    if (rarityRule.action === "skip") {
      out.verdict = "skip";
      out.reasons.push(es ? "Objeto normal: no vale la pena recogerlo." : "Normal item: not worth picking up.");
      return out;
    }

    const gate = itemGates(profile, item, slot, lang);
    out.fit = gate.fit;
    out.reasons.push(...gate.reasons);
    if (!gate.ok) return out;

    let exceptional = false;
    for (const id of item.modifiers) {
      const mod = modifierData[id];
      if (!mod) continue;
      const rel = getModifierRelevance(profile, id, lang);
      const counted = slotRule.counts.includes(mod.kind) && rank(rel.tier) >= rank("high");
      if (counted) out.importantCount += 1;
      if (rel.tier === "exceptional" || slotRule.slotExceptions.includes(id)) {
        exceptional = true;
        out.reasons.push(`⭐ ${pick(mod.name, lang)}: ${rel.reason}`);
      }
      out.modifiers.push({ id, tier: rel.tier, counted, reason: rel.reason });
    }

    out.needed = requiredStats(profile, item.weaponType || slot, item.rarity);
    if (exceptional || out.importantCount >= out.needed) {
      out.verdict = "compare";
    } else {
      out.reasons.push(
        es
          ? `Necesita ${out.needed} estadística(s) importante(s); tiene ${out.importantCount}.`
          : `Needs ${out.needed} important stat(s); has ${out.importantCount}.`,
      );
    }
    return out;
  }

  // Stats the item-check screen offers as checkboxes: only the ones that can
  // change the verdict on this slot (exceptional, slot exceptions such as boots
  // movement speed, and high stats of a kind the slot counts). Ticking anything
  // else could never turn "sell" into "compare", so it isn't shown.
  // `key` is a slot id (gloves, ring…) or a weapon type (wand, focus…).
  // → [{ id, name, tier, reason, exceptional }], exceptional first.
  function getItemStats(profile, key, lang = "en") {
    const slotRule = equipmentRules.slots[equipmentRules.weaponTypes[key] || key];
    if (!slotRule) return [];
    const out = [];
    for (const [id, mod] of Object.entries(modifierData)) {
      if (!mod.appearsOn.includes(key)) continue;
      const rel = getModifierRelevance(profile, id, lang);
      const exceptional = rel.tier === "exceptional" || slotRule.slotExceptions.includes(id);
      const counted = slotRule.counts.includes(mod.kind) && rank(rel.tier) >= rank("high");
      if (exceptional || counted) out.push({ id, name: pick(mod.name, lang), tier: rel.tier, reason: rel.reason, exceptional });
    }
    return out.sort((a, b) => Number(b.exceptional) - Number(a.exceptional));
  }

  // ---------------------------------------------------------------------------
  // Uniques, runes and other items
  // ---------------------------------------------------------------------------
  const uniqueList = generatedUniques?.uniques || {};
  const uniqueMeta = generatedUniques?.meta || {};
  const itemData = generatedItems || { icons: {}, runes: [] };
  const guide = itemGuide || { verdicts: {}, categories: [] };
  const uniqueIconUrl = (id) => (uniqueList[id]?.icon ? `img/uniques/${id}.webp` : null);
  const itemIconUrl = (id) => (itemData.icons[id] || itemData.runes.some((r) => r.id === id) ? `img/items/${id}.webp` : null);

  // A stat line as text → the template our modifier sources use:
  // "+(30-50) to Evasion Rating" → "+# to evasion rating".
  const statTemplate = (line) =>
    line
      .replace(/\(-?[\d.]+-(-?[\d.]+)\)/g, "#")
      .replace(/\(-?[\d.]+\)/g, "#")
      .replace(/\d+(\.\d+)?/g, "#")
      .trim()
      .toLowerCase();
  let templateIndex = null;
  function modifierForTemplate(template) {
    if (!templateIndex) {
      templateIndex = new Map();
      for (const [id, mod] of Object.entries(modifierData))
        for (const src of mod.sources) if (!templateIndex.has(src.toLowerCase())) templateIndex.set(src.toLowerCase(), id);
    }
    return templateIndex.get(template) || null;
  }
  // Lines that are neither good nor bad for anyone.
  const NEUTRAL_LINES = [/^has # charm slots?$/, /^has # augment sockets?/, /light radius$/];

  // One stat line, judged for this character on this slot.
  // → { text, id, tier, mark: good|ok|bad|special|plain, reason }
  //   good: counts as an important stat · ok: mapped, helps a little
  //   bad: a drawback on a stat you want · special: a unique effect to read
  function judgeLine(profile, slot, text, lang = "en") {
    const template = statTemplate(text);
    const slotRule = equipmentRules.slots[slot];
    const line = { text, id: null, tier: null, mark: "plain", reason: "" };
    if (NEUTRAL_LINES.some((re) => re.test(template))) return line;

    // "-#% to fire resistance" / "#% reduced maximum life": the same stat, but bad.
    const flipped = template.startsWith("-#")
      ? `+${template.slice(1)}`
      : template.includes(" reduced ")
        ? template.replace(" reduced ", " increased ")
        : null;
    const id = modifierForTemplate(template) || (flipped && modifierForTemplate(flipped));
    if (!id) {
      // Pure numbers ("+50 to Accuracy Rating" on a weapon) we don't track are plain.
      if (!/[a-z]{4,}/.test(template.replace(/#/g, ""))) return line;
      return { ...line, mark: "special" };
    }
    const rel = getModifierRelevance(profile, id, lang);
    const counts = Boolean(slotRule?.counts.includes(modifierData[id].kind)) && rank(rel.tier) >= rank("high");
    const exceptional = rel.tier === "exceptional" || Boolean(slotRule?.slotExceptions.includes(id));
    const isBad = !modifierForTemplate(template);
    const mark = isBad
      ? rank(rel.tier) >= rank("useful") ? "bad" : "plain"
      : exceptional || counts ? "good" : rank(rel.tier) >= rank("useful") ? "ok" : "plain";
    return { ...line, id, tier: rel.tier, mark, reason: rel.reason, counts: counts && !isBad, exceptional: exceptional && !isBad };
  }

  // Uniques that drop on one slot or weapon type, by name. → [{ id, name, level }]
  function uniquesFor(key) {
    return Object.values(uniqueList)
      .filter((u) => u.key === key)
      .map(({ id, name, level }) => ({ id, name, level }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // The highest monster level of the character's act: anything up to it can be
  // worn during the act; above it, the item waits in the stash.
  const actLevel = (act) => acts.find((a) => a.act === act)?.areaLevel || acts[acts.length - 1]?.areaLevel || 65;

  // Is this unique worth wearing? Judged like a rare of the same slot (same
  // base and weapon rules, same act-scaled number of important stats), with
  // drawbacks on wanted stats counting against it, then a level check.
  // → { verdict: use|later|sell, reasons, lines, importantCount, needed, level }
  function evaluateUnique(profile, uniqueId, lang = "en") {
    const es = lang === "es";
    const unique = uniqueList[uniqueId];
    if (!unique) return null;
    const weaponType = equipmentRules.weaponTypes[unique.key] ? unique.key : undefined;
    const slot = weaponType ? equipmentRules.weaponTypes[weaponType] : unique.key;
    const lines = [...unique.implicits, ...unique.explicits].map((text) => judgeLine(profile, slot, text, lang));
    const out = { verdict: "sell", reasons: [], lines, importantCount: 0, needed: null, level: unique.level };

    const gate = itemGates(profile, { weaponType, baseDefences: unique.defences }, slot, lang);
    out.reasons.push(...gate.reasons);
    if (!gate.ok) return out;

    const good = new Set(lines.filter((l) => l.counts).map((l) => l.id));
    const bad = lines.filter((l) => l.mark === "bad").length;
    const exceptional = lines.some((l) => l.exceptional);
    out.importantCount = Math.max(0, good.size - bad);
    out.needed = requiredStats(profile, weaponType || slot, "rare");
    if (!exceptional && out.importantCount < out.needed) {
      out.reasons.push(
        es
          ? `Necesita ${out.needed} estadística(s) importante(s); tiene ${out.importantCount}.`
          : `Needs ${out.needed} important stat(s); has ${out.importantCount}.`,
      );
      if (lines.some((l) => l.mark === "special"))
        out.reasons.push(
          es
            ? "Lee sus efectos especiales (✦): si uno ayuda claramente a tu habilidad, pruébalo igualmente."
            : "Read its special effects (✦): if one clearly helps your skill, try it anyway.",
        );
      return out;
    }

    const now = profile.level || actLevel(profile.act || 1);
    if (unique.level > now) {
      const act = acts.find((a) => a.areaLevel >= unique.level)?.act;
      out.verdict = "later";
      out.reasons.push(
        es
          ? `Necesita nivel ${unique.level}: guárdalo en el alijo${act ? ` hasta el acto ${act}` : ""}.`
          : `Needs level ${unique.level}: keep it in your stash${act ? ` until act ${act}` : ""}.`,
      );
    } else {
      out.verdict = "use";
      out.reasons.push(
        es ? `Pruébatelo (nivel ${unique.level}) y compáralo con lo que llevas.` : `Try it on (level ${unique.level}) and compare it with what you wear.`,
      );
    }
    return out;
  }

  // Runes: where can this character socket one, and what does it give there?
  // Armour always; weapons by kind (martial or wand/staff). Sceptres, foci
  // and the rest have no rune effects for the campaign.
  const CASTER_WEAPONS = ["wand", "staff"];
  const isCaster = (profile) => ["wand", "staff", "sceptre"].includes(profile.weapon);
  function runeSockets(profile) {
    const sockets = ["all", "armour"];
    if (CASTER_WEAPONS.includes(profile.weapon)) sockets.push("caster");
    else if (profile.weapon && profile.weapon !== "sceptre") sockets.push("martial");
    return sockets;
  }

  // ---------------------------------------------------------------------------
  // Recommended equipment: what goes in each hand
  // ---------------------------------------------------------------------------
  // Game rules used (skill-data.js weaponHands and the item classes): a
  // two-handed weapon leaves no off-hand, except a bow, which takes a quiver;
  // a one-handed weapon leaves the other hand free for a shield, focus or a
  // Spirit sceptre. Maces, swords and axes come both ways.
  // The shield type that carries a set of defences (bases in the game data:
  // Tower Shield = Armour, Buckler = Evasion, Targe = Armour/Evasion,
  // Crest Shield = Armour/Energy Shield).
  function shieldKind(defences) {
    const has = (d) => defences.includes(d);
    if (has("armour") && has("evasion")) return "targe";
    if (has("armour") && has("energyShield")) return "crestShield";
    if (has("armour")) return "towerShield";
    if (has("evasion")) return "buckler";
    return "crestShield"; // Energy Shield only: the shield with the most of it
  }
  const shieldNames = {
    towerShield: { en: "Tower Shield", es: "Escudo torre" },
    buckler: { en: "Buckler", es: "Rodela" },
    targe: { en: "Targe", es: "Tarja" },
    crestShield: { en: "Crest Shield", es: "Escudo de blasón" },
  };

  // Off-hand choices (profile.offhand): a shield kind, "focus", "sceptre", or
  // "twoHanded" (a mace, sword or axe held in both hands). A bow always takes
  // a quiver and a two-handed weapon nothing, so they have no choices; a skill
  // that needs a shield only offers shields. Old profiles have no offhand:
  // they get the suggestion, as before.
  const SHIELD_KINDS = ["towerShield", "buckler", "targe", "crestShield"];
  const needsShieldSkill = (profile) => {
    const primary = profile.skills?.find((s) => s.role === "primary")?.id;
    return (skillData[primary]?.weapons?.required || []).includes("shield");
  };
  function offhandChoices(profile) {
    const main = profile.weapon;
    if (!main || equipmentRules.weaponTypes[main] !== "weapon") return [];
    const hands = weaponHands[main];
    if (main === "bow" || hands === "two") return [];
    if (needsShieldSkill(profile)) return [...SHIELD_KINDS];
    const list = [...SHIELD_KINDS, "focus"];
    if (main !== "sceptre") list.push("sceptre");
    if (hands === "either") list.push("twoHanded");
    return list;
  }
  // The choice id a suggestion stands for ("buckler", "focus"…).
  const choiceOf = (l) => (l.offhand === "shield" ? l.shield : l.offhand);

  // The loadout the character uses: their own off-hand pick if they made one,
  // otherwise the suggestion.
  // → { main, offhand: "quiver"|"sceptre"|"focus"|"shield"|null, shield,
  //     alternative, twoHandedToo, twoHandedGrip, chosen, choice, suggested,
  //     reason: "bow"|"twoHanded"|"wand"|"sceptre"|"shieldSkill"|"martial"|
  //             "chosenShield"|"chosenFocus"|"chosenSceptre"|"chosenTwoHanded" }
  // or null before a weapon is picked. `suggested` is the suggestion's choice
  // id (it gets the gold star), `chosen` says the player picked something else.
  function recommendedLoadout(profile) {
    const rec = suggestedLoadout(profile);
    if (!rec) return null;
    const suggested = choiceOf(rec);
    const pick = profile.offhand;
    if (!pick || pick === suggested || !offhandChoices(profile).includes(pick)) {
      return { ...rec, chosen: false, choice: suggested, suggested, twoHandedGrip: false };
    }
    const base = { main: rec.main, offhand: null, shield: null, alternative: null, twoHandedToo: false, twoHandedGrip: false, chosen: true, choice: pick, suggested };
    if (pick === "twoHanded") return { ...base, twoHandedGrip: true, reason: "chosenTwoHanded" };
    if (pick === "focus") return { ...base, offhand: "focus", reason: "chosenFocus" };
    if (pick === "sceptre") return { ...base, offhand: "sceptre", reason: "chosenSceptre" };
    return { ...base, offhand: "shield", shield: pick, reason: "chosenShield" };
  }

  // What the app suggests for the weapon, skill and defences.
  function suggestedLoadout(profile) {
    const main = profile.weapon;
    if (!main || equipmentRules.weaponTypes[main] !== "weapon") return null;
    const hands = weaponHands[main];
    const defences = profile.defences?.length ? profile.defences : ["armour"];
    const base = { main, offhand: null, shield: null, alternative: null, twoHandedToo: false };
    if (main === "bow") return { ...base, offhand: "quiver", reason: "bow" };
    if (hands === "two") return { ...base, reason: "twoHanded" };
    if (needsShieldSkill(profile)) return { ...base, offhand: "shield", shield: shieldKind(defences), reason: "shieldSkill" };
    if (main === "wand") return { ...base, offhand: "sceptre", alternative: "focus", reason: "wand" };
    if (main === "sceptre") {
      const focus = defences.length === 1 && defences[0] === "energyShield";
      return { ...base, offhand: focus ? "focus" : "shield", shield: focus ? null : shieldKind(defences), reason: "sceptre" };
    }
    return { ...base, offhand: "shield", shield: shieldKind(defences), twoHandedToo: hands === "either", reason: "martial" };
  }

  // Is this level unusual for the act? The game reduces experience once the
  // area level is more than 3 + floor(level / 16) away from the character's
  // level (community-documented formula), so a level that far outside the
  // act's zone range (zoneMin–zoneMax, from the game data) gets a warning.
  // Never blocks anything. → null | { kind: "low"|"high", min, max }
  function levelCheck(level, act) {
    const a = acts.find((x) => x.act === act);
    if (!level || !a || a.zoneMin == null) return null;
    const band = 3 + Math.floor(level / 16);
    if (level < a.zoneMin - band) return { kind: "low", min: a.zoneMin, max: a.zoneMax };
    if (level > a.zoneMax + band) return { kind: "high", min: a.zoneMin, max: a.zoneMax };
    return null;
  }

  // ---------------------------------------------------------------------------
  // Campaign loot filter, built for one character
  // ---------------------------------------------------------------------------
  // Based on the hand-made Duelist & Sorceress filter (qol/d-s-campaign.filter):
  // same rule order and colours, with the weapon classes swapped for the
  // character's, plus rules for armour of their defence type, flasks, charms,
  // runes and jewellery. Class names and base-defence conditions follow the
  // game's filter names (item_classes.json) and NeverSink's PoE 2 filter.
  // Change FILTER_VERSION whenever the rules change: the site shows it, so
  // players know to download again.
  const FILTER_VERSION = "2026-12-15";
  const FILTER_WEAPON_CLASSES = {
    wand: ["Wands"], staff: ["Staves"], sceptre: ["Sceptres"], bow: ["Bows"], crossbow: ["Crossbows"],
    spear: ["Spears"], mace: ["One Hand Maces", "Two Hand Maces"], quarterstaff: ["Quarterstaves"],
    sword: ["One Hand Swords", "Two Hand Swords"], axe: ["One Hand Axes", "Two Hand Axes"],
    dagger: ["Daggers"], claw: ["Claws"], flail: ["Flails"], talisman: ["Talismans"],
  };
  const FILTER_ARMOUR_CLASSES = ["Body Armours", "Boots", "Gloves", "Helmets"];
  const SHIELD_CLASSES = { towerShield: "Tower Shields", buckler: "Bucklers", targe: "Targes", crestShield: "Crest Shields" };
  // The shield that carries the character's defences.
  const shieldClassFor = (defences) => SHIELD_CLASSES[shieldKind(defences)];

  // What the filter needs from a character:
  // { weapon, defences, spiritSceptre, offhand? }. `offhand` is there only
  // when the player picked something other than the suggestion (a shield
  // kind, "focus", "sceptre" or "twoHanded"); then it gets its own file.
  const filterOptions = (profile) => {
    const o = {
      weapon: profile.weapon,
      defences: profile.defences?.length ? profile.defences : ["armour"],
      spiritSceptre: profile.weapon !== "sceptre" && sceptreUse(profile) === "spirit",
    };
    const l = recommendedLoadout(profile);
    if (l && l.chosen) o.offhand = l.choice;
    return o;
  };

  // → { main: [weapon classes], offhand: [off-hand classes] }
  function filterWeaponClasses({ weapon, defences, spiritSceptre, offhand: pick }) {
    const all = FILTER_WEAPON_CLASSES[weapon] || [];
    // Two-handed mace / sword / axe: only the two-handed class, no off-hand.
    const main = pick === "twoHanded" ? all.filter((c) => c.startsWith("Two Hand")) : all;
    const offhand = new Set();
    if (pick === "focus") offhand.add("Foci");
    else if (pick === "sceptre") offhand.add("Sceptres");
    else if (SHIELD_CLASSES[pick]) offhand.add(SHIELD_CLASSES[pick]);
    else if (pick === "twoHanded") {
      // nothing in the other hand
    } else if (weapon === "bow") offhand.add("Quivers");
    else if (["wand", "sceptre"].includes(weapon)) offhand.add("Foci");
    else if (["one", "either"].includes(weaponHands[weapon])) offhand.add(shieldClassFor(defences));
    if (spiritSceptre) offhand.add("Sceptres");
    for (const c of main) offhand.delete(c);
    return { main, offhand: [...offhand] };
  }

  // One filter per weapon + defence set (the Spirit sceptre follows from the
  // weapon). Its key marks it as installed; its file name lets several sit in
  // the game's folder side by side. "wand", ["energyShield"] → "poe2-helper-wand-es.filter"
  const DEFENCE_ORDER = ["armour", "evasion", "energyShield"];
  const DEFENCE_SHORT = { armour: "ar", evasion: "ev", energyShield: "es" };
  const sortedDefences = (defences) => DEFENCE_ORDER.filter((d) => defences.includes(d));
  // A picked off-hand gets its own key and file ("sword-2h", "wand-buckler");
  // the suggestion keeps the old ones, so existing confirmations still count.
  const OFFHAND_SHORT = { towerShield: "tower", buckler: "buckler", targe: "targe", crestShield: "crest", focus: "focus", sceptre: "sceptre", twoHanded: "2h" };
  const weaponPart = ({ weapon, offhand }) => (OFFHAND_SHORT[offhand] ? `${weapon}-${OFFHAND_SHORT[offhand]}` : weapon);
  const filterKey = (o) => `${weaponPart(o)}|${sortedDefences(o.defences).join(",")}`;
  const filterFileName = (o) =>
    `poe2-helper-${weaponPart(o)}-${sortedDefences(o.defences).map((d) => DEFENCE_SHORT[d]).join("-")}.filter`;

  function buildLootFilter(options, label = "") {
    const { weapon, defences } = options;
    label = String(label).replace(/[^\p{L}\p{N} '-]/gu, " ").trim().slice(0, 40); // a comment line, nothing else
    const { main, offhand } = filterWeaponClasses(options);
    const q = (list) => list.map((x) => `"${x}"`).join(" ");
    const out = [];
    const title = (text) => out.push("", "# " + "=".repeat(56), `# ${text}`, "# " + "=".repeat(56), "");
    const rule = (kind, lines) => out.push(kind, ...lines.map((l) => "    " + l), "");
    const has = (d) => defences.includes(d);
    const defenceLines = [
      `BaseArmour ${has("armour") ? "> 0" : "0"}`,
      `BaseEvasion ${has("evasion") ? "> 0" : "0"}`,
      `BaseEnergyShield ${has("energyShield") ? "> 0" : "0"}`,
    ];
    const NORMAL = "SetTextColor 255 255 255 255";
    const MAGIC = "SetTextColor 136 136 255 255";
    const RARE = "SetTextColor 255 255 119 255";
    const ORANGE = "SetBorderColor 255 165 0 255";
    const CYAN = "SetBorderColor 0 255 255 255";
    const defenceText = defences.map((d) => ({ armour: "Armour", evasion: "Evasion", energyShield: "Energy Shield" })[d]).join(" / ");

    out.push(
      "# " + "=".repeat(56),
      "# POE 2 - CAMPAIGN LOOT FILTER" + (label ? ` FOR ${label.toUpperCase()}` : ""),
      "# Made by the PoE 2 Loot & Town Helper",
      "# " + "=".repeat(56),
      "#",
      `# VERSION: ${FILTER_VERSION}`,
      `# Weapons: ${q([...main, ...offhand]) || "none"}`,
      `# Armour:  ${defenceText} bases`,
      "#",
      "# TEXT COLOR = ITEM RARITY, BORDER COLOR = PURPOSE",
      "# Rules are read top to bottom: the first match wins.",
      "# Hold Alt in game to see hidden items.",
      "#",
      "# " + "=".repeat(56),
    );

    title("1. GOLD: piles of 250 or more");
    rule("Show", ['BaseType == "Gold"', "StackSize >= 250", "SetTextColor 180 180 180 255", "SetBorderColor 100 100 100 180", "SetBackgroundColor 20 20 20 200"]);
    rule("Hide", ['BaseType == "Gold"']);

    title("2. HIDE SCROLLS OF WISDOM");
    rule("Hide", ['BaseType == "Scroll of Wisdom"']);

    title("3. SPECIAL REFORGING MATERIALS (red)");
    rule("Show", ['Class == "Stackable Currency"', 'BaseType "Iron" "Copper" "Hide" "Leather" "Gold" "Silver" "Bloodstone" "Bloodvial" "Mark of Silas"', "SetTextColor 255 90 90 255", "SetBorderColor 255 50 50 255", "SetBackgroundColor 45 0 0 240", "SetFontSize 42", "PlayAlertSound 6 250"]);

    title("4. CURRENCY, RUNES, OMENS, UNCUT GEMS, JEWELS & KEYS");
    rule("Show", ['Class == "Stackable Currency" "Augment" "Omen" "Uncut Skill Gems" "Uncut Support Gems" "Uncut Spirit Gems" "Jewels" "Inscribed Ultimatum" "Trial Coins" "Waystones" "Pinnacle Keys" "Relics"', "SetTextColor 255 207 132 255", "SetBorderColor 255 207 132 255", "SetFontSize 40", "PlayAlertSound 2 200"]);

    title("5. UNIQUE ITEMS");
    rule("Show", ["Rarity Unique", "SetTextColor 175 96 37 255", "SetBorderColor 175 96 37 255", "SetBackgroundColor 36 19 7 230", "SetFontSize 42", "PlayAlertSound 3 250"]);

    title("6. FLASKS AND CHARMS (purple): only flasks that are still an upgrade");
    const FLASK = ["SetTextColor 255 255 255 255", "SetBorderColor 180 120 255 255", "SetBackgroundColor 25 15 40 230", "SetFontSize 36"];
    for (const [base, maxArea] of [["Medium", 9], ["Greater", 15], ["Grand", 22], ["Giant", 29], ["Colossal", 39], ["Gargantuan", 49], ["Transcendent", 59], ["Ultimate", 65]]) {
      rule("Show", ['Class == "Life Flasks" "Mana Flasks"', `BaseType "${base}"`, `AreaLevel <= ${maxArea}`, ...FLASK]);
    }
    rule("Show", ['Class == "Life Flasks" "Mana Flasks"', "Quality >= 1", ...FLASK]);
    rule("Show", ['Class == "Charms"', ...FLASK]);

    if (main.length) {
      title("7. YOUR WEAPONS: on-level normal bases (green)");
      const W = `Class == ${q(main)}`;
      const green = ["SetTextColor 255 255 255 255", "SetBorderColor 0 255 100 255", "SetBackgroundColor 15 25 15 230", "SetFontSize 40", "MinimapIcon 1 Green Triangle"];
      for (const [from, to] of [[65, null], [56, 65], [45, 56], [33, 45], [22, 33]]) {
        rule("Show", [W, "Rarity == Normal", `AreaLevel >= ${from}`, ...(to ? [`AreaLevel < ${to}`] : []), `DropLevel >= ${from}`, ...green]);
      }
      rule("Show", [W, "Rarity == Normal", "AreaLevel < 22", "DropLevel >= 16", ...green]);
    }

    const gearClasses = [...main, ...offhand];
    if (gearClasses.length) {
      title("8. YOUR WEAPONS: sockets or quality (cyan = salvage)");
      const G = `Class == ${q(gearClasses)}`;
      for (const [rarity, text] of [["Normal", NORMAL], ["Magic", MAGIC], ["Rare", RARE]]) {
        rule("Show", [G, `Rarity == ${rarity}`, "Sockets >= 1", text, CYAN, "SetBackgroundColor 7 34 39 230", "SetFontSize 36"]);
        rule("Show", [G, `Rarity == ${rarity}`, "Quality >= 1", text, CYAN, "SetBackgroundColor 7 34 39 230", "SetFontSize 36"]);
      }
      title("9. HIDE OUTDATED NORMAL / MAGIC WEAPONS (no sockets, no quality)");
      for (const [area, drop] of [[65, 56], [56, 48], [45, 35], [33, 25], [22, 16], [16, 10]]) {
        rule("Hide", [G, "Rarity <= Magic", `AreaLevel >= ${area}`, `DropLevel < ${drop}`, "Sockets == 0", "Quality == 0"]);
      }
      title("10. YOUR MAGIC AND RARE WEAPONS (orange)");
      rule("Show", [G, "Rarity == Magic", MAGIC, ORANGE, "SetBackgroundColor 25 20 10 230", "SetFontSize 36"]);
      rule("Show", [G, "Rarity == Rare", RARE, ORANGE, "SetBackgroundColor 38 24 8 230", "SetFontSize 36"]);
    }

    title(`11. ARMOUR WITH YOUR DEFENCE: ${defenceText.toUpperCase()} (orange)`);
    const A = `Class == ${q(FILTER_ARMOUR_CLASSES)}`;
    rule("Show", [A, ...defenceLines, "Rarity == Rare", RARE, ORANGE, "SetBackgroundColor 38 24 8 230", "SetFontSize 36"]);
    rule("Show", [A, ...defenceLines, "Rarity == Magic", "AreaLevel < 45", MAGIC, ORANGE, "SetBackgroundColor 25 20 10 230", "SetFontSize 36"]);

    title("12. RINGS, AMULETS AND BELTS: every character uses them");
    rule("Show", ['Class == "Amulets" "Belts" "Rings"', "Rarity == Rare", RARE, "SetBorderColor 255 215 0 255", "SetFontSize 38"]);
    rule("Show", ['Class == "Amulets" "Belts" "Rings"', "Rarity == Magic", MAGIC, ORANGE, "SetBackgroundColor 25 20 10 230", "SetFontSize 36"]);

    title("13. COMPACT RARES FOR GOLD & QUICK CHECKS (gold border)");
    rule("Show", ["Rarity Rare", "Width <= 2", "Height <= 2", RARE, "SetBorderColor 255 215 0 255", "SetFontSize 38"]);
    rule("Show", ["Rarity Rare", "Width == 1", "Height <= 3", RARE, "SetBorderColor 255 215 0 255", "SetFontSize 38"]);

    title("14. OTHER GEAR WITH SOCKETS OR QUALITY (cyan = salvage)");
    for (const [rarity, text] of [["Normal", NORMAL], ["Magic", MAGIC], ["Rare", RARE]]) {
      rule("Show", [`Rarity == ${rarity}`, "Sockets >= 1", text, CYAN, "SetFontSize 36"]);
      rule("Show", [`Rarity == ${rarity}`, "Quality >= 1", text, CYAN, "SetFontSize 36"]);
    }

    title("15. FIRST ZONES: show every magic item while you gear up");
    rule("Show", ["Rarity == Magic", "AreaLevel <= 3", MAGIC, "SetFontSize 34"]);

    title("16. HIDE ALL OTHER CLUTTER (hold Alt to see it)");
    rule("Hide", ["SetFontSize 24"]);
    return out.join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
  }

  // → { verdict: use|stash, places: [{ socket, lines: [judged line] }] }
  // A rune that doesn't help now is stashed, never sold: another weapon or a
  // later character may use it.
  // The best place comes first.
  function evaluateRune(profile, runeId, lang = "en") {
    const rune = itemData.runes.find((r) => r.id === runeId);
    if (!rune) return null;
    const slotFor = { all: "chest", armour: "chest", martial: "weapon", caster: "weapon" };
    const places = runeSockets(profile)
      .filter((socket) => rune.effects[socket])
      .map((socket) => ({
        socket,
        lines: rune.effects[socket].map((text) => judgeLine(profile, slotFor[socket], text, lang)),
      }));
    const score = (p) => Math.max(-1, ...p.lines.map((l) => (l.id ? rank(l.tier) : -1)));
    places.sort((a, b) => score(b) - score(a));
    const useful = places.some((p) => score(p) >= rank("useful"));
    return { verdict: useful ? "use" : "stash", places };
  }

  // Hand-written advice for currency, gems, jewels… (item-guide.js),
  // tailored when the item only helps some weapons.
  // → { verdict, label, advice } or null
  function itemAdvice(profile, itemId, lang = "en") {
    for (const category of guide.categories) {
      const item = category.items.find((i) => i.id === itemId);
      if (!item) continue;
      const fits = !item.onlyFor || (item.onlyFor === "caster") === isCaster(profile);
      const verdict = fits ? item.verdict : "keep";
      return { verdict, label: pick(guide.verdicts[verdict], lang), advice: pick(fits ? item.advice : item.otherwise, lang) };
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // Share code: a character in 7 letters (shown "ABCD-EFG"), to open it on
  // another device (the PC the game runs on) by typing it or by a ?c= link.
  // It carries class, main skill, weapon, defences, off-hand and act; not the
  // name or level. Packed into 26 bits plus 9 check bits, so a typo is caught
  // instead of opening the wrong character. Crockford base 32: no I, L, O or U,
  // and those letters read as 1 and 0.
  // ---------------------------------------------------------------------------
  const CODE_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const codeLists = () => ({
    classes: Object.keys(classDefaults),
    skills: Object.keys(skillData).sort(),
    weapons: Object.keys(equipmentRules.weaponTypes).filter((w) => equipmentRules.weaponTypes[w] === "weapon"),
    offhands: [null, ...SHIELD_KINDS, "focus", "sceptre", "twoHanded"],
  });
  const defenceKey = (d) => [...d].sort().join(".");
  const codeCheck = (n) => (Math.imul(n ^ 0x5bd1e995, 0x2c1b3c6d) >>> 0) % 509;
  function shareCode(profile) {
    const L = codeLists();
    const fields = [
      [L.classes.indexOf(profile.classId), 16],
      [L.skills.indexOf(profile.skills?.find((s) => s.role === "primary")?.id), 512],
      [L.weapons.indexOf(profile.weapon), 16],
      [defenceOptions.findIndex((d) => defenceKey(d) === defenceKey(profile.defences || [])), 8],
      [Math.max(0, L.offhands.indexOf(profile.offhand || null)), 8],
      [Math.min(Math.max((profile.act || 1) - 1, 0), 7), 8],
    ];
    if (fields.some(([i]) => i < 0)) return null;
    const data = fields.reduce((n, [i, size]) => n * size + i, 0); // 26 bits
    let n = data * 512 + codeCheck(data); // 35 bits: still exact in a double
    let out = "";
    for (let k = 0; k < 7; k++) {
      out = CODE_ALPHABET[n % 32] + out;
      n = Math.floor(n / 32);
    }
    return out;
  }
  // → a profile (not saved, id "shared") or null when the code is wrong.
  function profileFromShareCode(code) {
    const clean = String(code || "").toUpperCase().replace(/[IL]/g, "1").replace(/O/g, "0").replace(/[^0-9A-Z]/g, "");
    if (clean.length !== 7) return null;
    let n = 0;
    for (const ch of clean) {
      const v = CODE_ALPHABET.indexOf(ch);
      if (v < 0) return null;
      n = n * 32 + v;
    }
    const check = n % 512;
    let data = Math.floor(n / 512);
    if (codeCheck(data) !== check) return null;
    const take = (size) => {
      const v = data % size;
      data = Math.floor(data / size);
      return v;
    };
    const act = take(8) + 1;
    const L = codeLists();
    const offhand = L.offhands[take(8)];
    const defences = defenceOptions[take(8)];
    const weapon = L.weapons[take(16)];
    const skill = L.skills[take(512)];
    const classId = L.classes[take(16)];
    if (!classId || !skill || !weapon || !defences || offhand === undefined || !acts.some((a) => a.act === act)) return null;
    return { id: "shared", name: "", classId, skills: [{ id: skill, role: "primary" }], weapon, offhand, defences: [...defences], act, level: null };
  }

  return {
    meta,
    TIERS,
    roleRules,
    skillData,
    modifierData,
    equipmentRules,
    classDefaults,
    createProfile,
    getModifierRelevance,
    getWeaponOptions,
    getSuggestedSkills,
    getBuildSummary,
    defenceNames,
    defenceOptions,
    weaponNames,
    attributeNames,
    acts,
    weaponIcons,
    slotIcons,
    skillIconUrl,
    weaponIconUrl,
    slotIconUrl,
    searchSkills,
    getChecklist,
    evaluateItem,
    requiredStats,
    sceptreUse,
    vendorRegex,
    weaponHands,
    getItemStats,
    uniqueList,
    uniqueMeta,
    uniquesFor,
    uniqueIconUrl,
    itemIconUrl,
    itemGuide: guide,
    itemData,
    judgeLine,
    evaluateUnique,
    evaluateRune,
    runeSockets,
    recommendedLoadout,
    shieldNames,
    offhandChoices,
    levelCheck,
    FILTER_VERSION,
    filterKey,
    filterFileName,
    filterOptions,
    filterWeaponClasses,
    buildLootFilter,
    itemAdvice,
    shareCode,
    profileFromShareCode,
  };
});
