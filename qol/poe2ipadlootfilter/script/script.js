"use strict";
let lang = "en",
  tab = "check"; // check | town | colors, or "character" (the character screen)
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
const copy = {
  es: {
    title: "PoE 2 — Guía Visual de Botín",
    sub: "El filtro colorea el botín en el suelo, no en el inventario.",
    tabs: ["🔍 Encontré un objeto", "🏘️ En el pueblo", "🎨 Colores del filtro"],
    tap: "Toca para ver los pasos ▾",
    filter: {
      title: "Consigue el filtro de botín",
      intro: "Este filtro colorea el botín en el suelo con los colores de abajo y oculta lo que no sirve. Está hecho para la campaña con Duelista y Hechicera: resalta espadas, varitas, bastones y focos.",
      other: "¿Juegas otra clase? Funciona igual, pero las armas de otro tipo solo se ven si son raras pequeñas o tienen huecos o calidad. Mantén Alt pulsado para ver lo oculto.",
      download: "Descargar el filtro",
      version: (v) => `Versión del filtro: ${v}`,
      installTitle: "Cómo instalarlo (PC)",
      install: [
        "Descarga el filtro en el PC donde juegas.",
        "Mueve el archivo a Documentos › My Games › Path of Exile 2.",
        "En el juego: Esc › Opciones › Juego › Filtro de objetos, y elige d-s-campaign.",
        "Compruébalo: los montones de oro pequeños desaparecen. Mantén Alt para ver lo oculto.",
      ],
      updateTitle: "Cómo actualizarlo",
      update: "Si la versión de arriba cambió desde que lo descargaste, descárgalo otra vez y reemplaza el archivo viejo. En el juego, pulsa el botón de recargar junto al filtro.",
      console: "Los archivos de filtro solo funcionan en PC. En consola, añádelo como filtro en línea en pathofexile.com (Mi cuenta › Filtros de objetos).",
    },
  },
  en: {
    title: "PoE 2 — Visual Loot Guide",
    sub: "Loot filters recolor ground drops, not inventory items.",
    tabs: ["🔍 Found an item", "🏘️ In town", "🎨 Filter colours"],
    tap: "Tap for steps ▾",
    filter: {
      title: "Get the loot filter",
      intro: "This filter paints ground loot with the colours below and hides the junk. It's made for the campaign as Duelist or Sorceress: it highlights swords, wands, staves and foci.",
      other: "Playing another class? It still works, but other weapon types only show when they're small rares or have sockets or quality. Hold Alt to see hidden items.",
      download: "Download the filter",
      version: (v) => `Filter version: ${v}`,
      installTitle: "How to install it (PC)",
      install: [
        "Download the filter on the PC you play on.",
        "Move the file to Documents › My Games › Path of Exile 2.",
        "In game: Esc › Options › Game › Item Filter, and pick d-s-campaign.",
        "Check it works: small gold piles disappear. Hold Alt to see hidden items.",
      ],
      updateTitle: "How to update it",
      update: "If the version above changed since you downloaded it, download it again and replace the old file. In game, press the reload button next to the filter.",
      console: "Filter files only work on PC. On console, add it as an online filter at pathofexile.com (My Account › Item Filters).",
    },
  },
};
const $ = (id) => document.getElementById(id);

// The loot filter lives one folder up (qol/d-s-campaign.filter), so editing
// that one file and pushing updates the download. Its "# VERSION:" line is
// read here so players can tell when to download again.
const FILTER_URL = "../d-s-campaign.filter";
let filterVersion = null;
function loadFilterVersion() {
  fetch(FILTER_URL, { cache: "no-cache" })
    .then((res) => (res.ok ? res.text() : ""))
    .then((text) => {
      filterVersion = text.match(/^#\s*VERSION:\s*(.+)$/m)?.[1].trim() || null;
      if (filterVersion) renderColors();
    })
    .catch(() => {}); // opened from disk: no version, the download still works
}
const TAB_IDS = [["Check", "check"], ["Town", "town"], ["Colors", "colors"]];

// Remember the language and the last screen between visits.
const UI_KEY = "poe2-helper.ui";
function saveUi() {
  try {
    localStorage.setItem(UI_KEY, JSON.stringify({ lang, tab }));
  } catch {}
}
function loadUi() {
  try {
    const ui = JSON.parse(localStorage.getItem(UI_KEY) || "{}");
    if (ui.lang === "es" || ui.lang === "en") lang = ui.lang;
    if (["check", "town", "colors", "character"].includes(ui.tab)) tab = ui.tab;
  } catch {}
}
function render() {
  const t = copy[lang];
  document.documentElement.lang = lang;
  $("appTitle").textContent = t.title;
  $("appSub").textContent = t.sub;
  ["Es", "En"].forEach((x) =>
    $("btn" + x).classList.toggle("active", lang === x.toLowerCase()),
  );
  // No character yet, or the setup wizard is open: show only the character
  // screen. The advice is wrong without a character, so nothing else is reachable.
  const setupOnly = !hasCharacters() || Boolean(wizard);
  const shown = setupOnly ? "character" : tab;
  $("tabs").classList.toggle("hidden", setupOnly);
  TAB_IDS.forEach(([name, id], i) => {
    const b = $("tab" + name);
    b.textContent = t.tabs[i];
    b.classList.toggle("active", shown === id);
    b.setAttribute("aria-selected", String(shown === id));
  });
  [["Character", "character"], ...TAB_IDS].forEach(([name, id]) => $("view" + name).classList.toggle("hidden", shown !== id));
  saveUi();
  renderCharacter();
  renderColors();
  renderTown();
  renderItemCheck();
}
function renderColors() {
  const open = [...document.querySelectorAll("#viewColors details.loot-card")].map(
    (d, i) => (d.open ? i : -1),
  );
  const f = copy[lang].filter;
  const panel = `<div class="guide-panel filter-panel"><h2>${f.title}</h2><p>${f.intro}</p>
    <div class="actions"><a class="primary filter-download" href="${FILTER_URL}" download="d-s-campaign.filter">⬇ ${f.download}</a>${filterVersion ? `<span class="hint">${escapeHtml(f.version(filterVersion))}</span>` : ""}</div>
    <p class="hint">${f.other}</p>
    <h3>${f.installTitle}</h3><ol>${f.install.map((x) => `<li>${x}</li>`).join("")}</ol>
    <h3>${f.updateTitle}</h3><p>${f.update}</p><p class="hint">${f.console}</p></div>`;
  $("viewColors").innerHTML = panel + lootData
    .map((item, i) => {
      const [title, short, steps] = item[lang];
      return `<details class="loot-card" style="border-color:${item.border};background:${item.bg}" ${open.includes(i) ? "open" : ""}><summary><span class="pill-preview" style="background:${item.bg};color:${item.text};border:2px solid ${item.border}">${item.pill}</span>${item.border === "#00ffff" ? `<div class="rarity-examples"><span class="rarity-label" style="color:#ffffff">Normal Item</span><span class="rarity-label" style="color:#8888ff">Magic Item</span><span class="rarity-label" style="color:#ffff77">Rare Item</span></div>` : ""}<h2 class="card-title" style="color:${item.text}">${title}</h2><p class="card-short">${short}</p><span class="tap-hint">${copy[lang].tap}</span></summary><div class="card-steps">${steps}</div></details>`;
    })
    .join("");
}
$("btnEs").addEventListener("click", () => {
  lang = "es";
  render();
});
$("btnEn").addEventListener("click", () => {
  lang = "en";
  render();
});
TAB_IDS.forEach(([name, id]) =>
  $("tab" + name).addEventListener("click", () => {
    tab = id;
    render();
    window.scrollTo({ top: 0 });
  }),
);
loadUi();
render();
loadFilterVersion();
