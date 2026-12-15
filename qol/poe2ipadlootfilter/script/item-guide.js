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
  const t = (en, es) => ({ en, es });

  // verdict → label, shown big on the result card
  const verdicts = {
    use: t("✅ Use it", "✅ Úsalo"),
    keep: t("💎 Keep it", "💎 Guárdalo"),
    stash: t("📦 Stash it for later", "📦 Guárdalo en el alijo para más tarde"),
    sell: t("💰 Sell it", "💰 Véndelo"),
    ignore: t("⏭️ Leave it", "⏭️ Déjalo"),
  };

  const KEEP_TRADE = t(
    "Valuable currency. Don't spend it on random items: save it and trade it later for gear upgrades.",
    "Moneda valiosa. No la gastes en objetos al azar: guárdala y cámbiala más tarde por mejoras de equipo.",
  );
  const KEEP_SMALL = t(
    "Basic currency. Keep it; it adds up and is worth trading later. Don't spend it on random items.",
    "Moneda básica. Guárdala; se acumula y vale para comerciar más tarde. No la gastes en objetos al azar.",
  );
  const SHARD = t(
    "A shard: collect them, they combine into a full orb automatically.",
    "Un fragmento: guárdalos, se combinan solos en un orbe completo.",
  );

  const categories = [
    {
      id: "currency",
      name: t("Currency", "Moneda"),
      icon: "orbOfTransmutation",
      items: [
        { id: "scrollOfWisdom", name: "Scroll of Wisdom", verdict: "use", advice: t("Identifies an item. Right-click it, then click an unidentified magic or rare item. You only need them early in act 1: in the Cemetery of the Eternals, beat Lachlann, then talk to Una back in town. The Hooded One wakes up and identifies everything in your bag for free from then on. After that, don't buy more: keep a few to check an item before you get back to town.", "Identifica un objeto. Haz clic derecho y luego clic en un objeto mágico o raro sin identificar. Solo los necesitas al principio del acto 1: en el Cemetery of the Eternals, vence a Lachlann y luego habla con Una en el pueblo. El Hooded One despierta y desde entonces identifica gratis todo lo de tu bolsa. Después no compres más: guarda unos pocos para revisar un objeto antes de volver al pueblo.") },
        { id: "armourersScrap", name: "Armourer's Scrap", verdict: "use", advice: t("Right-click it, then click a piece of armour you wear: it gets more defence. Use them all on your gear.", "Haz clic derecho y luego clic en una pieza de armadura que lleves: gana más defensa. Úsalos en tu equipo.") },
        { id: "blacksmithsWhetstone", name: "Blacksmith's Whetstone", verdict: "use", onlyFor: "martial", advice: t("Right-click it, then click your weapon: it deals more damage.", "Haz clic derecho y luego clic en tu arma: hace más daño."), otherwise: t("Improves martial weapons (bows, maces, spears…). You don't use one: sell it or keep it to trade.", "Mejora armas marciales (arcos, mazas, lanzas…). No usas una: véndela o guárdala para comerciar.") },
        { id: "arcanistsEtcher", name: "Arcanist's Etcher", verdict: "use", onlyFor: "caster", advice: t("Right-click it, then click your wand, staff or sceptre: it gets stronger.", "Haz clic derecho y luego clic en tu varita, bastón o cetro: se vuelve más fuerte."), otherwise: t("Improves wands, staves and sceptres. You don't use one: keep it to trade.", "Mejora varitas, bastones y cetros. No usas uno: guárdalo para comerciar.") },
        { id: "glassblowersBauble", name: "Glassblower's Bauble", verdict: "use", advice: t("Use it on your life flask: it heals more.", "Úsalo en tu frasco de vida: cura más.") },
        { id: "gemcuttersPrism", name: "Gemcutter's Prism", verdict: "use", advice: t("Use it on your main skill gem: quality makes it stronger.", "Úsalo en la gema de tu habilidad principal: la calidad la hace más fuerte.") },
        { id: "lesserJewellersOrb", name: "Lesser Jeweller's Orb", verdict: "use", advice: t("Use it on your main skill gem: 3 support sockets means more supports and more damage.", "Úsalo en la gema de tu habilidad principal: 3 ranuras de soporte significan más soportes y más daño.") },
        { id: "greaterJewellersOrb", name: "Greater Jeweller's Orb", verdict: "use", advice: t("Use it on your main skill gem: 4 support sockets.", "Úsalo en la gema de tu habilidad principal: 4 ranuras de soporte.") },
        { id: "perfectJewellersOrb", name: "Perfect Jeweller's Orb", verdict: "keep", advice: t("Gives a skill gem 5 support sockets. Very valuable: use it on your main skill, or trade it.", "Da 5 ranuras de soporte a una gema. Muy valioso: úsalo en tu habilidad principal o cámbialo.") },
        { id: "artificersOrb", name: "Artificer's Orb", verdict: "use", advice: t("Adds a socket to your weapon or body armour. Then put a rune in it.", "Añade un engarce a tu arma o armadura de pecho. Luego pon una runa en él.") },
        { id: "orbOfTransmutation", name: "Orb of Transmutation", verdict: "keep", advice: KEEP_SMALL },
        { id: "orbOfAugmentation", name: "Orb of Augmentation", verdict: "keep", advice: KEEP_SMALL },
        { id: "regalOrb", name: "Regal Orb", verdict: "keep", advice: KEEP_TRADE },
        { id: "orbOfAlchemy", name: "Orb of Alchemy", verdict: "keep", advice: KEEP_TRADE },
        { id: "exaltedOrb", name: "Exalted Orb", verdict: "keep", advice: t("The main trading currency. Never spend it on random items: buy gear upgrades with it.", "La moneda principal de comercio. Nunca la gastes en objetos al azar: compra mejoras con ella.") },
        { id: "chaosOrb", name: "Chaos Orb", verdict: "keep", advice: KEEP_TRADE },
        { id: "divineOrb", name: "Divine Orb", verdict: "keep", advice: t("Very valuable. Keep it: it's worth a lot in trade.", "Muy valioso. Guárdalo: vale mucho en el comercio.") },
        { id: "vaalOrb", name: "Vaal Orb", verdict: "keep", advice: t("Don't use it: it can ruin an item. Keep it to trade.", "No lo uses: puede arruinar un objeto. Guárdalo para comerciar.") },
        { id: "orbOfChance", name: "Orb of Chance", verdict: "keep", advice: KEEP_SMALL },
        { id: "mirrorOfKalandra", name: "Mirror of Kalandra", verdict: "keep", advice: t("The rarest item in the game. Keep it!", "El objeto más raro del juego. ¡Guárdalo!") },
        { id: "transmutationShard", name: "Transmutation Shard", verdict: "keep", advice: SHARD },
        { id: "chanceShard", name: "Chance Shard", verdict: "keep", advice: SHARD },
        { id: "alchemyShard", name: "Alchemy Shard", verdict: "keep", advice: SHARD },
      ],
    },
    {
      id: "gems",
      name: t("Gems", "Gemas"),
      icon: "uncutSkillGem",
      items: [
        { id: "uncutSkillGem", name: "Uncut Skill Gem", verdict: "use", advice: t("Cut it into a new skill (right-click). A higher level than your main skill's gem? Cut a fresh copy of your main skill: more damage.", "Tállala en una habilidad nueva (clic derecho). ¿Nivel más alto que la gema de tu habilidad principal? Talla una copia nueva: más daño.") },
        { id: "uncutSupportGem", name: "Uncut Support Gem", verdict: "use", advice: t("Cut it into a support gem for your main skill (right-click).", "Tállala en una gema de soporte para tu habilidad principal (clic derecho).") },
        { id: "uncutSpiritGem", name: "Uncut Spirit Gem", verdict: "use", advice: t("Cut it into a buff that uses Spirit (a herald or aura). Always-on power.", "Tállala en una bonificación que usa espíritu (heraldo o aura). Poder siempre activo.") },
      ],
    },
    {
      id: "jewels",
      name: t("Jewels", "Joyas"),
      icon: "ruby",
      items: [
        { id: "ruby", name: "Ruby", verdict: "keep", advice: t("A jewel for your passive tree. Socket it into a jewel slot on the tree if it has life, resistances or your damage. Otherwise sell it.", "Una joya para tu árbol de pasivas. Engárzala en una ranura de joya del árbol si tiene vida, resistencias o tu daño. Si no, véndela.") },
        { id: "emerald", name: "Emerald", verdict: "keep", advice: t("A jewel for your passive tree. Socket it into a jewel slot on the tree if it has life, resistances or your damage. Otherwise sell it.", "Una joya para tu árbol de pasivas. Engárzala en una ranura de joya del árbol si tiene vida, resistencias o tu daño. Si no, véndela.") },
        { id: "sapphire", name: "Sapphire", verdict: "keep", advice: t("A jewel for your passive tree. Socket it into a jewel slot on the tree if it has life, resistances or your damage. Otherwise sell it.", "Una joya para tu árbol de pasivas. Engárzala en una ranura de joya del árbol si tiene vida, resistencias o tu daño. Si no, véndela.") },
        { id: "diamond", name: "Diamond", verdict: "keep", advice: t("A rare jewel for your passive tree. Keep it: it can be very strong or worth trading.", "Una joya rara para tu árbol de pasivas. Guárdala: puede ser muy fuerte o valer para comerciar.") },
      ],
    },
    {
      id: "runes",
      name: t("Runes & Soul Cores", "Runas y núcleos de alma"),
      icon: "desertRune",
      // The runes themselves come from item-data.js (generated, with effects).
      items: [],
      note: t(
        "Runes go into the sockets of your weapon or armour. Pick yours below to see what it does for you.",
        "Las runas van en los engarces de tu arma o armadura. Elige la tuya abajo para ver qué te aporta.",
      ),
    },
    {
      id: "flasks",
      name: t("Flasks & Charms", "Frascos y amuletos"),
      icon: "lesserLifeFlask",
      items: [
        { id: "lesserLifeFlask", name: "Lesser Life Flask", verdict: "use", advice: t("Always carry the biggest life flask your level allows. A bigger one than yours? Swap it in.", "Lleva siempre el frasco de vida más grande que tu nivel permita. ¿Es más grande que el tuyo? Cámbialo.") },
        { id: "lesserManaFlask", name: "Lesser Mana Flask", verdict: "use", advice: t("Casters: carry the biggest mana flask your level allows. Attack builds rarely need one.", "Lanzadores: lleva el frasco de maná más grande que tu nivel permita. Los builds de ataque casi nunca lo necesitan.") },
        { id: "thawingCharm", name: "Thawing Charm", verdict: "keep", advice: t("Frees you when you're frozen. Equip it if freezing keeps killing you.", "Te libera al congelarte. Equípalo si la congelación te mata a menudo.") },
        { id: "staunchingCharm", name: "Staunching Charm", verdict: "keep", advice: t("Stops bleeding. Equip it if bleeding keeps killing you.", "Detiene el sangrado. Equípalo si el sangrado te mata a menudo.") },
        { id: "antidoteCharm", name: "Antidote Charm", verdict: "keep", advice: t("Cures poison. Equip it if poison keeps killing you.", "Cura el veneno. Equípalo si el veneno te mata a menudo.") },
        { id: "dousingCharm", name: "Dousing Charm", verdict: "keep", advice: t("Puts out burning. Equip it if fire keeps killing you.", "Apaga las quemaduras. Equípalo si el fuego te mata a menudo.") },
        { id: "groundingCharm", name: "Grounding Charm", verdict: "keep", advice: t("Removes shock. Equip it if lightning keeps killing you.", "Elimina la electrocución. Equípalo si el rayo te mata a menudo.") },
        { id: "stoneCharm", name: "Stone Charm", verdict: "keep", advice: t("Helps against stuns. Equip it if you keep getting stunned.", "Ayuda contra los aturdimientos. Equípalo si te aturden a menudo.") },
        { id: "rubyCharm", name: "Ruby Charm", verdict: "keep", advice: t("Extra fire resistance for a while. Good for fire bosses.", "Resistencia al fuego extra durante un rato. Buena para jefes de fuego.") },
        { id: "sapphireCharm", name: "Sapphire Charm", verdict: "keep", advice: t("Extra cold resistance for a while. Good for cold bosses.", "Resistencia al frío extra durante un rato. Buena para jefes de frío.") },
        { id: "topazCharm", name: "Topaz Charm", verdict: "keep", advice: t("Extra lightning resistance for a while. Good for lightning bosses.", "Resistencia al rayo extra durante un rato. Buena para jefes de rayo.") },
        { id: "silverCharm", name: "Silver Charm", verdict: "keep", advice: t("A situational charm. Keep one if you have a free charm slot.", "Un amuleto situacional. Guarda uno si tienes una ranura de amuleto libre.") },
        { id: "goldenCharm", name: "Golden Charm", verdict: "keep", advice: t("More item rarity for a while. Fine to equip if you have a free charm slot.", "Más rareza de objetos durante un rato. Equípalo si tienes una ranura libre.") },
      ],
    },
    {
      id: "other",
      name: t("Other", "Otros"),
      icon: "djinnBarya",
      items: [
        { id: "djinnBarya", name: "Djinn Barya", verdict: "keep", advice: t("Opens the Trial of the Sekhemas (Act 2), one of the trials for your Ascendancy. Keep it.", "Abre la Prueba de los Sekhemas (Acto 2), una de las pruebas de tu Ascendencia. Guárdala.") },
        { id: "inscribedUltimatum", name: "Inscribed Ultimatum", verdict: "keep", advice: t("Opens the Trial of Chaos (Act 3), one of the trials for your Ascendancy. Keep it.", "Abre la Prueba del Caos (Acto 3), una de las pruebas de tu Ascendencia. Guárdala.") },
        { id: "urnRelic", name: "Urn Relic", verdict: "keep", advice: t("A relic for the Trial of the Sekhemas. Keep the ones with stats you like; sell the rest.", "Una reliquia para la Prueba de los Sekhemas. Guarda las que tengan estadísticas que te gusten; vende el resto.") },
        { id: "waystone", name: "Waystone (Tier 1)", verdict: "stash", advice: t("Opens maps in the endgame, after the campaign. Put it in your stash.", "Abre mapas en el juego final, después de la campaña. Ponlo en tu alijo.") },
        { id: "omen", name: "Omen of Refreshment", verdict: "stash", advice: t("Omens are for endgame crafting or trading. Stash them.", "Los presagios son para la artesanía del juego final o para comerciar. Guárdalos en el alijo.") },
      ],
    },
  ];

  const data = { verdicts, categories };
  if (typeof module === "object" && module.exports) module.exports = data;
  root.PoeItemGuide = data;
})(typeof globalThis !== "undefined" ? globalThis : this);
