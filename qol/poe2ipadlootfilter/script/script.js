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
    tabs: ["🧙 Personaje", "🎨 Suelo", "🏘️ Pueblo", "🔍 Revisar objeto"],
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
  },
  en: {
    title: "PoE 2 — Visual Loot Guide",
    sub: "Loot filters recolor ground drops, not inventory items.",
    tabs: ["🧙 Character", "🎨 Ground", "🏘️ Town", "🔍 Check item"],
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
  },
};
const $ = (id) => document.getElementById(id);
function render() {
  const t = copy[lang];
  document.documentElement.lang = lang;
  $("appTitle").textContent = t.title;
  $("appSub").textContent = t.sub;
  ["Es", "En"].forEach((x) =>
    $("btn" + x).classList.toggle("active", lang === x.toLowerCase()),
  );
  const tabIds = ["character", "colors", "town", "check"];
  ["Character", "Colors", "Town", "Check"].forEach((name, i) => {
    const b = $("tab" + name);
    b.textContent = t.tabs[i];
    b.classList.toggle("active", tab === tabIds[i]);
    $("view" + name).classList.toggle("hidden", tab !== tabIds[i]);
  });
  renderCharacter();
  renderColors();
  renderTown();
  renderItemCheck();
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
  ["Town", "town"],
  ["Check", "check"],
].forEach(([id, value]) =>
  $("tab" + id).addEventListener("click", () => {
    tab = value;
    render();
  }),
);
// First visit: start on the Character tab so the advice can be personal.
if (!hasCharacters()) tab = "character";
render();
