/*
 * Beginner advice for everything that isn't equipment: currency, gems,
 * jewels, runes, flasks, charms and trial / endgame items. Hand-written,
 * no crafting (DESIGN.md): the advice is "use it like this", "keep it",
 * "stash it for later" or "sell / ignore it".
 *
 * Each item: { id, name (the in-game English name, also used to find its
 * picture), verdict, advice: { en, es } }. Optional `onlyFor` tailors the
 * verdict to the character's weapon: "martial" or "caster"; for other
 * characters `otherwise` is shown instead.
 * Pictures: tools/build-items.js finds each name in the game data, and
 * tools/fetch-icons.js saves it as img/items/<id>.webp.
 */
(function (root) {

  // verdict → label, shown big on the result card
  const verdicts = {
    use: "✅ KEEP: use it",
    keep: "✅ KEEP",
    stash: "📦 STASH: save it for later",
    sell: "💰 VENDOR: sell it to an NPC",
    ignore: "💰 VENDOR: sell it to an NPC",
  };

  const KEEP_TRADE = "Valuable currency. Don't spend it on random items: save it and trade it later for gear upgrades.";
  const KEEP_SMALL = "Basic currency. Keep it; it adds up and is worth trading later. Don't spend it on random items.";
  const SHARD = "A shard: collect them, they combine into a full orb automatically.";

  const categories = [
    {
      id: "currency",
      name: "Currency",
      icon: "orbOfTransmutation",
      items: [
        { id: "scrollOfWisdom", name: "Scroll of Wisdom", verdict: "use", advice: "Identifies an item. Right-click it, then click an unidentified magic or rare item. You only need them early in act 1: in the Cemetery of the Eternals, beat Lachlann, then talk to Una back in town. The Hooded One wakes up and identifies everything in your bag for free from then on. After that, don't buy more: keep a few to check an item before you get back to town." },
        { id: "armourersScrap", name: "Armourer's Scrap", verdict: "use", advice: "Right-click it, then click a piece of armour you wear: it gets more defence. Use them all on your gear." },
        { id: "blacksmithsWhetstone", name: "Blacksmith's Whetstone", verdict: "use", onlyFor: "martial", advice: "Right-click it, then click your weapon: it deals more damage.", otherwise: "Improves martial weapons (bows, maces, spears…). You don't use one: sell it or keep it to trade." },
        { id: "arcanistsEtcher", name: "Arcanist's Etcher", verdict: "use", onlyFor: "caster", advice: "Right-click it, then click your wand, staff or sceptre: it gets stronger.", otherwise: "Improves wands, staves and sceptres. You don't use one: keep it to trade." },
        { id: "glassblowersBauble", name: "Glassblower's Bauble", verdict: "use", advice: "Use it on your life flask: it heals more." },
        { id: "gemcuttersPrism", name: "Gemcutter's Prism", verdict: "use", advice: "Use it on your main skill gem: quality makes it stronger." },
        { id: "lesserJewellersOrb", name: "Lesser Jeweller's Orb", verdict: "use", advice: "Use it on your main skill gem: 3 support sockets means more supports and more damage." },
        { id: "greaterJewellersOrb", name: "Greater Jeweller's Orb", verdict: "use", advice: "Use it on your main skill gem: 4 support sockets." },
        { id: "perfectJewellersOrb", name: "Perfect Jeweller's Orb", verdict: "keep", advice: "Gives a skill gem 5 support sockets. Very valuable: use it on your main skill, or trade it." },
        { id: "artificersOrb", name: "Artificer's Orb", verdict: "use", advice: "Adds a socket to your weapon or body armour. Then put a rune in it." },
        { id: "orbOfTransmutation", name: "Orb of Transmutation", verdict: "stash", advice: KEEP_SMALL },
        { id: "orbOfAugmentation", name: "Orb of Augmentation", verdict: "stash", advice: KEEP_SMALL },
        { id: "regalOrb", name: "Regal Orb", verdict: "stash", advice: KEEP_TRADE },
        { id: "orbOfAlchemy", name: "Orb of Alchemy", verdict: "stash", advice: KEEP_TRADE },
        { id: "exaltedOrb", name: "Exalted Orb", verdict: "stash", advice: "The main trading currency. Never spend it on random items: buy gear upgrades with it." },
        { id: "chaosOrb", name: "Chaos Orb", verdict: "stash", advice: KEEP_TRADE },
        { id: "divineOrb", name: "Divine Orb", verdict: "stash", advice: "Very valuable. Keep it: it's worth a lot in trade." },
        { id: "vaalOrb", name: "Vaal Orb", verdict: "stash", advice: "Don't use it: it can ruin an item. Keep it to trade." },
        { id: "orbOfChance", name: "Orb of Chance", verdict: "stash", advice: KEEP_SMALL },
        { id: "mirrorOfKalandra", name: "Mirror of Kalandra", verdict: "stash", advice: "The rarest item in the game. Keep it!" },
        { id: "transmutationShard", name: "Transmutation Shard", verdict: "keep", advice: SHARD },
        { id: "chanceShard", name: "Chance Shard", verdict: "keep", advice: SHARD },
        { id: "alchemyShard", name: "Alchemy Shard", verdict: "keep", advice: SHARD },
      ],
    },
    {
      id: "gems",
      name: "Gems",
      icon: "uncutSkillGem",
      items: [
        { id: "uncutSkillGem", name: "Uncut Skill Gem", verdict: "use", advice: "Cut it into a new skill (right-click). A higher level than your main skill's gem? Cut a fresh copy of your main skill: more damage." },
        { id: "uncutSupportGem", name: "Uncut Support Gem", verdict: "use", advice: "Cut it into a support gem for your main skill (right-click)." },
        { id: "uncutSpiritGem", name: "Uncut Spirit Gem", verdict: "use", advice: "Cut it into a buff that uses Spirit (a herald or aura). Always-on power." },
      ],
    },
    {
      id: "jewels",
      name: "Jewels",
      icon: "ruby",
      items: [
        { id: "ruby", name: "Ruby", verdict: "keep", advice: "A jewel for your passive tree. Socket it into a jewel slot on the tree if it has life, resistances or your damage. Otherwise sell it." },
        { id: "emerald", name: "Emerald", verdict: "keep", advice: "A jewel for your passive tree. Socket it into a jewel slot on the tree if it has life, resistances or your damage. Otherwise sell it." },
        { id: "sapphire", name: "Sapphire", verdict: "keep", advice: "A jewel for your passive tree. Socket it into a jewel slot on the tree if it has life, resistances or your damage. Otherwise sell it." },
        { id: "diamond", name: "Diamond", verdict: "keep", advice: "A rare jewel for your passive tree. Keep it: it can be very strong or worth trading." },
      ],
    },
    {
      id: "runes",
      name: "Runes & Soul Cores",
      icon: "desertRune",
      // The runes themselves come from item-data.js (generated, with effects).
      items: [],
      note: "Runes go into the sockets of your weapon or armour. Pick yours below to see what it does for you.",
    },
    {
      id: "flasks",
      name: "Flasks & Charms",
      icon: "lesserLifeFlask",
      items: [
        { id: "lesserLifeFlask", name: "Lesser Life Flask", verdict: "use", advice: "Always carry the biggest life flask your level allows. A bigger one than yours? Swap it in." },
        { id: "lesserManaFlask", name: "Lesser Mana Flask", verdict: "use", advice: "Casters: carry the biggest mana flask your level allows. Attack builds rarely need one." },
        { id: "thawingCharm", name: "Thawing Charm", verdict: "keep", advice: "Frees you when you're frozen. Equip it if freezing keeps killing you." },
        { id: "staunchingCharm", name: "Staunching Charm", verdict: "keep", advice: "Stops bleeding. Equip it if bleeding keeps killing you." },
        { id: "antidoteCharm", name: "Antidote Charm", verdict: "keep", advice: "Cures poison. Equip it if poison keeps killing you." },
        { id: "dousingCharm", name: "Dousing Charm", verdict: "keep", advice: "Puts out burning. Equip it if fire keeps killing you." },
        { id: "groundingCharm", name: "Grounding Charm", verdict: "keep", advice: "Removes shock. Equip it if lightning keeps killing you." },
        { id: "stoneCharm", name: "Stone Charm", verdict: "keep", advice: "Helps against stuns. Equip it if you keep getting stunned." },
        { id: "rubyCharm", name: "Ruby Charm", verdict: "keep", advice: "Extra fire resistance for a while. Good for fire bosses." },
        { id: "sapphireCharm", name: "Sapphire Charm", verdict: "keep", advice: "Extra cold resistance for a while. Good for cold bosses." },
        { id: "topazCharm", name: "Topaz Charm", verdict: "keep", advice: "Extra lightning resistance for a while. Good for lightning bosses." },
        { id: "silverCharm", name: "Silver Charm", verdict: "keep", advice: "A situational charm. Keep one if you have a free charm slot." },
        { id: "goldenCharm", name: "Golden Charm", verdict: "keep", advice: "More item rarity for a while. Fine to equip if you have a free charm slot." },
      ],
    },
    {
      id: "other",
      name: "Other",
      icon: "djinnBarya",
      items: [
        { id: "djinnBarya", name: "Djinn Barya", verdict: "keep", advice: "Opens the Trial of the Sekhemas (Act 2), one of the trials for your Ascendancy. Keep it." },
        { id: "inscribedUltimatum", name: "Inscribed Ultimatum", verdict: "keep", advice: "Opens the Trial of Chaos (Act 3), one of the trials for your Ascendancy. Keep it." },
        { id: "urnRelic", name: "Urn Relic", verdict: "keep", advice: "A relic for the Trial of the Sekhemas. Keep the ones with stats you like; sell the rest." },
        { id: "waystone", name: "Waystone (Tier 1)", verdict: "stash", advice: "Opens maps in the endgame, after the campaign. Put it in your stash." },
        { id: "omen", name: "Omen of Refreshment", verdict: "stash", advice: "Omens are for endgame crafting or trading. Stash them." },
      ],
    },
  ];

  const data = { verdicts, categories };
  if (typeof module === "object" && module.exports) module.exports = data;
  root.PoeItemGuide = data;
})(typeof globalThis !== "undefined" ? globalThis : this);
