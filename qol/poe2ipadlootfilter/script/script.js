"use strict";
let tab = "town"; // town | colors, or "character" (the character screen). The item check is step 2 of town.
const lootData = [
  {
    border: "#ff3232",
    bg: "#2d0000",
    text: "#ff5a5a",
    pill: "★ Bloodvial",
    words: [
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
    words: [
      "Unique Item",
      "Unique item with special effects.",
      "Check it in step 2 of your town visit. Never sell a unique to a vendor before checking its market value.",
    ],
  },
  {
    border: "#00ff64",
    bg: "#0f190f",
    text: "#ffffff",
    pill: "▲ Normal Sword",
    words: [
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
    words: [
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
    words: [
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
    words: [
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
    words: [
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
    words: [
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
    words: [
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
    words: [
      "Gold",
      "Large gold pile with low visual priority.",
      "Walk over it to collect.",
    ],
  },
];
const copy = {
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
    copyCode: "Copy code",
    copyLink: "Copy the link",
    codeCopied: "Code copied",
    copied: "Link copied",
    share: "📤 Send the link",
    shareText: (who) => `Loot filter and vendor search for ${who}`,
    codeTitle: "Have a code from your phone or tablet?",
    codeHelp: "Type it here to bring that character to this device, with its loot filter and vendor search.",
    codeOpen: "Open",
    codeBad: "That code doesn't look right. Check the letters and try again.",
    fromCode: (who) => `Character from a transfer code: ${who}. Set up its loot filter, then continue to keep this character on this device.`,
    vendorTitle: "Vendor search",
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
    // The loot filter setup page: five sections, in order (filterSetupPage).
    whatTitle: "1. What is a loot filter?",
    what: "A loot filter changes how items look on the ground. It colours the drops worth picking up and hides the junk, so you don't stop for every item, your bag fills with useful loot and the campaign goes faster. This site then tells you what to do with each item in town.",
    howTitle: "2. How to install it",
    howDevice: "Loot filters only work in the PC game. On a phone or tablet: send the file to your PC with Share file (section 3), or type your transfer code (section 4) on this site on your PC and download it there. Then, on the PC:",
    getTitle: "3. Download or share the filter",
    shareFile: "📤 Share file",
    shareHelp: "Sends the filter file itself through email, Discord or a messaging app, for example to yourself on the PC.",
    fileLine: (file, v) => `File: ${file} · version ${v}`,
    transferTitle: "4. Your character transfer code",
    transferHelp: "Type this code on this site on another device, such as your PC, to bring this character there without setting it up again. The link does the same.",
    continueTitle: "5. Continue to In Town",
    choiceDone: "I've downloaded or shared the filter.",
    choiceSkip: "Skip it for now: I'll set it up later from the Loot filter tab.",
    choiceHelp: "The site can't see your game, so it only remembers what you pick here. You can come back to this page any time from the Loot filter tab or your character.",
    continue: "Continue to In Town",
    credit: "Built on a hand-made Duelist & Sorceress filter; flask steps and class names follow NeverSink's PoE 2 filter.",
  },
};
const $ = (id) => document.getElementById(id);

// Loot filter: built in the browser for the active character
// (CharEngine.buildLootFilter). A link with ?c=<share code> opens a character
// on another device, such as the PC the game runs on: its filter and its
// vendor search, without saving it. Older ?filter=<weapon>&def=<a.b> links
// still open just the filter.
let linkProfile = (() => {
  try {
    const c = new URLSearchParams(location.search).get("c");
    return c ? CharEngine.profileFromShareCode(c) : null;
  } catch {
    return null;
  }
})();
let linkFilter = (() => {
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
  `${className(p.classId)} · ${skillName(p.skills.find((s) => s.role === "primary")?.id)} · ${charI18n.act(p.act || 1)}`;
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
// Copy the code or the link next to the button (falls back to selecting it).
function copyFilterLink(button) {
  const input = button.closest(".filter-link").querySelector("input");
  const done = () => (button.textContent = input.dataset.link ? copy.filter.copied : copy.filter.codeCopied);
  navigator.clipboard?.writeText(input.value).then(done, () => input.select()) ?? input.select();
}
// Phones and tablets: the share sheet sends the link (AirDrop, Messages,
// Discord, email...) in one tap. Closing the sheet is not an error to show.
function shareFilterLink(button) {
  const box = button.closest(".share-box");
  navigator.share?.({ title: document.title, text: box.dataset.text, url: box.querySelector("input[data-link]").value }).catch(() => {});
}
// The filter file itself, for the share sheet (Web Share API with files).
const filterFor = (p) => ({ options: CharEngine.filterOptions(p), name: p.name || className(p.classId) });
const filterFile = (f) =>
  new File([CharEngine.buildLootFilter(f.options, f.name)], CharEngine.filterFileName(f.options), { type: "text/plain" });
// Only where the browser can share this file; the download stays the fallback.
function canShareFile(f) {
  try {
    return Boolean(navigator.share && navigator.canShare?.({ files: [filterFile(f)] }));
  } catch {
    return false;
  }
}
function shareFilterFile(f) {
  if (!f) return;
  try {
    navigator.share({ files: [filterFile(f)], title: CharEngine.filterFileName(f.options) }).catch(() => {});
  } catch {}
}
// The "open it on your PC" box for a character: its share code to type on the
// PC, and the same code as a link to copy or send. Shared with the wizard.
function filterLinkBox(p) {
  const f = copy.filter;
  const code = CharEngine.shareCode(p);
  if (!code) return "";
  const share = navigator.share ? `<button type="button" class="secondary" data-action="filter-share">${f.share}</button>` : "";
  return `<div class="share-box" data-text="${escapeHtml(f.shareText(profileLabel(p)))}">
    <div class="filter-link"><input type="text" class="search share-code" readonly value="${prettyCode(code)}" aria-label="${f.codeLabel}"><button type="button" class="secondary" data-action="filter-copy">${f.copyCode}</button></div>
    <div class="filter-link"><input type="text" class="search" readonly data-link="1" value="${escapeHtml(shareLink(code))}" aria-label="${f.pcTitle}">${share}<button type="button" class="secondary" data-action="filter-copy">${f.copyLink}</button></div></div>`;
}
// "Have a code?": typing a share code on the PC opens that character.
// A ?c= link with a wrong code lands on the form with the error showing.
const linkCode = new URLSearchParams(location.search).get("c") || "";
let codeError = Boolean(linkCode) && !linkProfile;
let codeDraft = codeError ? linkCode : "";
function codeForm() {
  const f = copy.filter;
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
const filterInstallSteps = (o) => `<ol>${copy.filter.install(CharEngine.filterFileName(o)).map((x) => `<li>${x}</li>`).join("")}</ol>`;
// The loot filter setup page for a character, in five sections: what a
// filter is, how to install it (phone or PC), download or share the file,
// the transfer code, and (`finish`, when given) the way on to In Town. Used
// by setup step 6, by the page a transfer code opens, and by the Loot filter tab.
function filterSetupPage(p, finish = "") {
  const f = copy.filter;
  const file = filterFor(p);
  const o = file.options;
  const w = CharEngine.filterWeaponClasses(o);
  const share = canShareFile(file) ? `<button type="button" class="secondary big" data-action="filter-share-file">${f.shareFile}</button>` : "";
  return `<section class="filter-section"><h3>${f.whatTitle}</h3><p>${f.what}</p>
      <p class="note">${f.intro(escapeHtml(file.name), [...w.main, ...w.offhand].join(", "), defenceLabel(o.defences))}</p></section>
    <section class="filter-section"><h3>${f.howTitle}</h3><p class="note">${f.howDevice}</p>${filterInstallSteps(o)}<p class="hint">${f.console}</p></section>
    <section class="filter-section"><h3>${f.getTitle}</h3>
      <div class="actions"><button type="button" class="primary big" data-action="filter-download">⬇ ${f.download}</button>${share}</div>
      <p class="hint">${f.fileLine(CharEngine.filterFileName(o), CharEngine.FILTER_VERSION)}</p>${share ? `<p class="hint">${f.shareHelp}</p>` : ""}</section>
    <section class="filter-section"><h3>${f.transferTitle}</h3><p class="note">${f.transferHelp}</p>${filterLinkBox(p)}</section>
    ${finish}`;
}
// Section 5: downloaded or shared, or skipped on purpose; one must be picked
// before going on. `already`: this filter was confirmed before, so it comes
// ticked and locked. `button`: the Continue button, when it sits here.
function filterFinish(choice, already, button = "") {
  const f = copy.filter;
  const pick = already ? "done" : choice;
  const radio = (value, label) =>
    `<label class="confirm-row"><input type="radio" name="filterChoice" value="${value}" ${pick === value ? "checked" : ""} ${already ? "disabled" : ""}><span>${label}</span></label>`;
  return `<section class="filter-section"><h3>${f.continueTitle}</h3>
    ${already ? `<p class="town-done" role="status">${charI18n.filterAlready}</p>` : ""}
    ${radio("done", f.choiceDone)}${radio("skip", f.choiceSkip)}<p class="hint">${f.choiceHelp}</p>${button}</section>`;
}
// A transfer code opened on this device: section 5's pick (null until made).
let importChoice = null;
// Continue on the transfer code page: keep the character on this device (or
// switch to it, when the same code is already saved here) and open In Town.
function importLinkProfile() {
  const code = CharEngine.shareCode(linkProfile);
  const existing = charState.profiles.find((x) => CharEngine.shareCode(x) === code);
  const p = existing || { ...linkProfile, id: `${linkProfile.classId}-${Date.now().toString(36)}`, name: className(linkProfile.classId) };
  persist(existing ? CharStore.setActive(charState, existing.id) : CharStore.upsertProfile(charState, p));
  if (importChoice === "done") confirmFilter(CharEngine.filterOptions(p));
  linkProfile = null;
  linkFilter = null;
  codeError = false;
  codeDraft = "";
  importChoice = null;
  try {
    history.replaceState(null, "", location.pathname);
  } catch {}
  tab = "town";
  townStep = townStartStep(p);
  townDone = false;
}
function filterPanel() {
  const f = copy.filter;
  // Opened from a transfer code: the setup page, then on to In Town.
  if (linkProfile) {
    const already = filterConfirmed(CharEngine.filterOptions(linkProfile));
    const button = `<div class="actions"><button type="button" class="primary" data-action="import-continue" ${already || importChoice ? "" : "disabled"}>${f.continue}</button></div>`;
    return `<div class="guide-panel filter-panel"><h2>${charI18n.filterTitle}</h2><p>${f.fromCode(escapeHtml(profileLabel(linkProfile)))}</p>
      ${filterSetupPage(linkProfile, filterFinish(importChoice, already, button))}
      <details class="filter-how"><summary>${f.vendorTitle}</summary><div class="vendor-block"><p class="hint">${tt().steps.shop[1]}</p>${vendorBlock(linkProfile)}</div></details>
      <p class="credit">${f.credit}</p></div>`;
  }
  const cur = currentFilter();
  if (!cur) return `<div class="guide-panel filter-panel"><h2>${f.title}</h2><p>${f.noChar}</p></div>`;
  const o = cur.options;
  const download = `<div class="actions"><button type="button" class="primary" data-action="filter-download">⬇ ${f.download}</button><span class="hint">${f.version(CharEngine.FILTER_VERSION)}</span></div>`;
  // An old ?filter= link: just the filter.
  if (linkFilter)
    return `<div class="guide-panel filter-panel"><h2>${f.title}</h2>${download}<h3>${f.installTitle}</h3>${filterInstallSteps(o)}
      <h3>${f.updateTitle}</h3><p>${f.update}</p><p class="hint">${f.console}</p><p class="credit">${f.credit}</p></div>`;
  // The active character's setup page (no Continue: this is the tab itself).
  const confirmed = filterConfirmed(o) ? `<p class="hint">${f.confirmed}</p>` : "";
  return `<div class="guide-panel filter-panel"><h2>${f.title}</h2>${confirmed}${filterSetupPage(activeProfile())}
    <section class="filter-section"><h3>${f.updateTitle}</h3><p>${f.update}</p></section>
    ${codeForm()}<p class="credit">${f.credit}</p></div>`;
}
const TAB_IDS = [["Town", "town"], ["Colors", "colors"]];

// Remember the language and the last screen between visits.
const UI_KEY = "poe2-helper.ui";
function saveUi() {
  try {
    localStorage.setItem(UI_KEY, JSON.stringify({ tab, townStep }));
  } catch {}
}
function loadUi() {
  try {
    const ui = JSON.parse(localStorage.getItem(UI_KEY) || "{}");
    if (["town", "colors", "character"].includes(ui.tab)) tab = ui.tab;
    if (Number.isInteger(ui.townStep) && TOWN_STEPS[ui.townStep]) townStep = ui.townStep;
    // From act 2 a visit never reopens on "Identify": the Hooded One does it.
    if (townStep === 0) townStep = townStartStep(activeProfile());
    if (ui.tab === "check") openItemCheck(); // saved before Found an item moved into the town visit
  } catch {}
}
function render() {
  const t = copy;
  $("appTitle").textContent = t.title;
  $("appSub").textContent = t.sub;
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
      const [title, short, steps] = item.words;
      return `<details class="loot-card" style="border-color:${item.border};background:${item.bg}" ${open.includes(i) ? "open" : ""}><summary><span class="pill-preview" style="background:${item.bg};color:${item.text};border:2px solid ${item.border}">${item.pill}</span>${item.border === "#00ffff" ? `<div class="rarity-examples"><span class="rarity-label" style="color:#ffffff">Normal Item</span><span class="rarity-label" style="color:#8888ff">Magic Item</span><span class="rarity-label" style="color:#ffff77">Rare Item</span></div>` : ""}<h2 class="card-title" style="color:${item.text}">${title}</h2><p class="card-short">${short}</p><span class="tap-hint">${copy.tap}</span></summary><div class="card-steps">${steps}</div></details>`;
    })
    .join("");
}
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
  if (el.disabled) return;
  if (el.dataset.action === "filter-download") downloadFilter();
  if (el.dataset.action === "filter-share-file") shareFilterFile(currentFilter());
  if (el.dataset.action === "filter-copy") copyFilterLink(el);
  if (el.dataset.action === "filter-share") shareFilterLink(el);
  if (el.dataset.action === "town-copy") copyVendorRegex(el);
  if (el.dataset.action === "import-continue" && linkProfile) {
    importLinkProfile();
    render();
    window.scrollTo({ top: 0 });
  }
});
// Section 5's pick on the transfer code page.
$("viewColors").addEventListener("change", (event) => {
  if (event.target.name !== "filterChoice" || !linkProfile) return;
  importChoice = event.target.value;
  const button = $("viewColors").querySelector('[data-action="import-continue"]');
  if (button) button.disabled = false;
});
loadUi();
render();
