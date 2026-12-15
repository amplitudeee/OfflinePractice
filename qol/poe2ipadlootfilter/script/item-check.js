"use strict";
/*
 * Check-item tab: one quick screen that judges a dropped item for the active
 * character. The player only taps: rarity → slot (→ weapon type / base
 * defence) → the stats on the item, and the verdict updates live.
 * All rules live in data-model.js (getItemStats, evaluateItem).
 *
 * Loaded after character.js (uses CharEngine, tr, escapeHtml, icon,
 * activeProfile, skillName, className, weaponName, defenceLabel) and before
 * script.js (uses lang, tab, $, render only inside functions).
 */
let checkItem = { rarity: null, slot: null, weaponType: null, baseDefences: null, mods: [] };
let checkAllWeapons = false;

const CHECK_RARITIES = ["normal", "magic", "rare", "unique"];
const CHECK_SLOTS = ["weapon", "offhand", "helmet", "chest", "gloves", "boots", "belt", "ring", "amulet"];
const CHECK_SLOT_EMOJI = { helmet: "🪖", chest: "🛡️", gloves: "🧤", boots: "🥾", belt: "🎗️", ring: "💍", amulet: "📿" };
// Armour pieces and shields show their defence type on the base; a focus is
// always Energy Shield; quivers and jewellery have none.
const BASE_DEFENCE_SLOTS = ["helmet", "chest", "gloves", "boots"];

const checkI18n = {
  en: {
    heading: "Is this item worth keeping?",
    noChar: "Create your character first, so the advice fits your class and skill.",
    toCharacter: "Create your character",
    rarityTitle: "1. What colour is the item's name?",
    rarity: { normal: "Normal (white)", magic: "Magic (blue)", rare: "Rare (yellow)", unique: "Unique (orange)" },
    slotTitle: "2. What kind of item is it?",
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
    baseHelp: (d) => `Look at the base stats under the name. You use ${d}: anything with another defence is a sell.`,
    statsTitle: "3. Tick the stats the item has",
    statsHelp: (skill) => `Only stats that matter for ${skill} on this slot. Ignore everything else on the item.`,
    noStats: "Nothing that can roll here helps your build.",
    counted: (have, need) => `Good stats: ${have} of ${need} needed`,
    lateBar: (act) => `You're in act ${act}: items need one more good stat than early on.`,
    verdict: {
      compare: "✅ Keep it: compare with what you wear",
      sell: "💰 Sell it",
      skip: "⏭️ Leave it on the ground",
      lookup: "🟠 Unique: worth a look",
    },
    uniqueHelp: "Uniques have fixed stats. Try it on: if it helps your skill, keep it; if not, sell it. A unique list is coming later.",
    compareHelp: "Wear it if its good stats are higher than on your current item. Don't drop resistances you need.",
    another: "Check another item",
  },
  es: {
    heading: "¿Vale la pena este objeto?",
    noChar: "Primero crea tu personaje, para que los consejos se ajusten a tu clase y habilidad.",
    toCharacter: "Crear personaje",
    rarityTitle: "1. ¿De qué color es el nombre del objeto?",
    rarity: { normal: "Normal (blanco)", magic: "Mágico (azul)", rare: "Raro (amarillo)", unique: "Único (naranja)" },
    slotTitle: "2. ¿Qué tipo de objeto es?",
    slots: {
      weapon: "Arma", offhand: "Mano secundaria", helmet: "Casco", chest: "Armadura de pecho", gloves: "Guantes",
      boots: "Botas", belt: "Cinturón", ring: "Anillo", amulet: "Amuleto",
    },
    weaponTitle: "¿Qué tipo de arma?",
    offhandTitle: "¿Qué objeto de mano secundaria?",
    yours: "La tuya",
    best: "⭐ Mejor",
    viable: "✓ Sirve",
    spirit: "✦ Espíritu",
    moreWeapons: "Otros tipos de arma",
    baseTitle: "¿Qué defensa tiene?",
    baseHelp: (d) => `Mira las estadísticas base bajo el nombre. Usas ${d}: cualquier otra defensa se vende.`,
    statsTitle: "3. Marca las estadísticas que tiene el objeto",
    statsHelp: (skill) => `Solo las que importan para ${skill} en esta pieza. Ignora todo lo demás.`,
    noStats: "Nada de lo que puede salir aquí ayuda a tu build.",
    counted: (have, need) => `Buenas estadísticas: ${have} de ${need} necesarias`,
    lateBar: (act) => `Estás en el acto ${act}: los objetos necesitan una buena estadística más que al principio.`,
    verdict: {
      compare: "✅ Guárdalo: compáralo con lo que llevas",
      sell: "💰 Véndelo",
      skip: "⏭️ Déjalo en el suelo",
      lookup: "🟠 Único: vale la pena mirarlo",
    },
    uniqueHelp: "Los únicos tienen estadísticas fijas. Pruébalo: si ayuda a tu habilidad, guárdalo; si no, véndelo. La lista de únicos llegará más adelante.",
    compareHelp: "Póntelo si sus buenas estadísticas son mayores que las de tu objeto actual. No pierdas resistencias que necesitas.",
    another: "Revisar otro objeto",
  },
};
const kt = () => checkI18n[lang];

function resetCheck() {
  checkItem = { rarity: null, slot: null, weaponType: null, baseDefences: null, mods: [] };
  checkAllWeapons = false;
}

// The key getItemStats / appearsOn use: weapon type for weapons and off-hands.
const checkKey = () => (["weapon", "offhand"].includes(checkItem.slot) ? checkItem.weaponType : checkItem.slot);
const asksBaseDefence = () => BASE_DEFENCE_SLOTS.includes(checkItem.slot) || checkItem.weaponType === "shield";

// Enough has been tapped to give a verdict?
function checkReady() {
  if (!checkItem.rarity) return false;
  if (["normal", "unique"].includes(checkItem.rarity)) return true;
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
    lang,
  );
}

// --- pieces ----------------------------------------------------------------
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
        : `<span class="slot-emoji" aria-hidden="true">${CHECK_SLOT_EMOJI[slot]}</span>`;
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
    const list = Object.keys(types).filter((x) => types[x] === "offhand");
    const spirit = CharEngine.sceptreUse(p) === "spirit" ? typeCard("sceptre", "spirit", p) : "";
    return `<h3>${t.offhandTitle}</h3><div class="card-grid">${spirit}${list.map((x) => typeCard(x, "", p)).join("")}</div>`;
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
      const fits = opt.every((d) => p.defences.includes(d));
      return `<button type="button" class="chip-btn ${fits ? "base-ok" : ""} ${value === current ? "selected" : ""}" data-action="check-base" data-defences="${value}">${fits ? "✓ " : ""}${defenceLabel(opt)}</button>`;
    })
    .join("")}</div>`;
}

function statButtons(p) {
  const t = kt();
  const skillId = p.skills.find((s) => s.role === "primary")?.id;
  const stats = CharEngine.getItemStats(p, checkKey(), lang);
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

function verdictCard(p) {
  const t = kt();
  const r = checkVerdict(p);
  const need = r.needed;
  const early = CharEngine.equipmentRules.rarity[checkItem.rarity]?.minimum;
  const extra = [];
  if (r.verdict === "lookup") extra.push(t.uniqueHelp);
  if (r.verdict === "compare") extra.push(t.compareHelp);
  const count = need && r.verdict !== "skip" && r.verdict !== "lookup" && r.fit !== "offPreference" ? `<p class="count">${t.counted(r.importantCount, need)}</p>${need > early ? `<p class="hint">${t.lateBar(p.act)}</p>` : ""}` : "";
  // The bar stays pinned to the bottom of the screen while stats are ticked.
  return `<div class="verdict-bar verdict-${r.verdict}" role="status" aria-live="polite"><h2>${t.verdict[r.verdict]}</h2>${count}</div>
    <div class="verdict verdict-${r.verdict}"><ul>${[...r.reasons, ...extra].map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>`;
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
  // Drop ticks the current character/slot doesn't offer (e.g. after switching
  // character), so a hidden stat can never sway the verdict.
  if (checkKey()) {
    const offered = new Set(CharEngine.getItemStats(p, checkKey(), lang).map((s) => s.id));
    checkItem.mods = checkItem.mods.filter((id) => offered.has(id));
  }
  const q = (name, html) => `<div class="question" data-q="${name}">${html}</div>`;
  const parts = [q("rarity", rarityButtons())];
  const needsSlot = ["magic", "rare"].includes(checkItem.rarity);
  if (needsSlot) {
    parts.push(q("slot", slotButtons(p)));
    if (["weapon", "offhand"].includes(checkItem.slot)) parts.push(q("type", typeButtons(p)));
    if (checkKey()) {
      const base = checkItem.weaponType === "focus" ? ["energyShield"] : checkItem.baseDefences;
      const baseOk = base && base.every((d) => p.defences.includes(d));
      if (asksBaseDefence()) parts.push(q("base", baseButtons(p)));
      // Ask for the stats only once the base is known to fit.
      if (baseOk || (!asksBaseDefence() && checkItem.weaponType !== "focus")) parts.push(q("stats", statButtons(p)));
    }
  }
  const footer = checkReady()
    ? `${verdictCard(p)}<div class="actions"><button type="button" class="primary wide" data-action="check-reset">${t.another}</button></div>`
    : "";
  view.innerHTML = `<div class="guide-panel char-panel check-panel"><h2>${t.heading}</h2>${parts.join("")}${footer}</div>`;
}

function onCheckClick(event) {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const { action, id } = el.dataset;
  if (action === "check-rarity") {
    checkItem.rarity = id;
  } else if (action === "check-slot") {
    if (checkItem.slot !== id) {
      checkItem = { ...checkItem, slot: id, weaponType: null, baseDefences: null, mods: [] };
      checkAllWeapons = false;
    }
  } else if (action === "check-type") {
    if (checkItem.weaponType !== id) checkItem = { ...checkItem, weaponType: id, baseDefences: null, mods: [] };
  } else if (action === "check-more-weapons") checkAllWeapons = true;
  else if (action === "check-base") {
    const value = el.dataset.defences.split(",");
    const same = (checkItem.baseDefences || []).join(",") === el.dataset.defences;
    checkItem.baseDefences = same ? null : value; // tap again to clear
  } else if (action === "check-stat") {
    const mods = checkItem.mods;
    checkItem.mods = mods.includes(id) ? mods.filter((m) => m !== id) : [...mods, id];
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
  const answered = { "check-rarity": "rarity", "check-slot": "slot", "check-type": "type", "check-base": "base" }[action];
  if (answered) scrollToNextQuestion(answered);
}

// One question at a time: bring the next question (or the verdict) into view.
function scrollToNextQuestion(answered) {
  const view = $("viewCheck");
  const blocks = [...view.querySelectorAll("[data-q]")];
  const i = blocks.findIndex((b) => b.dataset.q === answered);
  const target = blocks[i + 1] || view.querySelector(".verdict-bar");
  if (!target) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

function initItemCheckView() {
  const view = document.getElementById("viewCheck");
  if (view) view.addEventListener("click", onCheckClick);
}
initItemCheckView();
