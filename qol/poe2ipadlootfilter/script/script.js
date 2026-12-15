"use strict";
let lang = "en",
  tab = "colors";
const lootData = [
  {
    border: "#ff3232",
    bg: "#2d0000",
    text: "#ff5a5a",
    pill: "★ Bloodvial",
    es: [
      "Caja Roja + Estrella",
      "Materiales especiales de forja.",
      "Recógelo siempre y guárdalo en el baúl.",
    ],
    en: [
      "Red Box + Star",
      "Special reforging materials.",
      "Always pick up and stash.",
    ],
  },
  {
    border: "#af6025",
    bg: "#241307",
    text: "#e0823d",
    pill: "Unique Item",
    es: [
      "Objeto Único",
      "Objeto único con efectos especiales.",
      "Revisa sus efectos antes de venderlo.",
    ],
    en: [
      "Unique Item",
      "Unique item with special effects.",
      "Check its effects before selling.",
    ],
  },
  {
    border: "#00ff64",
    bg: "#0f190f",
    text: "#ffffff",
    pill: "▲ Normal Sword",
    es: [
      "Arma Normal",
      "Arma normal apropiada para el nivel de la zona.",
      "Comprueba si sirve para tu personaje antes de fabricar con ella. Las armas normales que coinciden con esta regla verde tienen prioridad sobre el cian.",
    ],
    en: [
      "Normal Weapon",
      "On-level normal weapon base.",
      "Check if it suits your character before crafting. Normal weapons matching this green rule take priority over cyan.",
    ],
  },
  {
    border: "#00ffff",
    bg: "#072227",
    text: "#ffffff",
    pill: "Socketed Item",
    es: [
      "Objeto para Desguazar",
      "Arma o equipo con huecos o calidad que no recibió una prioridad mayor.",
      "Texto blanco = normal; azul = mágico; amarillo = raro. Comprueba primero si mejora tu equipo. Si no, desguázalo en el Salvage Bench.",
    ],
    en: [
      "Salvage Candidate",
      "Socketed or quality weapon/gear without a higher-priority match.",
      "White text = normal; blue = magic; yellow = rare. Check for an upgrade first; otherwise salvage at the Salvage Bench.",
    ],
  },
  {
    border: "#ffa500",
    bg: "#261808",
    text: "#8888ff",
    pill: "Magic Sword",
    es: [
      "Arma Mágica",
      "Arma mágica sin huecos ni calidad prioritarios.",
      "Revisa daño, nivel de habilidades y requisitos. Conserva mejoras y vende lo demás.",
    ],
    en: [
      "Magic Weapon",
      "Magic weapon without higher-priority salvage traits.",
      "Check damage, skill levels and requirements. Keep upgrades, sell the rest.",
    ],
  },
  {
    border: "#ffa500",
    bg: "#261808",
    text: "#ffff77",
    pill: "Rare Sword",
    es: [
      "Arma Rara",
      "Arma rara sin huecos ni calidad prioritarios.",
      "Comprueba si es una mejora. Si no la necesitas, véndela.",
    ],
    en: [
      "Rare Weapon",
      "Rare weapon without higher-priority salvage traits.",
      "Check if it is an upgrade. Sell if not useful.",
    ],
  },
  {
    border: "#ffd700",
    bg: "#26210c",
    text: "#ffff77",
    pill: "Rare Ring",
    es: [
      "Objeto Raro Pequeño",
      "Objeto raro pequeño: prioridad sobre desguace.",
      "Identifícalo si hace falta, compara atributos y vende lo que no sirva.",
    ],
    en: [
      "Compact Rare",
      "Compact rare: prioritized above salvage.",
      "Identify if needed, compare stats, and sell unwanted items.",
    ],
  },
  {
    border: "#ffcf84",
    bg: "#241c11",
    text: "#ffcf84",
    pill: "Uncut Skill Gem",
    es: [
      "Moneda o Gema",
      "Orbes, gemas sin cortar, joyas, runas y llaves.",
      "Recoge y guarda estos materiales.",
    ],
    en: [
      "Currency or Gem",
      "Currency, uncut gems, jewels, runes and keys.",
      "Pick up and store these materials.",
    ],
  },
  {
    border: "#646464",
    bg: "#141414",
    text: "#b4b4b4",
    pill: "250+ Gold",
    es: [
      "Oro",
      "Montón de oro grande con prioridad visual baja.",
      "Camina encima para recogerlo.",
    ],
    en: [
      "Gold",
      "Large gold pile with low visual priority.",
      "Walk over it to collect.",
    ],
  },
];
const regexString =
  "nne|ege|s\\s+st|ts\\s+of|ed\\s+g|nt\\s+sp|um\\s+l|\\+\\d+\\s+to\\s+l|Adds\\s+\\d+|% increased (Physical|Spell|Cast|Attack)|to Maximum Life|to Spirit|to (Fire|Cold|Lightning) Resistance";
const copy = {
  es: {
    title: "PoE 2 — Guía Visual de Botín",
    sub: "El filtro colorea el botín en el suelo, no en el inventario.",
    tabs: ["🧙 Personaje", "🎨 Suelo", "🎒 Inventario", "🏘️ Pueblo", "🟡 Raros"],
    tap: "Toca para ver los pasos ▾",
    town: [
      [
        "1. Desguazar",
        "Busca bordes cian, incluso en armas. Comprueba primero si el objeto es una mejora; si no, llévalo al Salvage Bench.",
      ],
      [
        "2. Identificar",
        "Identifica objetos sin identificar antes de comparar sus atributos.",
      ],
      [
        "3. Vender y revisar tiendas",
        "Vende lo que no necesitas. Comprueba las tiendas al subir de nivel. Usa este patrón de búsqueda si te resulta útil.",
      ],
    ],
    copy: "📋 Copiar código de tienda",
    copied: "✅ ¡Copiado!",
    failed: "❌ No se pudo copiar",
    guide: "Guía interactiva de inventario",
    step: "Pregunta",
    back: "← Atrás",
    reset: "Empezar de nuevo",
    ground:
      "En el suelo: cian = huecos/calidad, incluso en armas. En el inventario: mira rareza, huecos y calidad. Revisa mejoras antes de desguazar.",
    choices: {
      start: "¿Qué tipo de objeto tienes?",
      currency: "Orbe, gema, runa, joya o llave",
      equipment: "Arma, armadura o accesorio",
      gold: "Oro",
      rarity: "¿Qué rareza tiene el objeto?",
      white: "⚪ Normal (blanco)",
      blue: "🔵 Mágico (azul)",
      yellow: "🟡 Raro (amarillo)",
      unique: "🟠 Único",
      salvage: "¿Tiene huecos o calidad?",
      yes: "Sí",
      no: "No",
      upgrade: "¿Mejora tu equipo actual o lo necesitas para tu personaje?",
      keep: "Sí, me sirve",
      discard: "No, no me sirve",
    },
    results: {
      stash: [
        "GUARDAR",
        "Guárdalo en tu baúl hasta que sepas cómo utilizarlo. Las gemas sin cortar se pueden usar para habilidades.",
      ],
      gold: [
        "RECOGER",
        "El oro se recoge al pasar por encima; no necesitas venderlo.",
      ],
      salvage: [
        "DESGUAZAR",
        "Si no lo necesitas como mejora, llévalo al Salvage Bench.",
      ],
      keep: [
        "EQUIPAR O GUARDAR",
        "Comprueba requisitos, atributos y resistencias. Equípalo si mejora tu personaje; si no, guárdalo.",
      ],
      vendor: [
        "VENDER",
        "Si no tiene huecos ni calidad aprovechables y no te sirve, véndelo a un comerciante.",
      ],
      unique: [
        "REVISAR EL ÚNICO",
        "Lee sus efectos. Guárdalo si podría servir a otro personaje; de lo contrario, puedes venderlo.",
      ],
    },
    uniquePrompt:
      "¿Quieres conservar este objeto único para usarlo ahora o después?",
    uniqueYes: "Sí, conservar",
    uniqueNo: "No, vender",
  },
  en: {
    title: "PoE 2 — Visual Loot Guide",
    sub: "Loot filters recolor ground drops, not inventory items.",
    tabs: ["🧙 Character", "🎨 Ground", "🎒 Inventory", "🏘️ Town", "🟡 Rares"],
    tap: "Tap for steps ▾",
    town: [
      [
        "1. Salvage",
        "Look for cyan borders, including on weapons. Check for upgrades first; otherwise take them to the Salvage Bench.",
      ],
      [
        "2. Identify",
        "Identify unidentified equipment before comparing its stats.",
      ],
      [
        "3. Sell and check vendors",
        "Sell unwanted gear. Check vendors when you level up. Use this search pattern if helpful.",
      ],
    ],
    copy: "📋 Copy vendor regex",
    copied: "✅ Copied!",
    failed: "❌ Copy failed",
    guide: "Interactive inventory guide",
    step: "Question",
    back: "← Back",
    reset: "Start over",
    ground:
      "On the ground: cyan = sockets/quality, including weapons. In inventory: inspect rarity, sockets and quality. Check for upgrades before salvaging.",
    choices: {
      start: "What kind of item is it?",
      currency: "Orb, gem, rune, jewel or key",
      equipment: "Weapon, armour or accessory",
      gold: "Gold",
      rarity: "What rarity is the item?",
      white: "⚪ Normal (white)",
      blue: "🔵 Magic (blue)",
      yellow: "🟡 Rare (yellow)",
      unique: "🟠 Unique",
      salvage: "Does it have sockets or quality?",
      yes: "Yes",
      no: "No",
      upgrade: "Is it an upgrade or useful for your character?",
      keep: "Yes, useful",
      discard: "No, not useful",
    },
    results: {
      stash: [
        "STASH",
        "Store it until you know how you want to use it. Uncut Gems can unlock or upgrade skills.",
      ],
      gold: [
        "PICK UP",
        "Gold is collected by walking over it. No vendoring needed.",
      ],
      salvage: [
        "SALVAGE",
        "If you do not need it as an upgrade, take it to the Salvage Bench.",
      ],
      keep: [
        "EQUIP OR STASH",
        "Check requirements, stats and resistances. Equip it if it helps your character; otherwise stash it.",
      ],
      vendor: [
        "SELL",
        "If it has no useful sockets or quality and you do not need it, sell it to a vendor.",
      ],
      unique: [
        "CHECK UNIQUE",
        "Read its special effects. Stash it if it could help another character; otherwise you can sell it.",
      ],
    },
    uniquePrompt: "Would you like to keep this unique for now or later?",
    uniqueYes: "Yes, keep",
    uniqueNo: "No, sell",
  },
};
let guideHistory = ["start"];
const $ = (id) => document.getElementById(id);
function render() {
  const t = copy[lang];
  document.documentElement.lang = lang;
  $("appTitle").textContent = t.title;
  $("appSub").textContent = t.sub;
  ["Es", "En"].forEach((x) =>
    $("btn" + x).classList.toggle("active", lang === x.toLowerCase()),
  );
  const tabIds = ["character", "colors", "inventory", "town", "rares"];
  ["Character", "Colors", "Inventory", "Town", "Rares"].forEach((name, i) => {
    const b = $("tab" + name);
    b.textContent = t.tabs[i];
    b.classList.toggle("active", tab === tabIds[i]);
    $("view" + name).classList.toggle("hidden", tab !== tabIds[i]);
  });
  syncBuildFromCharacter();
  renderCharacter();
  renderColors();
  renderTown();
  renderGuide();
  renderRareCheck();
}
function renderColors() {
  const open = [...document.querySelectorAll("#viewColors details")].map(
    (d, i) => (d.open ? i : -1),
  );
  $("viewColors").innerHTML = lootData
    .map((item, i) => {
      const [title, short, steps] = item[lang];
      return `<details class="loot-card" style="border-color:${item.border};background:${item.bg}" ${open.includes(i) ? "open" : ""}><summary><span class="pill-preview" style="background:${item.bg};color:${item.text};border:2px solid ${item.border}">${item.pill}</span>${item.border === "#00ffff" ? `<div class="rarity-examples"><span class="rarity-label" style="color:#ffffff">Normal Item</span><span class="rarity-label" style="color:#8888ff">Magic Item</span><span class="rarity-label" style="color:#ffff77">Rare Item</span></div>` : ""}<h2 class="card-title" style="color:${item.text}">${title}</h2><p class="card-short">${short}</p><span class="tap-hint">${copy[lang].tap}</span></summary><div class="card-steps">${steps}</div></details>`;
    })
    .join("");
}
function renderTown() {
  const t = copy[lang];
  $("viewTown").innerHTML = t.town
    .map(
      ([title, desc], i) =>
        `<article class="town-step"><h2>${title}</h2><p>${desc}</p>${i === 2 ? `<div class="regex-box">${regexString}</div><button type="button" class="copy-btn" id="copyBtn">${t.copy}</button>` : ""}</article>`,
    )
    .join("");
  $("copyBtn").addEventListener("click", copyRegex);
}
async function copyRegex() {
  const btn = $("copyBtn");
  try {
    await navigator.clipboard.writeText(regexString);
    btn.textContent = copy[lang].copied;
  } catch (e) {
    btn.textContent = copy[lang].failed;
  }
}
let inventoryRarity = "Rare",
  inventorySalvage = false,
  inventoryChecker = false;
let buildClass = "sorceress",
  buildSkill = "spark",
  buildDefence = "energyShield",
  buildSlot = "weapons";
// The Rares-tab build panel follows the active saved character (character.js).
function syncBuildFromCharacter() {
  const p = activeProfile();
  if (!p) return;
  buildClass = p.classId;
  buildSkill = p.skills.find((s) => s.role === "primary")?.id || buildSkill;
  buildDefence = p.defences[0] || buildDefence;
}
function renderGuide() {
  const t = copy[lang],
    c = t.choices,
    node = guideHistory.at(-1),
    es = lang === "es";
  let prompt = "",
    options = [],
    result = null;
  if (node === "start") {
    prompt = c.start;
    options = [
      ["currency", c.currency],
      ["rarity", c.equipment],
      ["goldResult", c.gold],
    ];
  } else if (node === "rarity") {
    prompt = c.rarity;
    options = [
      ["salvage", c.white],
      ["magicStats", c.blue],
      ["rareStats", c.yellow],
      ["uniqueQuestion", c.unique],
    ];
  } else if (node === "salvage") {
    prompt = c.salvage;
    options = [
      ["whiteKeep", c.yes],
      ["whiteKeep", c.no],
    ];
  } else if (node === "whiteKeep") {
    prompt = c.upgrade;
    options = [
      ["keepResult", c.keep],
      ["discardResult", c.discard],
    ];
  } else if (node === "magicStats" || node === "rareStats") {
    inventoryRarity = node === "magicStats" ? "Magic" : "Rare";
    prompt = es
      ? `¿Tiene al menos ${inventoryRarity === "Magic" ? 1 : 2} atributo${inventoryRarity === "Magic" ? "" : "s"} relevante${inventoryRarity === "Magic" ? "" : "s"}?`
      : `Does it have at least ${inventoryRarity === "Magic" ? 1 : 2} relevant modifier${inventoryRarity === "Magic" ? "" : "s"}?`;
    options = [
      [
        "chooseType",
        es
          ? "Seleccionar tipo de equipo y atributos"
          : "Choose equipment type and stats",
      ],
    ];
  } else if (node === "chooseType") {
    prompt = es
      ? "Selecciona el tipo de equipo y sus atributos relevantes."
      : "Choose the equipment type and relevant modifiers.";
  } else if (node === "checkRolls") {
    prompt = es
      ? "Ahora comprueba los valores reales de sus atributos."
      : "Now compare its actual modifier rolls.";
    options = [
      [
        "launchChecker",
        es ? "Abrir comparador de tiradas" : "Open roll checker",
      ],
    ];
  } else if (node === "uniqueQuestion") {
    prompt = t.uniquePrompt;
    options = [
      ["keepResult", t.uniqueYes],
      ["uniqueResult", t.uniqueNo],
    ];
  } else if (node === "currency") result = t.results.stash;
  else if (node === "goldResult") result = t.results.gold;
  else if (node === "keepResult") result = t.results.keep;
  else if (node === "uniqueResult") result = t.results.unique;
  else if (node === "discardResult")
    result = guideHistory.includes("salvage")
      ? t.results.salvage
      : t.results.vendor;
  const body = result
    ? `<div class="result" role="status"><h3>${result[0]}</h3><p>${result[1]}</p></div>`
    : `<h2>${prompt}</h2><div class="choices">${options.map(([next, label]) => `<button class="choice" type="button" data-next="${next}">${label}</button>`).join("")}</div>`;
  $("viewInventory").innerHTML =
    `<div class="guide-panel"><div class="progress">${t.guide} · ${t.step} ${guideHistory.length}</div><p class="note">${t.ground}</p>${body}${node === "chooseType" ? renderInventoryStatPicker() : ""}<div class="actions"><button class="secondary" type="button" id="guideBack" ${guideHistory.length === 1 ? "disabled" : ""}>${t.back}</button><button class="primary" type="button" id="guideReset">${t.reset}</button></div></div>`;
  $("viewInventory")
    .querySelectorAll("[data-next]")
    .forEach((btn) =>
      btn.addEventListener("click", () => {
        const next = btn.dataset.next;
        if (next === "launchChecker") {
          inventoryChecker = true;
          rareRarity = inventoryRarity;
          tab = "rares";
          render();
          return;
        }
        guideHistory.push(next);
        renderGuide();
      }),
    );
  if (node === "chooseType") bindInventoryStatPicker();
  $("guideBack").addEventListener("click", () => {
    if (guideHistory.length > 1) guideHistory.pop();
    renderGuide();
  });
  $("guideReset").addEventListener("click", () => {
    guideHistory = ["start"];
    inventoryChecker = false;
    renderGuide();
  });
}

function renderInventoryStatPicker() {
  const es = lang === "es",
    items = rareItemData.filter(
      (x) => x.category === rareCategory && x.level <= rareLevel,
    ),
    availableItems = items.length
      ? items
      : rareItemData.filter((x) => x.category === rareCategory);
  const stats = rareOptions(),
    needed = inventoryRarity === "Magic" ? 1 : 2;
  const selected = stats.filter((x) => rareSelected.has(x));
  return `<div class="rare-controls"><label>${es ? "Tipo de equipo" : "Equipment type"}<select id="invType">${rareCategories.map((x) => `<option value="${x}" ${rareCategory === x ? "selected" : ""}>${rareI18n[lang].cat[x]}</option>`).join("")}</select></label><label>${es ? "Base del objeto" : "Item base"}<select id="invBase"><option value="">${es ? "Lista general" : "General checklist"}</option>${availableItems.map((x) => `<option value="${x.name}" ${rareItemName === x.name ? "selected" : ""}>${x.name}</option>`).join("")}</select></label><label>${es ? "Nivel de referencia" : "Reference level"}<input id="invLevel" type="number" min="1" max="100" value="${rareLevel}"></label></div><p class="note">${es ? "Marca solo los atributos que aparecen realmente en el objeto." : "Check only the modifiers actually present on the item."}</p><div class="stat-checks">${stats.map((x, i) => `<label class="stat-check"><input type="checkbox" data-invstat="${i}" ${rareSelected.has(x) ? "checked" : ""}><span>${x}</span></label>`).join("")}</div><div class="rare-result" aria-live="polite"><strong>${selected.length}/${needed}</strong> ${es ? "atributos relevantes" : "relevant modifiers"}</div><button type="button" class="primary" id="invContinue" ${selected.length < needed ? "disabled" : ""}>${es ? "Comprobar tiradas →" : "Check actual rolls →"}</button>${selected.length < needed ? `<p class="note">${es ? "No alcanza el mínimo: compara igualmente si sospechas que es valioso, o véndelo/desguázalo si no lo necesitas." : "Below the target: still review if potentially valuable, otherwise sell or salvage if unwanted."}</p>` : ""}`;
}
function bindInventoryStatPicker() {
  $("invType").addEventListener("change", (e) => {
    rareCategory = e.target.value;
    rareItemName = "";
    rareSelected.clear();
    rareRolls = {};
    renderGuide();
  });
  $("invBase").addEventListener("change", (e) => {
    rareItemName = e.target.value;
    rareSelected.clear();
    rareRolls = {};
    renderGuide();
  });
  $("invLevel").addEventListener("change", (e) => {
    rareLevel = Math.max(1, Math.min(100, Number(e.target.value) || 1));
    rareItemName = "";
    rareSelected.clear();
    rareRolls = {};
    renderGuide();
  });
  const stats = rareOptions();
  $("viewInventory")
    .querySelectorAll("[data-invstat]")
    .forEach((input) =>
      input.addEventListener("change", () => {
        const stat = stats[Number(input.dataset.invstat)];
        if (input.checked) rareSelected.add(stat);
        else {
          rareSelected.delete(stat);
          delete rareRolls[stat];
        }
        renderGuide();
      }),
    );
  const button = $("invContinue");
  if (button)
    button.addEventListener("click", () => {
      inventoryChecker = true;
      rareRarity = inventoryRarity;
      tab = "rares";
      render();
    });
}
// Data imported from the attached script.js recommendedStats entries.
const getArmorRecommendedStats = (armorType, level) => {
  const resistanceTiers = {
    1: { min: 6, max: 10 },
    12: { min: 11, max: 15 },
    24: { min: 16, max: 20 },
    36: { min: 21, max: 25 },
    48: { min: 26, max: 30 },
    60: { min: 31, max: 35 },
    71: { min: 36, max: 40 },
    82: { min: 41, max: 45 },
  };

  const chaosResTiers = {
    16: { min: 4, max: 7 },
    30: { min: 8, max: 11 },
    44: { min: 12, max: 15 },
    56: { min: 16, max: 19 },
    68: { min: 20, max: 23 },
    81: { min: 24, max: 27 },
  };

  const movementSpeedTiers = {
    1: "10%",
    16: "15%",
    33: "20%",
    46: "25%",
    65: "30%",
    82: "35%",
  };

  const lifeTiers = {
    helmets: [
      { level: 1, min: 10, max: 19 },
      { level: 6, min: 20, max: 29 },
      { level: 16, min: 30, max: 39 },
      { level: 24, min: 40, max: 59 },
      { level: 33, min: 60, max: 69 },
      { level: 38, min: 70, max: 84 },
      { level: 46, min: 85, max: 99 },
      { level: 54, min: 100, max: 119 },
      { level: 60, min: 120, max: 149 },
      { level: 65, min: 150, max: 174 },
    ],
    gloves: [
      { level: 1, min: 10, max: 19 },
      { level: 6, min: 20, max: 29 },
      { level: 16, min: 30, max: 39 },
      { level: 24, min: 40, max: 59 },
      { level: 33, min: 60, max: 69 },
      { level: 38, min: 70, max: 84 },
      { level: 46, min: 85, max: 99 },
      { level: 54, min: 100, max: 119 },
      { level: 60, min: 120, max: 149 },
      { level: 65, min: 150, max: 174 },
    ],
    chests: [
      { level: 1, min: 10, max: 19 },
      { level: 6, min: 20, max: 29 },
      { level: 16, min: 30, max: 39 },
      { level: 24, min: 40, max: 59 },
      { level: 33, min: 60, max: 69 },
      { level: 38, min: 70, max: 84 },
      { level: 46, min: 85, max: 99 },
      { level: 54, min: 100, max: 119 },
      { level: 60, min: 120, max: 149 },
      { level: 65, min: 150, max: 174 },
      { level: 70, min: 175, max: 189 },
      { level: 75, min: 190, max: 199 },
      { level: 80, min: 200, max: 214 },
    ],
    boots: [
      { level: 1, min: 10, max: 19 },
      { level: 6, min: 20, max: 29 },
      { level: 16, min: 30, max: 39 },
      { level: 24, min: 40, max: 59 },
      { level: 33, min: 60, max: 69 },
      { level: 38, min: 70, max: 84 },
      { level: 46, min: 85, max: 99 },
      { level: 54, min: 100, max: 119 },
      { level: 60, min: 120, max: 149 },
    ],
  };

  const getMaxResistanceTier = (level) => {
    const tierLevels = Object.keys(resistanceTiers)
      .map(Number)
      .sort((a, b) => a - b);
    let maxTier = resistanceTiers[1];
    for (let t of tierLevels) {
      if (t <= level) maxTier = resistanceTiers[t];
      else break;
    }
    return maxTier;
  };

  const getMaxChaosTier = (level) => {
    const tierLevels = Object.keys(chaosResTiers)
      .map(Number)
      .sort((a, b) => a - b);
    let maxTier = null;
    for (let t of tierLevels) {
      if (t <= level) maxTier = chaosResTiers[t];
      else break;
    }
    return maxTier;
  };

  const getMaxMovementSpeedTier = (level) => {
    const tierLevels = Object.keys(movementSpeedTiers)
      .map(Number)
      .sort((a, b) => a - b);
    let maxTier = movementSpeedTiers[1];
    for (let t of tierLevels) {
      if (t <= level) maxTier = movementSpeedTiers[t];
      else break;
    }
    return maxTier;
  };

  const getLifeRange = (armorType, level) => {
    const scaling = lifeTiers[armorType] || [];
    let range = scaling[0];
    for (let r of scaling) {
      if (r.level <= level) range = r;
      else break;
    }
    return `${range.min}-${range.max}`;
  };

  const resTier = getMaxResistanceTier(level);
  const result = {};

  if (armorType === "boots") {
    result["Life"] = getLifeRange("boots", level);
    result["Movement Speed"] = getMaxMovementSpeedTier(level);
    result["Cold Resistance"] = `${resTier.min}-${resTier.max}`;
    result["Fire Resistance"] = `${resTier.min}-${resTier.max}`;
    result["Lightning Resistance"] = `${resTier.min}-${resTier.max}`;
    const chaosTier = getMaxChaosTier(level);
    if (chaosTier) {
      result["Chaos Resistance"] = `${chaosTier.min}-${chaosTier.max}`;
    }
  } else if (armorType === "chests") {
    result["Life"] = getLifeRange("chests", level);
    result["Cold Resistance"] = `${resTier.min}-${resTier.max}`;
    result["Fire Resistance"] = `${resTier.min}-${resTier.max}`;
    result["Lightning Resistance"] = `${resTier.min}-${resTier.max}`;
    const chaosTier = getMaxChaosTier(level);
    if (chaosTier) {
      result["Chaos Resistance"] = `${chaosTier.min}-${chaosTier.max}`;
    }
  } else if (armorType === "gloves") {
    result["Life"] = getLifeRange("gloves", level);
    result["Cold Resistance"] = `${resTier.min}-${resTier.max}`;
    result["Fire Resistance"] = `${resTier.min}-${resTier.max}`;
    result["Lightning Resistance"] = `${resTier.min}-${resTier.max}`;
    const chaosTier = getMaxChaosTier(level);
    if (chaosTier) {
      result["Chaos Resistance"] = `${chaosTier.min}-${chaosTier.max}`;
    }
  } else if (armorType === "helmets") {
    result["Life"] = getLifeRange("helmets", level);
    result["Cold Resistance"] = `${resTier.min}-${resTier.max}`;
    result["Fire Resistance"] = `${resTier.min}-${resTier.max}`;
    result["Lightning Resistance"] = `${resTier.min}-${resTier.max}`;
    const chaosTier = getMaxChaosTier(level);
    if (chaosTier) {
      result["Chaos Resistance"] = `${chaosTier.min}-${chaosTier.max}`;
    }
  }

  return result;
};

const getWeaponRecommendedStats = (weaponType, level) => {
  const recommendedRanges = {
    bombardier: {
      "Physical Damage": (level) => ({
        min: Math.floor(10 + level * 0.8),
        max: Math.floor(20 + level * 1.2),
      }),
      "Fire Damage": (level) => ({
        min: Math.floor(5 + level * 0.5),
        max: Math.floor(12 + level * 0.8),
      }),
      "Cold Damage": (level) => ({
        min: Math.floor(5 + level * 0.5),
        max: Math.floor(12 + level * 0.8),
      }),
      "Lightning Damage": (level) => ({
        min: Math.floor(2 + level * 0.3),
        max: Math.floor(8 + level * 0.6),
      }),
    },
    crossbow: {
      "Physical Damage": (level) => ({
        min: Math.floor(8 + level * 0.7),
        max: Math.floor(18 + level * 1.1),
      }),
      "Fire Damage": (level) => ({
        min: Math.floor(4 + level * 0.4),
        max: Math.floor(10 + level * 0.7),
      }),
      "Cold Damage": (level) => ({
        min: Math.floor(4 + level * 0.4),
        max: Math.floor(10 + level * 0.7),
      }),
      "Lightning Damage": (level) => ({
        min: Math.floor(1 + level * 0.2),
        max: Math.floor(6 + level * 0.5),
      }),
    },
    sword: {
      "% Increased Physical Damage": (level) => ({
        min: Math.floor(15 + level * 0.5),
        max: Math.floor(25 + level * 0.7),
      }),
      "Adds Physical Damage": (level) => ({
        min: Math.floor(8 + level * 0.6),
        max: Math.floor(18 + level * 1.0),
      }),
      "Attack Speed": (level) => ({
        min: Math.floor(4 + level * 0.2),
        max: Math.floor(8 + level * 0.3),
      }),
      "+Level to Melee Skills": (level) => ({
        min: 1,
        max: Math.floor(2 + Math.floor(level / 10)),
      }),
    },
    quiver: {
      "+# to Damage": (level) => ({
        min: Math.floor(5 + level * 0.4),
        max: Math.floor(12 + level * 0.7),
      }),
      "+Accuracy Rating": (level) => ({
        min: Math.floor(11 + level * 2),
        max: Math.floor(32 + level * 3.5),
      }),
    },
  };

  const ranges = recommendedRanges[weaponType] || {};
  const result = {};

  Object.entries(ranges).forEach(([stat, fn]) => {
    const range = fn(level);
    if (stat.includes("Physical Damage") || stat.includes("Attack Speed")) {
      result[stat] = stat.includes("%")
        ? `${range.min}%-${range.max}%`
        : `(${range.min}—${range.max})`;
    } else if (stat === "+Level to Melee Skills") {
      result[stat] = `+${range.min}—${range.max}`;
    } else if (stat.includes("Accuracy")) {
      result[stat] = `+(${range.min}—${range.max})`;
    } else if (stat.includes("Damage")) {
      result[stat] = `+(${range.min}—${range.max})`;
    } else {
      result[stat] = `Adds (${range.min}—${range.max})`;
    }
  });

  return result;
};

const rareItemData = [
  {
    name: "Ringmail Gauntlets",
    category: "gloves",
    level: 6,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Layered Gauntlets",
    category: "gloves",
    level: 16,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Doubled Gauntlets",
    category: "gloves",
    level: 33,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Plate Gauntlets",
    category: "gloves",
    level: 45,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Burnished Gauntlets",
    category: "gloves",
    level: 52,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Ancient Gauntlets",
    category: "gloves",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Ornate Gauntlets",
    category: "gloves",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Grand Manchettes",
    category: "gloves",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Ironmail Gauntlets",
    category: "gloves",
    level: 45,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Captain Gauntlets",
    category: "gloves",
    level: 51,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Steelmail Gauntlets",
    category: "gloves",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Zealot Gauntlets",
    category: "gloves",
    level: 59,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Commander Gauntlets",
    category: "gloves",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Cultist Gauntlets",
    category: "gloves",
    level: 75,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Blacksteel Gauntlets",
    category: "gloves",
    level: 80,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Ringmail Gauntlets",
    category: "gloves",
    level: 6,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Layered Gauntlets",
    category: "gloves",
    level: 16,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Doubled Gauntlets",
    category: "gloves",
    level: 33,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Plate Gauntlets",
    category: "gloves",
    level: 45,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Grand Manchettes",
    category: "gloves",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Zealot Gauntlets",
    category: "gloves",
    level: 59,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Steelmail Gauntlets",
    category: "gloves",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Commander Gauntlets",
    category: "gloves",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Cultist Gauntlets",
    category: "gloves",
    level: 75,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Blacksteel Gauntlets",
    category: "gloves",
    level: 80,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Ringmail Gauntlets",
    category: "gloves",
    level: 38,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Layered Gauntlets",
    category: "gloves",
    level: 38,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Doubled Gauntlets",
    category: "gloves",
    level: 55,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Plate Gauntlets",
    category: "gloves",
    level: 55,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Burnished Gauntlets",
    category: "gloves",
    level: 52,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Grand Manchettes",
    category: "gloves",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Brimmed Helm",
    category: "helmets",
    level: 5,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Guarded Helm",
    category: "helmets",
    level: 11,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Visored Helm",
    category: "helmets",
    level: 18,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Cowled Helm",
    category: "helmets",
    level: 26,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Shielded Helm",
    category: "helmets",
    level: 33,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Closed Helm",
    category: "helmets",
    level: 45,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Decorated Helm",
    category: "helmets",
    level: 52,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Nomad Helm",
    category: "helmets",
    level: 45,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Engraved Helm",
    category: "helmets",
    level: 48,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Soldier Helm",
    category: "helmets",
    level: 51,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Cabaliat Helm",
    category: "helmets",
    level: 54,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Gallant Helm",
    category: "helmets",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Ancient Visor",
    category: "helmets",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Warded Helm",
    category: "helmets",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Cryptic Helm",
    category: "helmets",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Champion Helm",
    category: "helmets",
    level: 75,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Gladiatorial Helm",
    category: "helmets",
    level: 80,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Brimmed Helm",
    category: "helmets",
    level: 5,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Guarded Helm",
    category: "helmets",
    level: 11,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Visored Helm",
    category: "helmets",
    level: 16,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Cowled Helm",
    category: "helmets",
    level: 28,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Shielded Helm",
    category: "helmets",
    level: 33,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Closed Helm",
    category: "helmets",
    level: 45,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Cabaliat Helm",
    category: "helmets",
    level: 54,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Warded Helm",
    category: "helmets",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Cryptic Helm",
    category: "helmets",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Champion Helm",
    category: "helmets",
    level: 75,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Gladiatorial Helm",
    category: "helmets",
    level: 80,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Armoured Cap",
    category: "helmets",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Brimmed Helm",
    category: "helmets",
    level: 38,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Cowled Helm",
    category: "helmets",
    level: 40,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Decorated Helm",
    category: "helmets",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Shielded Helm",
    category: "helmets",
    level: 55,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Ancient Visor",
    category: "helmets",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Mail Sabatons",
    category: "boots",
    level: 6,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Braced Sabatons",
    category: "boots",
    level: 16,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Stacked Sabatons",
    category: "boots",
    level: 33,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Covered Sabatons",
    category: "boots",
    level: 45,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Riedle Sabatons",
    category: "boots",
    level: 52,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Bold Sabatons",
    category: "boots",
    level: 65,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Soldiering Sabatons",
    category: "boots",
    level: 45,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Goldwork Sabatons",
    category: "boots",
    level: 51,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Bastion Sabatons",
    category: "boots",
    level: 59,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Veteran Sabatons",
    category: "boots",
    level: 65,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Noble Sabatons",
    category: "boots",
    level: 70,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Fortress Sabatons",
    category: "boots",
    level: 75,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Blacksteel Sabatons",
    category: "boots",
    level: 80,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Grand Cuisses",
    category: "boots",
    level: 65,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Mail Sabatons",
    category: "boots",
    level: 6,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Braced Sabatons",
    category: "boots",
    level: 16,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Stacked Sabatons",
    category: "boots",
    level: 33,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Covered Sabatons",
    category: "boots",
    level: 45,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Bastion Sabatons",
    category: "boots",
    level: 59,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Veteran Sabatons",
    category: "boots",
    level: 65,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Noble Sabatons",
    category: "boots",
    level: 70,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Fortress Sabatons",
    category: "boots",
    level: 75,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Blacksteel Sabatons",
    category: "boots",
    level: 80,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Mail Sabatons",
    category: "boots",
    level: 38,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Braced Sabatons",
    category: "boots",
    level: 38,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Stacked Sabatons",
    category: "boots",
    level: 40,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Covered Sabatons",
    category: "boots",
    level: 55,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Grand Cuisses",
    category: "boots",
    level: 65,
    stats: [
      "Life",
      "Movement Speed",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Chain Mail",
    category: "chests",
    level: 1,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Rogue Armour",
    category: "chests",
    level: 5,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Vagabond Armour",
    category: "chests",
    level: 11,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Cloaked Mail",
    category: "chests",
    level: 26,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Scale Mail",
    category: "chests",
    level: 37,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Ancestral Mail",
    category: "chests",
    level: 50,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Gladiator Armour",
    category: "chests",
    level: 58,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Ring Mail",
    category: "chests",
    level: 45,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Scoundrel Armour",
    category: "chests",
    level: 48,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Warfarer Armour",
    category: "chests",
    level: 51,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Trailblazer Armour",
    category: "chests",
    level: 59,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Dastard Armour",
    category: "chests",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Shrouded Mail",
    category: "chests",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Shrouded Mail (Cold)",
    category: "chests",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Shrouded Mail (Lightning)",
    category: "chests",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Death Mail",
    category: "chests",
    level: 75,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Thane Mail",
    category: "chests",
    level: 80,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Chain Mail",
    category: "chests",
    level: 1,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Rogue Armour",
    category: "chests",
    level: 11,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Vagabond Armour",
    category: "chests",
    level: 16,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Cloaked Mail",
    category: "chests",
    level: 26,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Explorer Armour",
    category: "chests",
    level: 33,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Scale Mail",
    category: "chests",
    level: 37,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Ancestral Mail",
    category: "chests",
    level: 50,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Slayer Armour",
    category: "chests",
    level: 73,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Sacrificial Regalia",
    category: "chests",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Sacrificial Regalia (Corruption)",
    category: "chests",
    level: 72,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Martyred Mail",
    category: "chests",
    level: 54,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Trailblazer Armour",
    category: "chests",
    level: 59,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Dastard Armour",
    category: "chests",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Shrouded Mail",
    category: "chests",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Shrouded Mail (Cold)",
    category: "chests",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Shrouded Mail (Lightning)",
    category: "chests",
    level: 70,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Death Mail",
    category: "chests",
    level: 75,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runeforged Thane Mail",
    category: "chests",
    level: 80,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Chain Mail",
    category: "chests",
    level: 38,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Rogue Armour",
    category: "chests",
    level: 38,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Vagabond Armour",
    category: "chests",
    level: 38,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Cloaked Mail",
    category: "chests",
    level: 40,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Explorer Armour",
    category: "chests",
    level: 55,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Scale Mail",
    category: "chests",
    level: 55,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Ancestral Mail",
    category: "chests",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Heroic Armour",
    category: "chests",
    level: 55,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Grand Regalia",
    category: "chests",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Runemastered Sacrificial Regalia",
    category: "chests",
    level: 65,
    stats: [
      "Life",
      "Cold Resistance",
      "Fire Resistance",
      "Lightning Resistance",
      "Chaos Resistance",
    ],
  },
  {
    name: "Bombardier Crossbow",
    category: "weapons",
    level: 1,
    stats: [
      "Physical Damage",
      "Fire Damage",
      "Cold Damage",
      "Lightning Damage",
    ],
  },
  {
    name: "Crossbow",
    category: "weapons",
    level: 1,
    stats: [
      "Physical Damage",
      "Fire Damage",
      "Cold Damage",
      "Lightning Damage",
    ],
  },
  {
    name: "Two-Handed Sword",
    category: "weapons",
    level: 1,
    stats: [
      "% Increased Physical Damage",
      "Adds Physical Damage",
      "Attack Speed",
      "+Level to Melee Skills",
    ],
  },
  {
    name: "Quiver",
    category: "weapons",
    level: 1,
    stats: ["+# to Damage", "+Accuracy Rating"],
  },
];
const rareCategories = ["helmets", "gloves", "chests", "boots", "weapons"];
let rareCategory = "helmets",
  rareItemName = "",
  rareSelected = new Set(),
  rareLevel = 20,
  rareRarity = "Rare",
  rareRolls = {};
const rareI18n = {
  es: {
    heading: "¿Vale la pena este objeto?",
    intro:
      "Selecciona la rareza, el tipo de equipo y los atributos que aparecen en el objeto.",
    type: "Tipo de equipo",
    rarity: "Rareza",
    item: "Base del objeto (opcional)",
    level: "Nivel de referencia",
    any: "Lista general de atributos",
    stats: "Marca los atributos presentes:",
    review: "REVISAR / COMPARAR",
    sell: "POCOS ATRIBUTOS ÚTILES",
    reset: "Limpiar selección",
    note: "Alcanzar el mínimo de atributos significa revisar el objeto, no que sea automáticamente mejor. Compara valores, resistencias, requisitos y tu equipo actual. El nivel mostrado es una referencia; no determina los modificadores reales.",
    count: "atributos relevantes seleccionados",
    ranges: "Valores máximos de referencia según el nivel del objeto",
    rangeNote:
      "Estos rangos proceden de tu script original. Son estimaciones/tablas de referencia, NO una lista verificada de todos los modificadores posibles; algunos atributos no tienen rango disponible.",
    cat: {
      helmets: "Cascos",
      gloves: "Guantes",
      chests: "Pechos",
      boots: "Botas",
      weapons: "Armas",
    },
  },
  en: {
    heading: "Is this item worth keeping?",
    intro:
      "Choose rarity, item type and useful modifiers actually present on the item.",
    type: "Equipment type",
    rarity: "Rarity",
    item: "Item base (optional)",
    level: "Reference level",
    any: "General stat checklist",
    stats: "Check the stats present:",
    review: "REVIEW / COMPARE",
    sell: "FEW RELEVANT STATS",
    reset: "Clear selections",
    note: "Meeting the modifier threshold means inspect the item, not an automatic upgrade. Compare values, resistances, requirements, and your current gear. The displayed level is only a reference, not the item’s actual modifier level.",
    count: "relevant stats selected",
    ranges: "Maximum reference values at item level",
    rangeNote:
      "Ranges are taken from your original script. These are reference estimates/tables, NOT verified exhaustive affix ranges; some stats have no range available.",
    cat: {
      helmets: "Helmets",
      gloves: "Gloves",
      chests: "Body armour",
      boots: "Boots",
      weapons: "Weapons",
    },
  },
};
function rareOptions() {
  const specific = rareItemData.find(
    (x) => x.name === rareItemName && x.category === rareCategory,
  );
  if (specific) return specific.stats;
  const matches = rareItemData.filter((x) => x.category === rareCategory);
  return [...new Set(matches.flatMap((x) => x.stats))];
}
// Compare a roll only against a numeric reference interval from the original data.
function parseRollRange(value) {
  if (typeof value !== "string") return null;
  const m = value
    .trim()
    .match(/^(-?\d+(?:\.\d+)?)\s*[-–]\s*(-?\d+(?:\.\d+)?)\s*%?$/);
  if (!m) return null;
  const min = Number(m[1]),
    max = Number(m[2]);
  return Number.isFinite(min) && Number.isFinite(max) && max >= 0
    ? { min: 0, max }
    : null;
}
function rollRating(roll, range) {
  if (!range) return null;
  const pct =
    range.max === 0
      ? roll === 0
        ? 100
        : 0
      : Math.round((100 * roll) / range.max);
  return {
    pct: Math.max(0, Math.min(100, pct)),
    outside: roll < 0 || roll > range.max,
  };
}
function renderBuildPanel() {
  const spanish = lang === "es";
  const engine = window.PoeRecommendationEngine;
  if (!engine) return "";

  const recommendations = engine.getRecommendations(
    buildSkill,
    buildClass,
    buildDefence,
    buildSlot,
    lang,
  );
  const classes = [
    ["sorceress", spanish ? "Hechicera" : "Sorceress"],
    ["warrior", spanish ? "Guerrero" : "Warrior"],
    ["ranger", spanish ? "Cazadora" : "Ranger"],
    ["monk", spanish ? "Monje" : "Monk"],
    ["mercenary", spanish ? "Mercenario" : "Mercenary"],
    ["witch", spanish ? "Bruja" : "Witch"],
    ["huntress", spanish ? "Cazadora" : "Huntress"],
    ["druid", spanish ? "Druida" : "Druid"],
  ];
  const defences = [
    ["energyShield", spanish ? "Escudo de energía" : "Energy Shield"],
    ["evasion", spanish ? "Evasión" : "Evasion"],
    ["armour", spanish ? "Armadura" : "Armour"],
  ];
  const slots = [
    ["weapons", spanish ? "Arma" : "Weapon"],
    ["helmets", spanish ? "Casco" : "Helmet"],
    ["gloves", spanish ? "Guantes" : "Gloves"],
    ["chests", spanish ? "Pecho" : "Body armour"],
    ["boots", spanish ? "Botas" : "Boots"],
    ["rings", spanish ? "Anillo" : "Ring"],
  ];

  return `<section class="build-panel"><h3>${spanish ? "Recomendación del build" : "Build recommendation"}</h3><div class="rare-controls"><label>${spanish ? "Clase" : "Class"}<select id="buildClass">${classes.map(([value, label]) => `<option value="${value}" ${value === buildClass ? "selected" : ""}>${label}</option>`).join("")}</select></label><label>${spanish ? "Habilidad principal" : "Primary skill"}<select id="buildSkill">${[...new Set([buildSkill, ...engine.getSuggestedSkills(buildClass)])].filter((id) => engine.skillData[id]).map((id) => `<option value="${id}" ${id === buildSkill ? "selected" : ""}>${engine.skillData[id].name.en}</option>`).join("")}</select></label><label>${spanish ? "Defensa preferida" : "Defence preference"}<select id="buildDefence">${defences.map(([value, label]) => `<option value="${value}" ${value === buildDefence ? "selected" : ""}>${label}</option>`).join("")}</select></label><label>${spanish ? "Tipo de equipo" : "Equipment slot"}<select id="buildSlot">${slots.map(([value, label]) => `<option value="${value}" ${value === buildSlot ? "selected" : ""}>${label}</option>`).join("")}</select></label></div><div class="build-recommendations">${recommendations.map((modifier) => `<article class="build-modifier ${modifier.status}"><span class="build-status">${spanish ? { keep: "CONSERVAR", consider: "CONSIDERAR", ignore: "IGNORAR" }[modifier.status] : modifier.status.toUpperCase()}</span><strong>${modifier.name}</strong><p>${modifier.reason}</p></article>`).join("")}</div></section>`;
}
function bindBuildPanel() {
  const engine = window.PoeRecommendationEngine;
  if (!engine) return;

  $("buildClass")?.addEventListener("change", (event) => {
    buildClass = event.target.value;
    const defaults = engine.classDefaults[buildClass];
    if (defaults?.length === 1) buildDefence = defaults[0];
    renderRareCheck();
  });
  $("buildSkill")?.addEventListener("change", (event) => {
    buildSkill = event.target.value;
    renderRareCheck();
  });
  $("buildDefence")?.addEventListener("change", (event) => {
    buildDefence = event.target.value;
    renderRareCheck();
  });
  $("buildSlot")?.addEventListener("change", (event) => {
    buildSlot = event.target.value;
    renderRareCheck();
  });
}
function renderRareCheck() {
  const t = rareI18n[lang],
    group = rareItemData.filter(
      (x) => x.category === rareCategory && x.level <= rareLevel,
    );
  const all = rareItemData.filter((x) => x.category === rareCategory),
    candidates = group.length ? group : all;
  const available = rareOptions();
  rareSelected = new Set(
    [...rareSelected].filter((x) => available.includes(x)),
  );
  const needed = rareRarity === "Magic" ? 1 : 2,
    referenceLevel = rareLevel;
  let ranges = {};
  try {
    if (["helmets", "gloves", "chests", "boots"].includes(rareCategory))
      ranges = getArmorRecommendedStats(rareCategory, referenceLevel) || {};
    else if (rareItemName) {
      const wt = rareItemName.includes("Bombardier")
        ? "bombardier"
        : rareItemName.includes("Crossbow")
          ? "crossbow"
          : rareItemName.includes("Sword")
            ? "sword"
            : rareItemName === "Quiver"
              ? "quiver"
              : null;
      if (wt) ranges = getWeaponRecommendedStats(wt, referenceLevel) || {};
    }
  } catch (error) {
    console.warn("Range unavailable", error);
  }
  const spanish = lang === "es";
  const count = rareSelected.size;
  const options = available
    .map((stat, i) => {
      const checked = rareSelected.has(stat),
        rangeText = ranges[stat] || "",
        range = parseRollRange(rangeText),
        shownRange = range
          ? `0-${range.max}${String(rangeText).trim().endsWith("%") ? "%" : ""}`
          : rangeText;
      const raw = rareRolls[stat] ?? "",
        roll = raw === "" ? null : Number(raw);
      const valid = roll !== null && Number.isFinite(roll) && roll >= 0;
      const rating = checked && valid ? rollRating(roll, range) : null;
      const result = rating
        ? rating.outside
          ? spanish
            ? "Fuera del rango de referencia"
            : "Outside reference range"
          : `${rating.pct}% ${spanish ? "del rango" : "of range"}`
        : "";
      return `<div class="stat-row"><label class="stat-check"><input type="checkbox" data-stat="${i}" ${checked ? "checked" : ""}><span>${stat}${rangeText ? ` <small class="range-value">(${shownRange})</small>` : ""}</span></label>${checked ? `<label class="roll-field">${spanish ? "Valor real" : "Actual roll"}<input type="number" min="0" step="any" data-roll="${i}" value="${raw}" placeholder="${spanish ? "Introduce valor" : "Enter value"}"></label><div class="roll-feedback" aria-live="polite">${result || (range ? (spanish ? "Introduce el valor para comparar" : "Enter a roll to compare") : spanish ? "Sin rango numérico disponible" : "No numeric range available")}</div>${rating && !rating.outside ? `<div class="roll-track"><span style="width:${rating.pct}%"></span></div>` : ""}` : ""}</div>`;
    })
    .join("");
  const scored = [...rareSelected]
    .map((stat) => {
      const range = parseRollRange(ranges[stat]);
      const raw = rareRolls[stat];
      return raw !== undefined && raw !== "" && Number.isFinite(Number(raw))
        ? rollRating(Number(raw), range)
        : null;
    })
    .filter((x) => x && !x.outside);
  const qualifying = scored.filter((x) => x.pct >= 50).length;
  const assessed = scored.length;
  const decision =
    assessed < needed
      ? spanish
        ? "Introduce al menos " + needed + " tirada(s) válida(s)"
        : "Enter at least " + needed + " valid roll(s)"
      : qualifying >= needed
        ? spanish
          ? "✅ REVISAR / CONSERVAR PARA COMPARAR"
          : "✅ REVIEW / KEEP TO COMPARE"
        : spanish
          ? "🗑️ GARBO (según esta regla)"
          : "🗑️ GARBO (by this rule)";
  const avg = scored.length
    ? Math.round(scored.reduce((sum, x) => sum + x.pct, 0) / scored.length)
    : null;
  $("viewRares").innerHTML =
    `<div class="guide-panel"><h2>${t.heading}</h2><p>${t.intro}</p>${renderBuildPanel()}<div class="rare-controls"><label>${t.rarity}<select id="rareRarity"><option value="Magic" ${rareRarity === "Magic" ? "selected" : ""}>🔵 Magic</option><option value="Rare" ${rareRarity === "Rare" ? "selected" : ""}>🟡 Rare</option></select></label><label>${t.type}<select id="rareCategory">${rareCategories.map((x) => `<option value="${x}" ${x === rareCategory ? "selected" : ""}>${t.cat[x]}</option>`).join("")}</select></label><label>${t.level}<input id="rareLevel" type="number" min="1" max="100" value="${rareLevel}"></label><label>${t.item}<select id="rareItem"><option value="">${t.any}</option>${candidates.map((x) => `<option value="${x.name}" ${x.name === rareItemName ? "selected" : ""}>${x.name}</option>`).join("")}</select></label></div><h3>${t.stats}</h3><div class="stat-checks">${options}</div><div class="rare-result" role="status"><strong>${count}/${needed} · ${count >= needed ? t.review : t.sell}</strong><div>${count} ${t.count}</div><div><strong>${decision}</strong></div><div>${spanish ? "Tiradas comparadas" : "Rolls compared"}: ${scored.length}${avg === null ? "" : ` · ${spanish ? "Promedio del máximo" : "Average of maximum"}: ${avg}%`}</div></div><h3>${t.ranges} (${referenceLevel})</h3><div class="range-grid">${available.map((stat) => `<div><span>${stat}</span><strong>${parseRollRange(ranges[stat]) ? `0-${parseRollRange(ranges[stat]).max}${String(ranges[stat]).trim().endsWith("%") ? "%" : ""}` : ranges[stat] || "—"}</strong></div>`).join("")}</div>${inventoryChecker ? `<div class="actions"><button type="button" class="primary" id="returnInventory">${spanish ? "← Volver a inventario" : "← Back to inventory"}</button></div>` : ""}<p class="rare-note">${spanish ? "Regla provisional: al menos " + needed + " atributo(s) relevante(s) con tiradas de 50% o más del máximo de referencia. No es una valoración de mercado." : "Provisional rule: at least " + needed + " relevant stat(s) rolled at 50% or more of their reference maximum. Not a market valuation."}</p><p class="rare-note">${t.rangeNote}</p><p class="rare-note">${spanish ? "El porcentaje compara el valor real con el máximo de referencia (de 0 al máximo), no la calidad total del objeto. No se puntúan valores fuera del rango ni estadísticas sin rango." : "The percentage compares the actual roll to the maximum available reference value (0 to maximum), not overall item quality. Out-of-range values and stats without a numeric range are not scored."}</p><p class="rare-note">${t.note}</p><button type="button" id="rareReset" class="secondary">${t.reset}</button></div>`;
  if (inventoryChecker)
    $("returnInventory").addEventListener("click", () => {
      inventoryChecker = false;
      tab = "inventory";
      render();
    });
  bindBuildPanel();
  $("rareRarity").addEventListener("change", (e) => {
    rareRarity = e.target.value;
    rareSelected.clear();
    rareRolls = {};
    renderRareCheck();
  });
  $("rareCategory").addEventListener("change", (e) => {
    rareCategory = e.target.value;
    buildSlot =
      e.target.value === "helmets" ||
      e.target.value === "gloves" ||
      e.target.value === "chests" ||
      e.target.value === "boots"
        ? e.target.value
        : "weapons";
    rareItemName = "";
    rareSelected.clear();
    rareRolls = {};
    renderRareCheck();
  });
  $("rareLevel").addEventListener("change", (e) => {
    rareLevel = Math.max(1, Math.min(100, Number(e.target.value) || 1));
    rareItemName = "";
    renderRareCheck();
  });
  $("rareItem").addEventListener("change", (e) => {
    rareItemName = e.target.value;
    rareSelected.clear();
    rareRolls = {};
    renderRareCheck();
  });
  $("viewRares")
    .querySelectorAll("[data-stat]")
    .forEach((input) =>
      input.addEventListener("change", () => {
        const stat = available[Number(input.dataset.stat)];
        if (input.checked) rareSelected.add(stat);
        else {
          rareSelected.delete(stat);
          delete rareRolls[stat];
        }
        renderRareCheck();
      }),
    );
  $("viewRares")
    .querySelectorAll("[data-roll]")
    .forEach((input) =>
      input.addEventListener("change", () => {
        const stat = available[Number(input.dataset.roll)];
        rareRolls[stat] = input.value;
        renderRareCheck();
      }),
    );
  $("rareReset").addEventListener("click", () => {
    rareSelected.clear();
    rareRolls = {};
    renderRareCheck();
  });
}
$("btnEs").addEventListener("click", () => {
  lang = "es";
  render();
});
$("btnEn").addEventListener("click", () => {
  lang = "en";
  render();
});
[
  ["Character", "character"],
  ["Colors", "colors"],
  ["Inventory", "inventory"],
  ["Town", "town"],
  ["Rares", "rares"],
].forEach(([id, value]) =>
  $("tab" + id).addEventListener("click", () => {
    tab = value;
    render();
  }),
);
// First visit: start on the Character tab so the advice can be personal.
if (!hasCharacters()) tab = "character";
render();
