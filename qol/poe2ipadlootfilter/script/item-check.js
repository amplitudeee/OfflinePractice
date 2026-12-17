"use strict";
/*
 * Found-an-item tab: one quick screen that judges a dropped item for the
 * active character. The player only taps. First "what did you find?":
 *   equipment → rarity → slot (→ weapon type / base defence) → stats
 *              (unique → slot → pick it from pictures)
 *   currency, gems, jewels, flasks, other → pick it from pictures → advice
 *   runes → pick it → where it helps
 * All rules live in data-model.js (getItemStats, evaluateItem,
 * evaluateUnique, evaluateRune, itemAdvice).
 *
 * Loaded after character.js (uses CharEngine, tr, escapeHtml, icon,
 * activeProfile, skillName, className, weaponName, defenceLabel) and before
 * script.js (uses tab, $, render only inside functions).
 */
const EMPTY_CHECK = { kind: null, pick: null, rarity: null, slot: null, weaponType: null, baseDefences: null, mods: [], market: [], version: null };
let checkItem = { ...EMPTY_CHECK };
let uniqueQuery = "";
let checkAllWeapons = false;
// The character the current answers belong to: a new or different active
// character starts the item check over.
let checkProfileId = null;

const CHECK_RARITIES = ["normal", "magic", "rare", "unique"];
// Runes come in tiers (Lesser, normal, Greater, Perfect) with the same effects
// and bigger numbers, so the picker shows one card per family: the plain
// tier when there is one. → [{ id, name, tiers }]
function runeFamilies() {
  const families = new Map();
  for (const r of CharEngine.itemData.runes) {
    const name = r.name.replace(/^(Lesser|Greater|Perfect) /, "");
    const family = families.get(name) || { name, runes: [] };
    family.runes.push(r);
    families.set(name, family);
  }
  return [...families.values()].map((f) => ({
    id: (f.runes.find((r) => r.name === f.name) || f.runes[0]).id,
    name: f.name,
    tiers: f.runes.length,
  }));
}
// Non-equipment kinds come from item-guide.js (currency, gems, jewels, runes…).
const guideCategory = (id) => CharEngine.itemGuide.categories.find((c) => c.id === id);
const CHECK_SLOTS = ["weapon", "offhand", "helmet", "chest", "gloves", "boots", "belt", "ring", "amulet"];
// Armour pieces and shields show their defence type on the base; a focus is
// always Energy Shield; quivers and jewellery have none.
const BASE_DEFENCE_SLOTS = ["helmet", "chest", "gloves", "boots"];

const checkI18n = {
  heading: "Is this item worth keeping?",
  noChar: "Create your character first, so the advice fits your class and skill.",
  toCharacter: "Create your character",
  kindTitle: "What did you find?",
  equipment: "Weapons, Armour, Jewellery",
  rarityTitle: "What colour is the item's name?",
  rarity: { normal: "Normal (white)", magic: "Magic (blue)", rare: "Rare (yellow)", unique: "Unique (orange)" },
  slotTitle: "What kind of item is it?",
  slots: {
    weapon: "Weapon", offhand: "Off-hand", helmet: "Helmet", chest: "Body armour", gloves: "Gloves",
    boots: "Boots", belt: "Belt", ring: "Ring", amulet: "Amulet",
  },
  weaponTitle: "Which weapon type?",
  offhandTitle: "Which off-hand?",
  yours: "Yours",
  best: "⭐ Best",
  viable: "✓ Works",
  spirit: "✦ Spirit",
  moreWeapons: "Other weapon types",
  baseTitle: "What defence does it have?",
  baseHelp: (d) => `Look at the base stats under the name. ★ is your defence (${d}); ✓ bases have it too, so keep them if the stats are good. Anything without it is a sell.`,
  statsTitle: "Tick the stats the item has",
  statsHelp: (skill) => `Only stats that matter for ${skill} on this slot. Ignore everything else on the item.`,
  noStats: "Nothing that can roll here helps your build.",
  counted: (have, need) => `Good stats: ${have} of ${need} needed`,
  lateBar: (act) => `You're in act ${act}: items need one more good stat than early on.`,
  // The four outcomes, the same everywhere: KEEP, CHECK MARKET, STASH, VENDOR.
  verdict: {
    compare: "✅ KEEP: compare with what you wear",
    sell: "💰 VENDOR: sell it to an NPC",
    skip: "💰 VENDOR: sell it to an NPC",
    lookup: "🔎 CHECK MARKET",
    market: "🔎 CHECK MARKET: may sell for currency",
  },
  marketTitle: "Before you sell it: does it have any of these?",
  marketHelp: "Stats many builds want. Other players may pay currency for them, even if you can't use the item.",
  marketHow: 'No price is known here. Search the item on the <a href="https://www.pathofexile.com/trade2" target="_blank" rel="noopener">official PoE2 trade site</a>: if similar items sell for currency, stash it and sell it there. If nobody lists it, sell it to a vendor.',
  uniqueTitle: "Which unique is it?",
  uniqueSearch: "Type part of the name",
  versionTitle: "Which version is it?",
  versionHelp: "This unique comes in versions that roll different stats. Find the line that matches yours.",
  noUniques: "No uniques of this kind drop in the campaign.",
  noMatch: "No unique with that name here. Check the item type above.",
  pickTitle: "Which one is it?",
  runeTitle: "Which rune is it?",
  level: (n) => `Level ${n}`,
  uniqueVerdict: { use: "✅ KEEP: try it on", later: "📦 STASH: keep it for later", market: "🔎 CHECK MARKET: may sell for currency" },
  runeVerdict: { use: "✅ KEEP: use it", stash: "📦 STASH it!" },
  runeNone: "You don't need this rune right now, but it may be useful later: another weapon or a future character could use it. Once you start trading, you could trade it too.",
  runeTiers: "Lesser, Greater and Perfect versions do the same thing with smaller or bigger numbers.",
  sockets: { all: "Anywhere", armour: "In your armour", martial: "In your weapon", caster: "In your wand or staff" },
  legend: "✓ helps you · ⚠ hurts you · ✦ special effect: read it",
  stats: "Its stats",
  credit: 'Unique data from <a href="https://www.poe2wiki.net" target="_blank" rel="noopener">poe2wiki.net</a> (CC BY-NC-SA 3.0).',
  englishOnly: "",
  compareHelp: "Wear it if its good stats are higher than on your current item. Don't drop resistances you need.",
  another: "Check another item",
};
const kt = () => checkI18n;

function resetCheck() {
  checkItem = { ...EMPTY_CHECK };
  checkAllWeapons = false;
  uniqueQuery = "";
}
const isUnique = () => checkItem.kind === "equipment" && checkItem.rarity === "unique";
// The picked unique's versions (Atziri's Splendour has one per defence mix).
const uniqueVersions = () => (checkItem.pick ? CharEngine.uniqueVersions(checkItem.pick) : []);
// The unique to judge: the picked card, or the picked version when it has
// several (null until one is picked).
function uniqueId() {
  const versions = uniqueVersions();
  if (versions.length <= 1) return checkItem.pick;
  return versions.some((v) => v.id === checkItem.version) ? checkItem.version : null;
}

// The key getItemStats / appearsOn use: weapon type for weapons and off-hands.
const checkKey = () => (["weapon", "offhand"].includes(checkItem.slot) ? checkItem.weaponType : checkItem.slot);
const asksBaseDefence = () => BASE_DEFENCE_SLOTS.includes(checkItem.slot) || checkItem.weaponType === "shield";

// Enough has been tapped to give a verdict?
function checkReady() {
  if (checkItem.kind && checkItem.kind !== "equipment") return Boolean(checkItem.pick);
  if (!checkItem.rarity) return false;
  if (checkItem.rarity === "unique") return Boolean(uniqueId());
  if (checkItem.rarity === "normal") return true;
  return Boolean(checkKey()) && (!asksBaseDefence() || Boolean(checkItem.baseDefences));
}

function checkVerdict(profile) {
  const isType = ["weapon", "offhand"].includes(checkItem.slot);
  const baseDefences = checkItem.weaponType === "focus" ? ["energyShield"] : checkItem.baseDefences || [];
  return CharEngine.evaluateItem(
    profile,
    {
      slot: isType ? undefined : checkItem.slot || "helmet",
      weaponType: isType ? checkItem.weaponType : undefined,
      rarity: checkItem.rarity,
      baseDefences,
      modifiers: checkItem.mods,
    },
  );
}

// --- pieces ----------------------------------------------------------------
function kindButtons(p) {
  const t = kt();
  const card = (id, art, label, extra = "") =>
    `<button type="button" class="pick-card slot-card ${extra} ${checkItem.kind === id ? "selected" : ""}" data-action="check-kind" data-id="${id}">${art}<strong>${escapeHtml(label)}</strong></button>`;
  // A body armour picture: chunkier and easier to read than a thin weapon.
  const equipment = card("equipment", icon(CharEngine.slotIconUrl("chest"), "slot-icon"), t.equipment, "kind-gear");
  const others = CharEngine.itemGuide.categories.map((c) => {
    const art = icon(CharEngine.itemIconUrl(c.icon), "slot-icon");
    return card(c.id, art, c.name);
  });
  // Gear in its own column (as tall as the rest); the other kinds wrap beside it.
  return `<h3>${t.kindTitle}</h3><div class="kind-wrap"><div class="kind-layout">${equipment}<div class="kind-others">${others.join("")}</div></div></div>`;
}

// A grid of pictures to pick from: [{ id, name, url, sub }]
function pictureGrid(entries, extraClass = "") {
  return `<div class="card-grid item-grid ${extraClass}">${entries
    .map(
      (e) => `<button type="button" class="pick-card item-card ${checkItem.pick === e.id ? "selected" : ""}" data-action="check-pick" data-id="${e.id}" data-name="${escapeHtml(e.name.toLowerCase())}">
      ${icon(e.url, "item-icon")}<strong>${escapeHtml(e.name)}</strong>${e.sub ? `<small>${escapeHtml(e.sub)}</small>` : ""}</button>`,
    )
    .join("")}</div>`;
}

function uniqueButtons() {
  const t = kt();
  const list = CharEngine.uniquesFor(checkKey());
  if (!list.length) return `<h3>${t.uniqueTitle}</h3><p class="hint">${t.noUniques}</p>`;
  const entries = list.map((u) => ({ id: u.id, name: u.name, url: CharEngine.uniqueIconUrl(u.id), sub: t.level(u.level) }));
  // Long lists get a name filter (filtered in place, so the keyboard stays up).
  const search =
    list.length > 8
      ? `<input type="search" class="search unique-search" data-input="unique-search" placeholder="${t.uniqueSearch}" value="${escapeHtml(uniqueQuery)}" autocomplete="off">`
      : "";
  return `<h3>${t.uniqueTitle}</h3>${search}${pictureGrid(entries, "unique-grid")}<p class="hint no-match hidden">${t.noMatch}</p>`;
}

// "Which version is it?": one button per version, named by the line that
// sets it apart.
function versionButtons() {
  const t = kt();
  return `<h3>${t.versionTitle}</h3><p class="hint">${t.versionHelp}</p><div class="stat-list">${uniqueVersions()
    .map((v) => {
      const on = checkItem.version === v.id;
      return `<button type="button" class="stat-toggle ${on ? "selected" : ""}" data-action="check-version" data-id="${v.id}" aria-pressed="${on}">
        <span class="tick" aria-hidden="true">${on ? "✓" : ""}</span><span><strong>${escapeHtml(v.label)}</strong></span></button>`;
    })
    .join("")}</div>`;
}

function guideButtons() {
  const t = kt();
  const category = guideCategory(checkItem.kind);
  if (checkItem.kind === "runes") {
    const entries = runeFamilies().map((f) => ({ id: f.id, name: f.name, url: CharEngine.itemIconUrl(f.id) }));
    return `<h3>${t.runeTitle}</h3><p class="hint">${escapeHtml(category.note)}</p>${pictureGrid(entries)}`;
  }
  const entries = category.items.map((i) => ({ id: i.id, name: i.name, url: CharEngine.itemIconUrl(i.id) }));
  return `<h3>${t.pickTitle}</h3>${pictureGrid(entries)}`;
}

// Filters the unique grid to names containing the typed text.
function filterUniques(query) {
  uniqueQuery = query;
  const view = $("viewCheck");
  const q = query.trim().toLowerCase();
  let shown = 0;
  for (const card of view.querySelectorAll(".unique-grid .item-card")) {
    const hit = !q || card.dataset.name.includes(q);
    card.classList.toggle("hidden", !hit);
    if (hit) shown += 1;
  }
  view.querySelector(".no-match")?.classList.toggle("hidden", shown > 0);
}

function rarityButtons() {
  const t = kt();
  return `<h3>${t.rarityTitle}</h3><div class="card-grid rarity-grid">${CHECK_RARITIES.map(
    (r) => `<button type="button" class="pick-card rarity-${r} ${checkItem.rarity === r ? "selected" : ""}" data-action="check-rarity" data-id="${r}"><strong>${t.rarity[r]}</strong></button>`,
  ).join("")}</div>`;
}

function slotButtons(p) {
  const t = kt();
  const art = (slot) =>
    slot === "weapon"
      ? icon(CharEngine.weaponIconUrl(p.weapon || "sword"), "slot-icon")
      : slot === "offhand"
        ? icon(CharEngine.weaponIconUrl("shield"), "slot-icon")
        : icon(CharEngine.slotIconUrl(slot), "slot-icon");
  return `<h3>${t.slotTitle}</h3><div class="card-grid slot-grid">${CHECK_SLOTS.map(
    (s) => `<button type="button" class="pick-card slot-card ${checkItem.slot === s ? "selected" : ""}" data-action="check-slot" data-id="${s}">${art(s)}<strong>${t.slots[s]}</strong></button>`,
  ).join("")}</div>`;
}

function typeCard(type, fit, p) {
  const t = kt();
  const badge = type === p.weapon ? t.yours : { best: t.best, viable: t.viable, spirit: t.spirit }[fit] || "";
  return `<button type="button" class="weapon-card fit-${type === p.weapon ? "best" : fit} ${checkItem.weaponType === type ? "selected" : ""}" data-action="check-type" data-id="${type}">
    ${icon(CharEngine.weaponIconUrl(type), "weapon-icon")}<strong>${weaponName(type)}</strong>${badge ? `<span class="fit-badge">${badge}</span>` : ""}</button>`;
}

function typeButtons(p) {
  const t = kt();
  const types = CharEngine.equipmentRules.weaponTypes;
  if (checkItem.slot === "offhand") {
    // A Spirit sceptre is held in the off-hand too, so offer it here as well.
    // The recommended off-hand (recommendedLoadout) comes first, marked Best.
    const rec = CharEngine.recommendedLoadout(p)?.offhand;
    const list = Object.keys(types).filter((x) => types[x] === "offhand").map((x) => [x, x === rec ? "best" : ""]);
    if (CharEngine.sceptreUse(p) === "spirit") list.unshift(["sceptre", rec === "sceptre" ? "best" : "spirit"]);
    list.sort((a, b) => (b[1] === "best") - (a[1] === "best"));
    return `<h3>${t.offhandTitle}</h3><div class="card-grid">${list.map(([x, fit]) => typeCard(x, fit, p)).join("")}</div>`;
  }
  // Main-hand: the player's weapon and the ones that suit their skill first;
  // the rest behind a button (they are always "sell", but the player may still
  // want to tap one to see why).
  const primary = p.skills.find((s) => s.role === "primary")?.id;
  // A sceptre the character would hold for Spirit is shown as a Spirit pick.
  const spiritSceptre = CharEngine.sceptreUse(p) === "spirit";
  const options = CharEngine.getWeaponOptions(primary)
    .filter((o) => types[o.type] === "weapon")
    .map((o) => (o.type === "sceptre" && spiritSceptre ? { ...o, fit: "spirit", allowed: true } : o));
  const rank = (o) => (o.type === p.weapon ? 0 : ({ best: 1, viable: 2, spirit: 3 })[o.fit] || 4);
  const good = (o) => o.allowed && (o.type === p.weapon || o.fit !== "other");
  const sorted = options.slice().sort((a, b) => rank(a) - rank(b));
  const main = sorted.filter(good);
  const rest = sorted.filter((o) => !good(o));
  const showRest = checkAllWeapons || rest.some((o) => o.type === checkItem.weaponType);
  return `<h3>${t.weaponTitle}</h3><div class="card-grid">${main.map((o) => typeCard(o.type, o.fit, p)).join("")}</div>
    ${
      rest.length
        ? showRest
          ? `<div class="card-grid">${rest.map((o) => typeCard(o.type, "other", p)).join("")}</div>`
          : `<button type="button" class="secondary" data-action="check-more-weapons">${t.moreWeapons} (${rest.length})</button>`
        : ""
    }`;
}

function baseButtons(p) {
  const t = kt();
  const current = (checkItem.baseDefences || []).join(",");
  return `<h3>${t.baseTitle}</h3><p class="hint">${t.baseHelp(defenceLabel(p.defences))}</p><div class="chip-row">${CharEngine.defenceOptions
    .map((opt) => {
      const value = opt.join(",");
      // ★ only your exact defence set; ✓ any other base that shares a defence.
      const exact = opt.length === p.defences.length && opt.every((d) => p.defences.includes(d));
      const mark = exact ? recStar() : CharEngine.baseFit(p, opt) !== "offPreference" ? okTick() : "";
      return `<button type="button" class="chip-btn ${value === current ? "selected" : ""}" data-action="check-base" data-defences="${value}" aria-pressed="${value === current}">${defenceLabel(opt)}${mark}</button>`;
    })
    .join("")}</div>`;
}

function statButtons(p) {
  const t = kt();
  const skillId = p.skills.find((s) => s.role === "primary")?.id;
  const stats = CharEngine.getItemStats(p, checkKey());
  const list = stats.length
    ? `<div class="stat-list">${stats
        .map((s) => {
          const on = checkItem.mods.includes(s.id);
          return `<button type="button" class="stat-toggle ${on ? "selected" : ""} ${s.exceptional ? "exceptional" : ""}" data-action="check-stat" data-id="${s.id}" aria-pressed="${on}">
            <span class="tick" aria-hidden="true">${on ? "✓" : ""}</span><span><strong>${s.exceptional ? "⭐ " : ""}${escapeHtml(s.name)}</strong><small>${escapeHtml(s.reason)}</small></span></button>`;
        })
        .join("")}</div>`
    : `<p class="hint">${t.noStats}</p>`;
  return `<h3>${t.statsTitle}</h3><p class="hint">${t.statsHelp(escapeHtml(skillName(skillId)))}</p>${list}`;
}

// Is the stat list on screen? Only once the base is known to fit.
function statsShown(p) {
  const base = checkItem.weaponType === "focus" ? ["energyShield"] : checkItem.baseDefences;
  const baseOk = base && ["preferred", "partial"].includes(CharEngine.baseFit(p, base));
  return Boolean(baseOk || (!asksBaseDefence() && checkItem.weaponType !== "focus"));
}
// The market check for a rare this character would vendor (engine.marketCheck).
// Ticks in a stat list that is no longer shown (the base changed) don't count.
const checkMarket = (p) =>
  CharEngine.marketCheck(p, {
    slot: checkItem.slot, weaponType: checkItem.weaponType || undefined, rarity: checkItem.rarity,
    modifiers: statsShown(p) ? checkItem.mods : [], market: checkItem.market,
  });

// "Before you sell it": market stats that roll on this slot and aren't in the
// stat list already (`statsShown`: the stat list is on screen). Asked only
// when the verdict would be VENDOR.
function marketButtons(p, statsShown) {
  const t = kt();
  const shown = new Set(statsShown ? CharEngine.getItemStats(p, checkKey()).map((s) => s.id) : []);
  const stats = CharEngine.marketStats(checkKey()).filter((s) => !shown.has(s.id));
  if (!stats.length) return "";
  return `<h3>${t.marketTitle}</h3><p class="hint">${t.marketHelp}</p><div class="stat-list">${stats
    .map((s) => {
      const on = checkItem.market.includes(s.id);
      return `<button type="button" class="stat-toggle ${on ? "selected" : ""}" data-action="check-market" data-id="${s.id}" aria-pressed="${on}">
        <span class="tick" aria-hidden="true">${on ? "✓" : ""}</span><span><strong>${escapeHtml(s.name)}</strong></span></button>`;
    })
    .join("")}</div>`;
}

const marketHow = () => `<p class="hint market-how">${kt().marketHow}</p>`;

function verdictCard(p) {
  const t = kt();
  const r = checkVerdict(p);
  // A rare we'd vendor that other players may want: check the market first.
  const market = r.verdict === "sell" ? checkMarket(p) : null;
  if (market) return verdictBlock("market", t.verdict.market, [...r.reasons, ...market.reasons], marketHow());
  const need = r.needed;
  const early = CharEngine.equipmentRules.rarity[checkItem.rarity]?.minimum;
  const extra = [];
  if (r.verdict === "compare") extra.push(t.compareHelp);
  const count = need && r.verdict !== "skip" && r.verdict !== "lookup" && r.fit !== "offPreference" ? `<p class="count">${t.counted(r.importantCount, need)}</p>${need > early ? `<p class="hint">${t.lateBar(p.act)}</p>` : ""}` : "";
  // The bar stays pinned to the bottom of the screen while stats are ticked.
  return `<div class="verdict-bar verdict-${r.verdict}" role="status" aria-live="polite"><h2>${t.verdict[r.verdict]}</h2>${count}</div>
    <div class="verdict verdict-${r.verdict}"><ul>${[...r.reasons, ...extra].map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>`;
}

// The pinned bar plus reasons, shared by every kind of verdict.
function verdictBlock(cls, title, reasons, extraHtml = "") {
  return `<div class="verdict-bar verdict-${cls}" role="status" aria-live="polite"><h2>${title}</h2></div>
    <div class="verdict verdict-${cls}">${reasons.length ? `<ul>${reasons.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : ""}${extraHtml}</div>`;
}

const MARKS = { good: "✓", ok: "•", bad: "⚠", special: "✦", plain: "" };
function statLines(lines) {
  return `<ul class="unique-lines">${lines
    .map((l) => `<li class="mark-${l.mark}"><span class="mark" aria-hidden="true">${MARKS[l.mark]}</span>${escapeHtml(l.text)}</li>`)
    .join("")}</ul>`;
}

function uniqueCard(p) {
  const t = kt();
  const r = CharEngine.evaluateUnique(p, uniqueId());
  const u = CharEngine.uniqueList[uniqueId()];
  if (!r || !u) return "";
  const cls = { use: "compare", later: "lookup", market: "market" }[r.verdict];
  const count = r.needed ? `<p class="count">${t.counted(r.importantCount, r.needed)}</p>` : "";
  const details = `<div class="unique-detail">${icon(CharEngine.uniqueIconUrl(u.id), "unique-art")}
      <div><h3>${escapeHtml(u.name)}</h3><p class="hint">${escapeHtml(u.base)} · ${t.level(u.level)}</p>${count}</div></div>
    <h3>${t.stats}</h3><p class="hint">${t.legend}${t.englishOnly ? ` ${t.englishOnly}` : ""}</p>${statLines(r.lines)}
    <p class="credit">${t.credit}</p>`;
  return verdictBlock(cls, t.uniqueVerdict[r.verdict], r.reasons, `${r.verdict === "market" ? marketHow() : ""}${details}`);
}

function runeCard(p) {
  const t = kt();
  const r = CharEngine.evaluateRune(p, checkItem.pick);
  if (!r) return "";
  const places = r.places
    .map((place) => `<h3>${t.sockets[place.socket]}</h3>${statLines(place.lines)}`)
    .join("");
  const tiers = runeFamilies().find((f) => f.id === checkItem.pick)?.tiers > 1 ? `<p class="hint">${t.runeTiers}</p>` : "";
  return verdictBlock(r.verdict === "use" ? "compare" : "lookup", t.runeVerdict[r.verdict], r.verdict === "use" ? [] : [t.runeNone], `${places}${tiers}<p class="hint">${t.englishOnly}</p>`);
}

function adviceCard(p) {
  const r = CharEngine.itemAdvice(p, checkItem.pick);
  if (!r) return "";
  const cls = { use: "compare", keep: "compare", stash: "lookup", sell: "sell", ignore: "skip" }[r.verdict];
  return verdictBlock(cls, r.label, [r.advice]);
}

// --- view ------------------------------------------------------------------
function renderItemCheck() {
  const view = $("viewCheck");
  if (!view) return;
  const t = kt();
  const p = activeProfile();
  if (!p) {
    view.innerHTML = `<div class="guide-panel char-panel"><h2>${t.heading}</h2><p>${t.noChar}</p>
      <div class="actions"><button type="button" class="primary" data-action="check-to-character">${t.toCharacter}</button></div></div>`;
    return;
  }
  if (p.id !== checkProfileId) {
    resetCheck();
    checkProfileId = p.id;
  }
  // Drop ticks the current character/slot doesn't offer (e.g. after switching
  // character), so a hidden stat can never sway the verdict.
  if (checkKey()) {
    const offered = new Set(CharEngine.getItemStats(p, checkKey()).map((s) => s.id));
    checkItem.mods = checkItem.mods.filter((id) => offered.has(id));
    const market = new Set(CharEngine.marketStats(checkKey()).map((s) => s.id));
    checkItem.market = checkItem.market.filter((id) => market.has(id));
  }
  const q = (name, html) => `<div class="question" data-q="${name}">${html}</div>`;
  const parts = [q("kind", kindButtons(p))];
  let result = "";
  if (checkItem.kind && checkItem.kind !== "equipment") {
    parts.push(q("pick", guideButtons()));
    if (checkItem.pick) result = checkItem.kind === "runes" ? runeCard(p) : adviceCard(p);
  }
  if (checkItem.kind === "equipment") parts.push(q("rarity", rarityButtons()));
  if (isUnique()) {
    parts.push(q("slot", slotButtons(p)));
    if (["weapon", "offhand"].includes(checkItem.slot)) parts.push(q("type", typeButtons(p)));
    if (checkKey()) parts.push(q("pick", uniqueButtons()));
    if (uniqueVersions().length > 1) parts.push(q("version", versionButtons()));
    if (uniqueId()) result = uniqueCard(p);
  }
  const needsSlot = checkItem.kind === "equipment" && ["magic", "rare"].includes(checkItem.rarity);
  if (needsSlot) {
    parts.push(q("slot", slotButtons(p)));
    if (["weapon", "offhand"].includes(checkItem.slot)) parts.push(q("type", typeButtons(p)));
    if (checkKey()) {
      if (asksBaseDefence()) parts.push(q("base", baseButtons(p)));
      // Ask for the stats only once the base is known to fit.
      const shown = statsShown(p);
      if (shown) parts.push(q("stats", statButtons(p)));
      // A rare we'd vendor: ask about the stats other players pay for.
      if (checkItem.rarity === "rare" && checkReady() && checkVerdict(p).verdict === "sell") {
        const html = marketButtons(p, shown);
        if (html) parts.push(q("market", html));
      }
    }
  }
  if (checkReady() && !result) result = verdictCard(p);
  const footer = checkReady()
    ? `${result}<div class="actions check-end"><button type="button" class="primary wide" data-action="check-reset">${t.another}</button></div>`
    : "";
  view.innerHTML = `<div class="guide-panel char-panel check-panel"><h2>${t.heading}</h2>${parts.join("")}${footer}</div>`;
  if (uniqueQuery) filterUniques(uniqueQuery);
}

function onCheckClick(event) {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const { action, id } = el.dataset;
  if (action === "check-kind") {
    if (checkItem.kind !== id) {
      resetCheck();
      checkItem.kind = id;
    }
  } else if (action === "check-pick") {
    checkItem.pick = id;
    checkItem.version = null;
  } else if (action === "check-version") {
    checkItem.version = id;
  } else if (action === "check-rarity") {
    if (checkItem.rarity !== id) checkItem = { ...checkItem, rarity: id, pick: null, market: [] };
  } else if (action === "check-slot") {
    if (checkItem.slot !== id) {
      checkItem = { ...checkItem, slot: id, weaponType: null, baseDefences: null, mods: [], market: [], pick: null };
      checkAllWeapons = false;
      uniqueQuery = "";
    }
  } else if (action === "check-type") {
    if (checkItem.weaponType !== id) checkItem = { ...checkItem, weaponType: id, baseDefences: null, mods: [], market: [], pick: null };
    uniqueQuery = "";
  } else if (action === "check-more-weapons") checkAllWeapons = true;
  else if (action === "check-base") {
    const value = el.dataset.defences.split(",");
    const same = (checkItem.baseDefences || []).join(",") === el.dataset.defences;
    checkItem.baseDefences = same ? null : value; // tap again to clear
  } else if (action === "check-stat") {
    const mods = checkItem.mods;
    checkItem.mods = mods.includes(id) ? mods.filter((m) => m !== id) : [...mods, id];
  } else if (action === "check-market") {
    const list = checkItem.market;
    checkItem.market = list.includes(id) ? list.filter((m) => m !== id) : [...list, id];
  } else if (action === "check-reset") {
    resetCheck();
    renderItemCheck();
    $("viewCheck").scrollIntoView({ block: "start" });
    return;
  } else if (action === "check-to-character") {
    tab = "character";
    render();
    window.scrollTo({ top: 0 });
    return;
  } else return;
  renderItemCheck();
  const answered = {
    "check-kind": "kind", "check-rarity": "rarity", "check-slot": "slot", "check-type": "type", "check-base": "base", "check-pick": "pick", "check-version": "version",
  }[action];
  if (answered) scrollToNextQuestion(answered);
  // Ticking a stat: show the whole result, down to "Check another item",
  // without scrolling the tapped stat off the top of the screen.
  if (action === "check-stat" || action === "check-market") {
    revealResult($("viewCheck").querySelector(`[data-action="${action}"][data-id="${id}"]`));
  }
}

// One question at a time: bring the next question (or the verdict) into view.
function scrollToNextQuestion(answered) {
  const view = $("viewCheck");
  const blocks = [...view.querySelectorAll("[data-q]")];
  const i = blocks.findIndex((b) => b.dataset.q === answered);
  const next = blocks[i + 1];
  if (next) next.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  else revealResult();
}

const scrollBehavior = () => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

// Scrolls down until the end of the result ("Check another item") is on
// screen, but never past the top of the verdict bar, nor past `keep` (an
// element that must stay visible). The bar is sticky, so its own position
// can't be used: its place in the page is just above the reasons card.
function revealResult(keep) {
  const view = $("viewCheck");
  const bar = view.querySelector(".verdict-bar");
  const end = view.querySelector(".check-end");
  if (!bar || !end) return;
  const reasons = bar.nextElementSibling;
  const gap = reasons ? parseFloat(getComputedStyle(reasons).marginTop) || 0 : 0;
  const barTop = (reasons ? reasons.getBoundingClientRect().top - gap : bar.getBoundingClientRect().top) - bar.offsetHeight;
  let delta = end.getBoundingClientRect().bottom + 16 - window.innerHeight;
  delta = Math.min(delta, barTop - 8);
  if (keep) delta = Math.min(delta, keep.getBoundingClientRect().top - 8);
  if (delta > 0) window.scrollBy({ top: delta, behavior: scrollBehavior() });
}

function initItemCheckView() {
  const view = document.getElementById("viewCheck");
  if (!view) return;
  view.addEventListener("click", onCheckClick);
  view.addEventListener("input", (event) => {
    if (event.target.dataset.input === "unique-search") filterUniques(event.target.value);
  });
}
initItemCheckView();
