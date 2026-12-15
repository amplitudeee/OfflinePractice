"use strict";
let lang = "en",
  tab = "town"; // town | colors, or "character" (the character screen). The item check is step 2 of town.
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
    pill: "Magic Item",
    es: [
      "Equipo Mágico Para Ti",
      "Arma de tu tipo, armadura con tu defensa, anillo, amuleto o cinturón.",
      "Revísalo en el paso 2 de la visita al pueblo. Conserva mejoras y vende lo demás.",
    ],
    en: [
      "Magic Gear For You",
      "Your weapon type, armour with your defence, or a ring, amulet or belt.",
      "Check it in step 2 of your town visit. Keep upgrades, sell the rest.",
    ],
  },
  {
    border: "#ffa500",
    bg: "#261808",
    text: "#ffff77",
    pill: "Rare Item",
    es: [
      "Equipo Raro Para Ti",
      "Arma de tu tipo o armadura con tu defensa.",
      "Comprueba si es una mejora en el paso 2 de la visita al pueblo. Si no la necesitas, véndela.",
    ],
    en: [
      "Rare Gear For You",
      "Your weapon type or armour with your defence.",
      "Check if it's an upgrade in step 2 of your town visit. Sell it if not.",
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
    border: "#b478ff",
    bg: "#190f28",
    text: "#ffffff",
    pill: "Greater Life Flask",
    es: [
      "Frasco o Charm",
      "Frascos de vida y maná que aún son una mejora, y charms.",
      "Recógelo y cambia tu frasco si este es más grande.",
    ],
    en: [
      "Flask or Charm",
      "Life and mana flasks that are still an upgrade, and charms.",
      "Pick it up and swap your flask if this one is bigger.",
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
    tabs: ["🏘️ En el pueblo", "🎨 Filtro de botín"],
    tap: "Toca para ver los pasos ▾",
    filter: {
      title: "Tu filtro de botín",
      intro: (who, weapons, defs) => `Hecho para ${who}: resalta ${weapons}, armaduras de ${defs}, frascos, charms, runas, moneda y joyería. Oculta todo lo demás.`,
      noChar: "Crea un personaje primero: el filtro se adapta a su arma y su defensa.",
      download: "Descargar el filtro",
      version: (v) => `Versión del filtro: ${v}`,
      pcTitle: "¿Juegas en un PC?",
      pcHelp: "Tus personajes se guardan solo en este dispositivo. Abre este enlace en el PC donde juegas: abre este mismo filtro, listo para descargar.",
      copyLink: "Copiar el enlace",
      copied: "Enlace copiado",
      installTitle: "Cómo instalarlo (PC)",
      install: (file) => [
        `Descarga el filtro en el PC donde juegas. Se llama ${file}.`,
        "En el juego: Esc › Opciones › Juego › Filtro de objetos. Pulsa el botón de carpeta que hay al lado: abre la carpeta correcta (normalmente Documentos › My Games › Path of Exile 2, o dentro de OneDrive).",
        "Mueve el archivo descargado a esa carpeta, no a una carpeta dentro de ella.",
        `Pulsa el botón de recargar junto a Filtro de objetos y elige ${file.replace(/\.filter$/, "")}.`,
        "Compruébalo: los montones de oro pequeños desaparecen. Mantén Alt para ver lo oculto.",
      ],
      updateTitle: "Cuándo descargarlo otra vez",
      update: "Cuando cambie la versión de arriba, o cuando cambies de arma o de tipo de defensa. Reemplaza el archivo viejo y pulsa recargar en el juego. Cada personaje con otra arma o defensa tiene su propio archivo: elige el suyo en el juego al cambiar de personaje.",
      confirmed: "✓ Confirmaste que este filtro está instalado.",
      console: "Los archivos de filtro solo funcionan en PC. En consola, añádelo como filtro en línea en pathofexile.com (Mi cuenta › Filtros de objetos).",
      credit: "Basado en un filtro hecho a mano para Duelista y Hechicera; los pasos de frascos y los nombres de clases siguen el filtro de PoE 2 de NeverSink.",
    },
  },
  en: {
    title: "PoE 2 — Visual Loot Guide",
    sub: "Loot filters recolor ground drops, not inventory items.",
    tabs: ["🏘️ In town", "🎨 Loot filter"],
    tap: "Tap for steps ▾",
    filter: {
      title: "Your loot filter",
      intro: (who, weapons, defs) => `Made for ${who}: highlights ${weapons}, armour with ${defs}, flasks, charms, runes, currency and jewellery. Everything else is hidden.`,
      noChar: "Create a character first: the filter fits its weapon and defence.",
      download: "Download the filter",
      version: (v) => `Filter version: ${v}`,
      pcTitle: "Playing on a PC?",
      pcHelp: "Your characters are saved on this device only. Open this link on the PC you play on: it opens this same filter, ready to download.",
      copyLink: "Copy the link",
      copied: "Link copied",
      installTitle: "How to install it (PC)",
      install: (file) => [
        `Download the filter on the PC you play on. It's called ${file}.`,
        "In game: Esc › Options › Game › Item Filter. Press the folder button next to it: it opens the right folder (usually Documents › My Games › Path of Exile 2, or inside OneDrive).",
        "Move the downloaded file into that folder, not into a folder inside it.",
        `Press the reload button next to Item Filter, then pick ${file.replace(/\.filter$/, "")}.`,
        "Check it works: small gold piles disappear. Hold Alt to see hidden items.",
      ],
      updateTitle: "When to download it again",
      update: "When the version above changes, or when you change weapon or defence type. Replace the old file, then press reload in game. A character with another weapon or defence has its own file: pick it in game when you switch characters.",
      confirmed: "✓ You confirmed this filter is installed.",
      console: "Filter files only work on PC. On console, add it as an online filter at pathofexile.com (My Account › Item Filters).",
      credit: "Built on a hand-made Duelist & Sorceress filter; flask steps and class names follow NeverSink's PoE 2 filter.",
    },
  },
};
const $ = (id) => document.getElementById(id);

// Loot filter: built in the browser for the active character
// (CharEngine.buildLootFilter). A link with ?filter=<weapon>&def=<a.b>
// opens just the filter on another device, such as the PC the game runs on.
const linkFilter = (() => {
  try {
    const q = new URLSearchParams(location.search);
    const weapon = q.get("filter");
    if (!weapon || CharEngine.equipmentRules.weaponTypes[weapon] !== "weapon") return null;
    const defences = (q.get("def") || "").split(".").filter((d) => d in CharEngine.defenceNames);
    const o = { weapon, defences: defences.length ? defences : ["armour"], spiritSceptre: q.get("spirit") === "1" };
    // A picked off-hand (shield kind, focus, sceptre, twoHanded) travels too.
    const off = q.get("off");
    if (off && (off in CharEngine.shieldNames || ["focus", "sceptre", "twoHanded"].includes(off))) o.offhand = off;
    return o;
  } catch {
    return null;
  }
})();
function filterLink(o) {
  const q = new URLSearchParams({ filter: o.weapon, def: o.defences.join(".") });
  if (o.spiritSceptre) q.set("spirit", "1");
  if (o.offhand) q.set("off", o.offhand);
  return `${location.origin}${location.pathname}?${q}`;
}
function currentFilter() {
  if (linkFilter) return { options: linkFilter, name: weaponName(linkFilter.weapon) };
  const p = activeProfile();
  return p ? { options: CharEngine.filterOptions(p), name: p.name || className(p.classId) } : null;
}
// Shared by the Loot filter tab and the setup wizard's filter step.
function downloadFilter(f = currentFilter()) {
  if (!f) return;
  const text = CharEngine.buildLootFilter(f.options, f.name);
  const url = URL.createObjectURL(new Blob([text], { type: "application/octet-stream" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = CharEngine.filterFileName(f.options);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
// Copy the "open on your PC" link next to the button (falls back to selecting it).
function copyFilterLink(button) {
  const input = button.parentElement.querySelector("input");
  const done = () => (button.textContent = copy[lang].filter.copied);
  navigator.clipboard?.writeText(input.value).then(done, () => input.select()) ?? input.select();
}
// The PC link box and the install steps, shared with the wizard's filter step.
function filterLinkBox(o) {
  const f = copy[lang].filter;
  return `<div class="filter-link"><input type="text" class="search" readonly value="${escapeHtml(filterLink(o))}" aria-label="${f.pcTitle}"><button type="button" class="secondary" data-action="filter-copy">${f.copyLink}</button></div>`;
}
const filterInstallSteps = (o) => `<ol>${copy[lang].filter.install(CharEngine.filterFileName(o)).map((x) => `<li>${x}</li>`).join("")}</ol>`;
function filterPanel() {
  const f = copy[lang].filter;
  const cur = currentFilter();
  if (!cur) return `<div class="guide-panel filter-panel"><h2>${f.title}</h2><p>${f.noChar}</p></div>`;
  const o = cur.options;
  const w = CharEngine.filterWeaponClasses(o);
  const weapons = [...w.main, ...w.offhand].join(", ");
  const confirmed = !linkFilter && filterConfirmed(o) ? `<p class="hint">${f.confirmed}</p>` : "";
  return `<div class="guide-panel filter-panel"><h2>${f.title}</h2><p>${f.intro(escapeHtml(cur.name), weapons, defenceLabel(o.defences))}</p>
    <div class="actions"><button type="button" class="primary" data-action="filter-download">⬇ ${f.download}</button><span class="hint">${f.version(CharEngine.FILTER_VERSION)}</span></div>${confirmed}
    ${linkFilter ? "" : `<h3>${f.pcTitle}</h3><p class="hint">${f.pcHelp}</p>${filterLinkBox(o)}`}
    <h3>${f.installTitle}</h3>${filterInstallSteps(o)}
    <h3>${f.updateTitle}</h3><p>${f.update}</p><p class="hint">${f.console}</p><p class="credit">${f.credit}</p></div>`;
}
const TAB_IDS = [["Town", "town"], ["Colors", "colors"]];

// Remember the language and the last screen between visits.
const UI_KEY = "poe2-helper.ui";
function saveUi() {
  try {
    localStorage.setItem(UI_KEY, JSON.stringify({ lang, tab, townStep }));
  } catch {}
}
function loadUi() {
  try {
    const ui = JSON.parse(localStorage.getItem(UI_KEY) || "{}");
    if (ui.lang === "es" || ui.lang === "en") lang = ui.lang;
    if (["town", "colors", "character"].includes(ui.tab)) tab = ui.tab;
    if (Number.isInteger(ui.townStep) && TOWN_STEPS[ui.townStep]) townStep = ui.townStep;
    if (ui.tab === "check") openItemCheck(); // saved before Found an item moved into the town visit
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
  // Opened from a filter link: only the filter, no character needed.
  const setupOnly = !linkFilter && (!hasCharacters() || Boolean(wizard));
  const shown = linkFilter ? "colors" : setupOnly ? "character" : tab;
  $("tabs").classList.toggle("hidden", setupOnly || Boolean(linkFilter));
  TAB_IDS.forEach(([name, id], i) => {
    const b = $("tab" + name);
    b.textContent = t.tabs[i];
    b.classList.toggle("active", shown === id);
    b.setAttribute("aria-selected", String(shown === id));
  });
  [["Character", "character"], ...TAB_IDS].forEach(([name, id]) => $("view" + name).classList.toggle("hidden", shown !== id));
  // Step 2 of the town visit shows the item check under it.
  const checking = shown === "town" && TOWN_STEPS[townStep] === "evaluate";
  $("viewCheck").classList.toggle("hidden", !checking);
  $("townFooter").classList.toggle("hidden", !checking);
  if (!linkFilter) saveUi();
  renderCharacter();
  $("charCard").classList.toggle("hidden", Boolean(linkFilter));
  renderColors();
  renderTown();
  renderItemCheck();
}
function renderColors() {
  const open = [...document.querySelectorAll("#viewColors details.loot-card")].map(
    (d, i) => (d.open ? i : -1),
  );
  const panel = filterPanel();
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
$("viewColors").addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  if (el.dataset.action === "filter-download") downloadFilter();
  if (el.dataset.action === "filter-copy") copyFilterLink(el);
});
loadUi();
render();
