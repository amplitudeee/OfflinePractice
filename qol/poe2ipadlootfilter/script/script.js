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
      codeLabel: "Tu código",
      copyLink: "Copiar el enlace",
      copied: "Enlace copiado",
      share: "📤 Enviar el enlace",
      shareText: (who) => `Filtro de botín y búsqueda de tienda para ${who}`,
      codeTitle: "¿Tienes un código de tu móvil o tableta?",
      codeHelp: "Escríbelo aquí para abrir el filtro de botín y la búsqueda de tienda de ese personaje.",
      codeOpen: "Abrir",
      codeBad: "Ese código no es correcto. Revisa las letras e inténtalo otra vez.",
      fromPhone: (who) => `Desde tu móvil: ${who}. Descarga aquí su filtro y copia la búsqueda de tienda cuando estés en el pueblo.`,
      vendorTitle: "Búsqueda de tienda",
      fullApp: "Abrir la app completa",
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
      codeLabel: "Your code",
      copyLink: "Copy the link",
      copied: "Link copied",
      share: "📤 Send the link",
      shareText: (who) => `Loot filter and vendor search for ${who}`,
      codeTitle: "Have a code from your phone or tablet?",
      codeHelp: "Type it here to open that character's loot filter and vendor search.",
      codeOpen: "Open",
      codeBad: "That code doesn't look right. Check the letters and try again.",
      fromPhone: (who) => `From your phone: ${who}. Download its filter here, and copy the vendor search when you're in town.`,
      vendorTitle: "Vendor search",
      fullApp: "Open the full app",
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

// Phone or tablet? No single signal is reliable, so several are combined:
// the browser's own "mobile" flag (Chromium only), a mobile user agent, or a
// touch screen whose short side is at most 1024 px. The last one still works
// when the browser hides the others (Firefox in desktop-site mode, an iPad
// that reports a Mac), and leaves out touch-screen laptops. The player can
// switch if the guess is wrong (deviceOverride, not saved).
let deviceOverride = null; // null: guess | true: phone or tablet | false: PC
function onHandheld() {
  if (deviceOverride !== null) return deviceOverride;
  if (navigator.userAgentData?.mobile) return true;
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) return true;
  return navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) <= 1024;
}

// Loot filter: built in the browser for the active character
// (CharEngine.buildLootFilter). A link with ?c=<share code> opens a character
// on another device, such as the PC the game runs on: its filter and its
// vendor search, without saving it. Older ?filter=<weapon>&def=<a.b> links
// still open just the filter.
const linkProfile = (() => {
  try {
    const c = new URLSearchParams(location.search).get("c");
    return c ? CharEngine.profileFromShareCode(c) : null;
  } catch {
    return null;
  }
})();
const linkFilter = (() => {
  if (linkProfile) return CharEngine.filterOptions(linkProfile);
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
const prettyCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;
const shareLink = (code) => `${location.origin}${location.pathname}?c=${code}`;
const profileLabel = (p) =>
  `${className(p.classId)} · ${skillName(p.skills.find((s) => s.role === "primary")?.id)} · ${charI18n[lang].act(p.act || 1)}`;
function currentFilter() {
  if (linkProfile) return { options: linkFilter, name: className(linkProfile.classId) };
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
  const input = button.closest(".share-box").querySelector("input");
  const done = () => (button.textContent = copy[lang].filter.copied);
  navigator.clipboard?.writeText(input.value).then(done, () => input.select()) ?? input.select();
}
// Phones and tablets: the share sheet sends the link (AirDrop, Messages,
// Discord, email...) in one tap. Closing the sheet is not an error to show.
function shareFilterLink(button) {
  const box = button.closest(".share-box");
  navigator.share?.({ title: document.title, text: box.dataset.text, url: box.querySelector("input").value }).catch(() => {});
}
// The "open it on your PC" box for a character: its share code to type on the
// PC, and the same code as a link to copy or send. Shared with the wizard.
function filterLinkBox(p) {
  const f = copy[lang].filter;
  const code = CharEngine.shareCode(p);
  if (!code) return "";
  const share = navigator.share ? `<button type="button" class="secondary" data-action="filter-share">${f.share}</button>` : "";
  return `<div class="share-box" data-text="${escapeHtml(f.shareText(profileLabel(p)))}">
    <p class="share-code">${f.codeLabel}: <strong>${prettyCode(code)}</strong></p>
    <div class="filter-link"><input type="text" class="search" readonly value="${escapeHtml(shareLink(code))}" aria-label="${f.pcTitle}">${share}<button type="button" class="secondary" data-action="filter-copy">${f.copyLink}</button></div></div>`;
}
// "Have a code?": typing a share code on the PC opens that character.
// A ?c= link with a wrong code lands on the form with the error showing.
const linkCode = new URLSearchParams(location.search).get("c") || "";
let codeError = Boolean(linkCode) && !linkProfile;
let codeDraft = codeError ? linkCode : "";
function codeForm() {
  const f = copy[lang].filter;
  return `<form class="code-form" data-code-form><h3>${f.codeTitle}</h3><p class="hint">${f.codeHelp}</p>
    <div class="filter-link"><input type="text" name="code" class="search" value="${escapeHtml(codeDraft)}" placeholder="ABCD-EFG" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${f.codeTitle}"><button type="submit" class="secondary">${f.codeOpen}</button></div>
    ${codeError ? `<p class="result warn" role="alert">${f.codeBad}</p>` : ""}</form>`;
}
document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-code-form]");
  if (!form) return;
  event.preventDefault();
  codeDraft = form.elements.code.value;
  const p = CharEngine.profileFromShareCode(codeDraft);
  if (p) location.href = shareLink(CharEngine.shareCode(p));
  else {
    codeError = true;
    render();
  }
});
const filterInstallSteps = (o) => `<ol>${copy[lang].filter.install(CharEngine.filterFileName(o)).map((x) => `<li>${x}</li>`).join("")}</ol>`;
function filterPanel() {
  const f = copy[lang].filter;
  const cur = currentFilter();
  if (!cur) return `<div class="guide-panel filter-panel"><h2>${f.title}</h2><p>${f.noChar}</p></div>`;
  const o = cur.options;
  const w = CharEngine.filterWeaponClasses(o);
  const weapons = [...w.main, ...w.offhand].join(", ");
  const confirmed = !linkFilter && filterConfirmed(o) ? `<p class="hint">${f.confirmed}</p>` : "";
  const download = `<div class="actions"><button type="button" class="primary" data-action="filter-download">⬇ ${f.download}</button><span class="hint">${f.version(CharEngine.FILTER_VERSION)}</span></div>`;
  const rest = `<h3>${f.installTitle}</h3>${filterInstallSteps(o)}
    <h3>${f.updateTitle}</h3><p>${f.update}</p><p class="hint">${f.console}</p>`;
  // Opened from a share code (on the PC): the filter and the vendor search.
  if (linkProfile)
    return `<div class="guide-panel filter-panel"><h2>${f.title}</h2><p>${f.fromPhone(escapeHtml(profileLabel(linkProfile)))}</p>${download}
      <h3>${f.vendorTitle}</h3><div class="vendor-block"><p class="hint">${tt().steps.shop[1]}</p>${vendorBlock(linkProfile)}</div>
      ${rest}<p><a href="${location.pathname}">${f.fullApp}</a></p><p class="credit">${f.credit}</p></div>`;
  const head = `<div class="guide-panel filter-panel"><h2>${f.title}</h2><p>${f.intro(escapeHtml(cur.name), weapons, defenceLabel(o.defences))}</p>`;
  // An old ?filter= link: just the filter.
  if (linkFilter) return `${head}${download}${rest}<p class="credit">${f.credit}</p></div>`;
  // One path per device, as in the setup's filter step (onHandheld). Phone
  // or tablet: the code for the PC first, the PC steps folded away. PC: the
  // download, the steps and the "Have a code?" form.
  const c = charI18n[lang];
  const swap = `<p><button type="button" class="link-btn" data-action="filter-device">${onHandheld() ? c.filterOnPc : c.filterOnPhone}</button></p>`;
  if (onHandheld())
    return `${head}${confirmed}
      <h3>${c.filterGetTitle}</h3><p class="note">${c.filterCodeHelp}</p>${filterLinkBox(activeProfile())}
      <details class="filter-how"><summary>${c.filterHowPc}</summary>${filterInstallSteps(o)}<p class="hint">${f.console}</p></details>
      <details class="filter-how"><summary>${f.updateTitle}</summary><p>${f.update}</p><p class="hint">${f.version(CharEngine.FILTER_VERSION)}</p></details>
      ${swap}<p class="credit">${f.credit}</p></div>`;
  return `${head}${download}${confirmed}${rest}${codeForm()}${swap}<p class="credit">${f.credit}</p></div>`;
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
  if (el.dataset.action === "filter-share") shareFilterLink(el);
  if (el.dataset.action === "filter-device") {
    deviceOverride = !onHandheld();
    render();
  }
  if (el.dataset.action === "town-copy") copyVendorRegex(el);
});
loadUi();
render();
