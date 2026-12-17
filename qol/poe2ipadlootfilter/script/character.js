"use strict";
/*
 * Character tab: the setup wizard (class → skill → weapon → act → summary)
 * and the saved-characters screen. Loaded after data-model.js / profiles.js and
 * BEFORE script.js; it uses script.js globals (tab, $, render) only
 * inside functions, never at load time.
 */
const CharEngine = window.PoeRecommendationEngine;
const CharStore = window.PoeProfiles;
const charStorage = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();

let charState = CharStore.loadState(charStorage);
let wizard = null; // { step, draft, editingId }
let skillQuery = "";
let showAllSkills = false;
let actReminder = false;
let saveFailed = false;
let lastTab = "town"; // where the character screen's Back returns to

const WIZARD_STEPS = ["class", "skill", "weapon", "act", "summary", "filter"];

// Loot filters the player said they installed, one per filter key
// (CharEngine.filterKey: weapon + defences). Kept apart from the characters,
// under its own key; the site can't check the game, so this is only what the
// player confirmed.
const FILTER_SETUP_KEY = "poe2-helper.filter";
function confirmedFilters() {
  try {
    const data = JSON.parse(charStorage?.getItem(FILTER_SETUP_KEY) || "{}");
    return Array.isArray(data.confirmed) ? data.confirmed : [];
  } catch {
    return [];
  }
}
const filterConfirmed = (options) => confirmedFilters().includes(CharEngine.filterKey(options));
function confirmFilter(options) {
  const list = confirmedFilters();
  const key = CharEngine.filterKey(options);
  if (list.includes(key)) return;
  try {
    charStorage?.setItem(FILTER_SETUP_KEY, JSON.stringify({ confirmed: [...list, key] }));
  } catch {}
}
const SUGGESTED_LIMIT = 12;
const SEARCH_LIMIT = 60;

const charI18n = {
  tabTitle: "Your character",
  intro: "Tell us your class and main skill once. The loot advice then knows what's good for you.",
  create: "Create your character",
  step: (n, total) => `Step ${n} of ${total}`,
  back: "Back",
  next: "Next",
  cancel: "Cancel",
  save: "Save and start",
  name: "Character name (optional)",
  classTitle: "Which class are you playing?",
  usually: "Usually wears",
  skillTitle: "What is your main damage skill?",
  skillHelp: "The skill you use most to kill enemies. You can add more skills later.",
  search: "Search all skills…",
  results: "Search results",
  showAll: (n) => `Show all ${n}`,
  noResults: "No skill found with that name.",
  gemLevel: (n) => `Uncut gem level ${n}`,
  weaponTitle: "Which weapons are you using?",
  needs: (skill, w) => `${skill} needs a ${w}.`,
  best: "⭐ Best",
  viable: "✓ Works",
  other: "Not ideal",
  otherWeapons: "Other weapons",
  explainBest: (skill) => `Rolls the stats ${skill} wants most.`,
  explainViable: (skill) => `Works with ${skill}, but rolls fewer useful stats.`,
  explainOther: (skill) => `${skill} can't make good use of this. You can still pick it.`,
  actTitle: "Where are you in the campaign?",
  act: (n) => `Act ${n}`,
  level: "Character level (optional)",
  levelWarn: {
    low: (lvl, act, min, max) => `Level ${lvl} is low for act ${act}: its zones are level ${min}–${max}. Monsters will hit hard and you'll get less experience. Going back a zone or two for a few levels helps. You can still continue.`,
    high: (lvl, act, min, max) => `Level ${lvl} is high for act ${act}: its zones are level ${min}–${max}. You'll get less experience here. Check the act is right. You can still continue.`,
  },
  filterTitle: "Set up your loot filter",
  finish: "Continue to In Town",
  homeNew: "New character",
  homeName: "Name",
  homeLevel: "Level",
  homeSkill: "Main skill",
  mainHand: "Main hand",
  offHand: "Off-hand",
  noOffhand: "None: it needs both hands",
  loadoutWhy: {
    bow: () => "Bows take a quiver in the other hand: it adds damage or other bonuses to your arrows.",
    twoHanded: (main) => `A ${main} needs both hands, so there's no off-hand. All your damage comes from the weapon.`,
    wand: () => "The wand casts your spells. A sceptre in the other hand gives Spirit, which powers buffs and minions.",
    sceptre: (main, off) => `The sceptre gives Spirit for your minions and buffs. Hold a ${off} in the other hand for defence.`,
    shieldSkill: (main, off, skill) => `${skill} needs a shield in your other hand. A ${off} matches your defence.`,
    martial: (main, off) => `A one-handed ${main} leaves a hand free for a shield: more defence, and you can block. A ${off} matches your defence.`,
    chosenShield: (main, off) => `Your pick: a ${off} for more defence, and you can block.`,
    chosenFocus: () => "Your pick: a focus, for more energy shield and spell stats.",
    chosenSceptre: () => "Your pick: a sceptre, for Spirit to power buffs and minions.",
    chosenTwoHanded: (main) => `Your pick: a two-handed ${main}. Bigger hits, no off-hand.`,
    twoHandedClass: (main) => `A two-handed ${main} hits hard and clears the campaign fast. Pick a shield instead if you want more defence and blocking.`,
  },
  loadoutAlt: (alt) => `Or a ${alt}: more energy shield and spell stats instead of Spirit.`,
  suggested: "⭐ Suggested",
  offhandExplain: {
    towerShield: "Armour shield. Block hits and take less physical damage.",
    buckler: "Evasion shield. Block hits and dodge more attacks.",
    targe: "Armour and evasion shield, for both defences.",
    crestShield: "Armour and energy shield, for both defences.",
    focus: "More energy shield and spell stats.",
    sceptre: "Gives Spirit, which powers buffs and minions.",
    twoHanded: "Both hands on the weapon: bigger hits, no off-hand.",
  },
  noOffhandShort: "None",
  offhandNames: { focus: "Focus", sceptre: "Sceptre (Spirit)", twoHanded: "Two-handed, no off-hand" },
  twoHandedName: (main) => `Two-handed ${main.toLowerCase()}`,
  defenceTitle: "Which defence does your gear use?",
  defence: "Your defence",
  defenceHelp: (cls, d) => `${cls} usually wears ${d}. ✓ choices include it too. Change it any time.`,
  exceptional: "⭐ Highly sought-after stats for your build",
  exceptionalHelp: "One of these makes an item worth comparing, even with nothing else good on it.",
  offence: "Damage stats to look for",
  defenceStats: "Survival stats to look for",
  ignore: "Usually ignore",
  reminder: "New act! Changed your main skill? Update it to keep the loot advice right.",
  updateBuild: "Update skill",
  noChanges: "No changes",
  edit: "Edit character",
  newChar: "New character",
  openGuide: "Check an item",
  welcomeTitle: "Start here: set up your character",
  welcomeSteps: ["Pick your class", "Pick your main skill", "Pick your weapon and off-hand", "Pick your act", "Pick your defence", "Set up your loot filter"],
  filterAlready: "You've already installed this filter for another character. Make sure it's the one picked in the game's options, then continue.",
  welcomeTime: "Takes a few minutes, most of it installing the loot filter. Everything else in the app depends on it.",
  chip: {
    open: (name) => `${name}: open your character`,
    back: "← Back",
  },
  others: "Other characters",
  switchTo: "Switch",
  remove: "Delete",
  confirmDelete: (n) => `Delete ${n}? This can't be undone.`,
  saveFailed: "Couldn't save on this device (private browsing?). Your character will be lost when you close the page.",
  tags: {
    spell: "Spell", attack: "Attack", minion: "Minion", trap: "Trap", totem: "Totem", melee: "Melee",
    projectile: "Projectile", fire: "Fire", cold: "Cold", lightning: "Lightning", chaos: "Chaos", physical: "Physical",
  },
};

// --- helpers -----------------------------------------------------------------
const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ct = () => charI18n;
const skillName = (id) => CharEngine.skillData[id]?.name || id;
const className = (id) => CharEngine.classDefaults[id]?.name || id;
const weaponName = (id) => CharEngine.weaponNames[id] || id;
const defenceLabel = (list) => list.map((d) => CharEngine.defenceNames[d]).join(" / ");
// url from CharEngine.skillIconUrl / weaponIconUrl (pictures live in img/).
const icon = (url, cls = "") => {
  return url ? `<img class="${cls}" src="${url}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : "";
};
const activeProfile = () => CharStore.getActive(charState);
// Gold star for a recommended choice; the label is for screen readers.
const recStar = () => `<span class="rec-star" role="img" aria-label="recommended">★</span>`;
// Also works (green tick), like a weapon card's "✓ Works".
const okTick = () => `<span class="ok-tick" role="img" aria-label="also works">✓</span>`;
const hasCharacters = () => charState.profiles.length > 0;

function persist(next) {
  charState = next;
  saveFailed = !CharStore.saveState(charStorage, charState);
}

const SHOWN_TAGS = ["spell", "attack", "minion", "trap", "totem", "melee", "projectile", "fire", "cold", "lightning", "chaos", "physical"];
function tagChips(skill) {
  return skill.tags
    .filter((t) => SHOWN_TAGS.includes(t))
    .map((t) => `<span class="chip tag-${t}">${ct().tags[t]}</span>`)
    .join("");
}

// --- wizard ------------------------------------------------------------------
function startWizard(existing = null, step = "class") {
  wizard = {
    step: WIZARD_STEPS.indexOf(step),
    editingId: existing?.id || null,
    draft: existing
      ? {
          name: existing.name,
          classId: existing.classId,
          skillId: existing.skills.find((s) => s.role === "primary")?.id || null,
          weapon: existing.weapon,
          offhand: existing.offhand || null,
          act: existing.act,
          level: existing.level,
          defences: [...existing.defences],
        }
      : { name: "", classId: null, skillId: null, weapon: null, offhand: null, act: 1, level: null, defences: null },
  };
  skillQuery = "";
  showAllSkills = false;
}

// The steps this wizard shows: a new character always gets all six, so the
// "Step n of 6" count never changes on the way; if its filter (weapon +
// defences + off-hand) was installed before, the filter step comes already
// ticked. Editing a saved character never asks about the filter.
function wizardSteps() {
  return wizard.editingId ? WIZARD_STEPS.filter((s) => s !== "filter") : WIZARD_STEPS;
}
const currentStep = () => wizardSteps()[wizard.step];

// This draft's filter file was confirmed before (by another character).
const draftFilterInstalled = () => filterConfirmed(CharEngine.filterOptions(draftProfile()));
// The pick on the filter step ("done" or "skip"), for this filter only:
// going back and changing weapon or defence clears it.
const draftFilterChoice = () =>
  wizard.filterChoice?.key === CharEngine.filterKey(CharEngine.filterOptions(draftProfile())) ? wizard.filterChoice.value : null;

function stepReady() {
  const d = wizard.draft;
  return {
    class: Boolean(d.classId), skill: Boolean(d.skillId), weapon: Boolean(d.weapon), act: Boolean(d.act), summary: true,
    filter: draftFilterInstalled() || Boolean(draftFilterChoice()),
  }[currentStep()];
}

function draftDefences() {
  return wizard.draft.defences || [...(CharEngine.classDefaults[wizard.draft.classId]?.defences || [])];
}

// A profile built from the draft (used by the summary preview and by save).
function draftProfile() {
  const d = wizard.draft;
  const existing = charState.profiles.find((p) => p.id === wizard.editingId);
  const base = existing || CharEngine.createProfile({ classId: d.classId, primarySkill: d.skillId, weapon: d.weapon });
  // Keep additional skills when editing; replace only the primary.
  const extras = (existing?.skills || []).filter((s) => s.role !== "primary" && s.id !== d.skillId);
  return {
    ...base,
    name: d.name.trim() || className(d.classId),
    classId: d.classId,
    skills: [{ id: d.skillId, role: "primary" }, ...extras],
    weapon: d.weapon,
    offhand: d.offhand || null,
    defences: draftDefences(),
    act: d.act,
    level: d.level,
  };
}

// The character screen's main skill: a row of small skill cards (the class's
// suggested skills, plus the current one) scrolling sideways. Tapping one
// changes the main skill; a weapon the new skill can't use is swapped for
// its best one.
function skillRow(profile) {
  const t = ct();
  const current = profile.skills.find((s) => s.role === "primary")?.id;
  const ids = CharEngine.getSuggestedSkills(profile.classId).slice(0, SUGGESTED_LIMIT);
  if (current && !ids.includes(current)) ids.unshift(current);
  const cards = ids
    .map(
      (id) => `<button type="button" class="gear-card ${id === current ? "selected" : ""}" data-action="home-skill" data-id="${id}" aria-pressed="${id === current}">
      ${icon(CharEngine.skillIconUrl(id), "gear-icon")}<span>${escapeHtml(skillName(id))}</span></button>`,
    )
    .join("");
  return `<section class="gear-box" aria-label="${t.homeSkill}"><h3>${t.homeSkill}</h3><div class="gear-scroll">${cards}</div></section>`;
}

// The character screen's equipment: a row of small main-hand cards and,
// under it, a row of off-hand cards, each scrolling sideways. Tapping one
// changes the character (a new main hand goes back to the suggested
// off-hand). Main hands are the ones that suit the main skill, plus the
// current one; ⭐ marks the best fit and the suggested off-hand.
function gearRows(profile) {
  const t = ct();
  const l = CharEngine.recommendedLoadout(profile);
  const skillId = profile.skills.find((s) => s.role === "primary")?.id;
  const types = CharEngine.equipmentRules.weaponTypes;
  const options = CharEngine.getWeaponOptions(skillId).filter(
    (o) => types[o.type] === "weapon" && ((o.allowed && o.fit !== "other") || o.type === profile.weapon),
  );
  const card = (action, id, iconType, label, on, star) =>
    `<button type="button" class="gear-card ${on ? "selected" : ""}" data-action="${action}" data-id="${id}" aria-pressed="${on}">
      ${icon(CharEngine.weaponIconUrl(iconType), "gear-icon")}<span>${escapeHtml(label)}${star ? recStar() : ""}</span></button>`;
  const mains = options.map((o) => card("home-weapon", o.type, o.type, weaponName(o.type), o.type === profile.weapon, o.fit === "best")).join("");
  const choices = CharEngine.offhandChoices(profile);
  const offLabel = (c) => CharEngine.shieldNames[c] || (c === "twoHanded" ? t.twoHandedName(weaponName(profile.weapon)) : t.offhandNames[c]);
  const offIcon = (c) => (CharEngine.shieldNames[c] ? "shield" : c === "twoHanded" ? profile.weapon : c);
  const offs = choices.length
    ? choices.map((c) => card("home-offhand", c, offIcon(c), offLabel(c), c === l?.choice, c === l?.suggested)).join("")
    : `<div class="gear-card selected fixed">${l?.offhand === "quiver" ? icon(CharEngine.weaponIconUrl("quiver"), "gear-icon") : ""}<span>${l?.offhand === "quiver" ? weaponName("quiver") : t.noOffhandShort}</span></div>`;
  return `<section class="gear-box" aria-label="${t.mainHand}"><h3>${t.mainHand}</h3><div class="gear-scroll">${mains}</div></section>
    <section class="gear-box" aria-label="${t.offHand}"><h3>${t.offHand}</h3><div class="gear-scroll">${offs}</div></section>`;
}

// Keeps each gear row scrolled so its picked card is in view.
function scrollGearRows() {
  for (const row of document.querySelectorAll("#viewCharacter .gear-scroll")) {
    const on = row.querySelector(".selected");
    if (on) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - 8);
  }
}

// Warning when the level looks unusual for the act (never blocks).
function levelWarning(level, act) {
  const w = CharEngine.levelCheck(level, act);
  return w ? `<p class="level-warn" role="status">⚠ ${ct().levelWarn[w.kind](level, act, w.min, w.max)}</p>` : "";
}

function renderClassStep() {
  const t = ct();
  const d = wizard.draft;
  const cards = Object.entries(CharEngine.classDefaults)
    .map(
      ([id, cls]) => `<button type="button" class="pick-card ${d.classId === id ? "selected" : ""}" data-action="pick-class" data-id="${id}">
        <strong>${cls.name}</strong>
        <span class="chips">${cls.attributes.map((a) => `<span class="chip attr-${a}">${CharEngine.attributeNames[a]}</span>`).join("")}</span>
        <small>${t.usually}: ${defenceLabel(cls.defences)}</small>
      </button>`,
    )
    .join("");
  return `<h2>${t.classTitle}</h2>
    <label class="field">${t.name}<input id="charName" type="text" maxlength="30" autocomplete="off" value="${escapeHtml(d.name)}"></label>
    <div class="card-grid">${cards}</div>`;
}

function skillCard(id) {
  const s = CharEngine.skillData[id];
  const selected = wizard.draft.skillId === id;
  return `<button type="button" class="skill-card ${selected ? "selected" : ""}" data-action="pick-skill" data-id="${id}">
    ${icon(CharEngine.skillIconUrl(id), "skill-icon")}
    <span class="skill-text"><strong>${escapeHtml(skillName(id))}</strong>
    <span class="chips">${tagChips(s)}</span>
    <small>${ct().gemLevel(s.gemTier)}</small></span>
  </button>`;
}

function renderSkillList() {
  const t = ct();
  const query = skillQuery.trim();
  const ids = query
    ? CharEngine.searchSkills(query, { primaryOnly: true }).slice(0, SEARCH_LIMIT)
    : CharEngine.getSuggestedSkills(wizard.draft.classId);
  const shown = query || showAllSkills ? ids : ids.slice(0, SUGGESTED_LIMIT);
  if (!shown.length) return `<p class="note">${t.noResults}</p>`;
  const more =
    !query && !showAllSkills && ids.length > SUGGESTED_LIMIT
      ? `<button type="button" class="secondary wide" data-action="show-all-skills">${t.showAll(ids.length)}</button>`
      : "";
  // Searching: a "Search results" title. The suggested list needs none.
  return `${query ? `<h3 class="list-title">${t.results}</h3>` : ""}<div class="skill-list">${shown.map(skillCard).join("")}</div>${more}`;
}

// Step 2: search and pick. The picked card is highlighted in the list; the
// skill's description isn't repeated (players read it in game when they
// cut the gem).
function renderSkillStep() {
  const t = ct();
  return `<h2>${t.skillTitle}</h2><p class="note">${t.skillHelp}</p>
    <input id="skillSearch" class="search" type="search" autocomplete="off" placeholder="${t.search}" value="${escapeHtml(skillQuery)}">
    <div id="skillList">${renderSkillList()}</div>`;
}

function weaponCard(option, skill) {
  const t = ct();
  const selected = wizard.draft.weapon === option.type;
  const label = { best: t.best, viable: t.viable, other: t.other }[option.fit];
  const explain = !option.allowed
    ? t.needs(skill, skill && CharEngine.skillData[wizard.draft.skillId].weapons.required.map(weaponName).join(" / "))
    : { best: t.explainBest, viable: t.explainViable, other: t.explainOther }[option.fit](skill);
  return `<button type="button" class="weapon-card fit-${option.fit} ${selected ? "selected" : ""}" data-action="pick-weapon" data-id="${option.type}" ${option.allowed ? "" : "disabled"}>
    ${icon(CharEngine.weaponIconUrl(option.type), "weapon-icon")}
    <strong>${weaponName(option.type)}</strong>
    ${option.allowed ? `<span class="fit-badge">${label}</span>` : ""}
    <small>${explain}</small>
  </button>`;
}

function renderWeaponStep() {
  const t = ct();
  const skillId = wizard.draft.skillId;
  const skill = skillName(skillId);
  const required = CharEngine.skillData[skillId].weapons.required;
  // Main-hand weapons only; off-hands (focus, quiver, shield) come later.
  const options = CharEngine.getWeaponOptions(skillId).filter((o) => CharEngine.equipmentRules.weaponTypes[o.type] === "weapon");
  const main = options.filter((o) => o.allowed && o.fit !== "other");
  const others = options.filter((o) => !o.allowed || o.fit === "other");
  const otherOpen = others.some((o) => o.type === wizard.draft.weapon) ? "open" : "";
  // Two equal sections, Main hand and Off-hand: same heading, cards and size.
  return `<h2>${t.weaponTitle}</h2>
    <h3>${t.mainHand}</h3>
    ${required.length ? `<p class="note">${t.needs(skill, required.map(weaponName).join(" / "))}</p>` : ""}
    <div class="card-grid">${main.map((o) => weaponCard(o, skill)).join("")}</div>
    ${others.length ? `<details class="other-weapons" ${otherOpen}><summary>${t.otherWeapons} (${others.length})</summary><div class="card-grid">${others.map((o) => weaponCard(o, skill)).join("")}</div></details>` : ""}
    ${wizard.draft.weapon ? offhandSection(draftProfile()) : ""}`;
}

// The off-hand section: the same cards, heading and size as the main hand,
// so it reads as just as important. One-handed weapons get a card per
// choice (the suggestion badged "⭐ Suggested"); a bow or a two-hander gets
// one fixed card (quiver / none), so the section is always there. The
// loadout's reason sits under the cards.
function offhandSection(profile) {
  const t = ct();
  const l = CharEngine.recommendedLoadout(profile);
  if (!l) return "";
  const choices = CharEngine.offhandChoices(profile);
  const iconFor = (c) => (CharEngine.shieldNames[c] ? "shield" : c === "twoHanded" ? profile.weapon : c);
  const label = (c) => CharEngine.shieldNames[c] || (c === "twoHanded" ? t.twoHandedName(weaponName(profile.weapon)) : t.offhandNames[c]);
  const skill = skillName(profile.skills.find((s) => s.role === "primary")?.id);
  const offName = l.shield ? CharEngine.shieldNames[l.shield] : l.offhand ? weaponName(l.offhand) : "";
  const why = [t.loadoutWhy[l.reason](weaponName(l.main).toLowerCase(), offName, skill)];
  if (l.alternative) why.push(t.loadoutAlt(weaponName(l.alternative).toLowerCase()));
  let cards;
  if (choices.length)
    cards = choices
      .map((c) => {
        const on = c === l.choice;
        const star = c === l.suggested;
        return `<button type="button" class="weapon-card ${star ? "fit-best" : ""} ${on ? "selected" : ""}" data-action="pick-offhand" data-id="${c}" aria-pressed="${on}">
          ${icon(CharEngine.weaponIconUrl(iconFor(c)), "weapon-icon")}
          <strong>${label(c)}</strong>
          ${star ? `<span class="fit-badge">${t.suggested}</span>` : ""}
          <small>${t.offhandExplain[c]}</small>
        </button>`;
      })
      .join("");
  else {
    // Nothing to choose: show what the hand holds, with the reason inside.
    const bow = l.offhand === "quiver";
    cards = `<div class="weapon-card selected fixed">
      ${bow ? icon(CharEngine.weaponIconUrl("quiver"), "weapon-icon") : ""}
      <strong>${bow ? weaponName("quiver") : t.noOffhandShort}</strong>
      <small>${escapeHtml(why[0])}</small>
    </div>`;
    return `<h3>${t.offHand}</h3><div class="card-grid">${cards}</div>`;
  }
  return `<h3>${t.offHand}</h3>
    <div class="card-grid">${cards}</div>${why.map((n) => `<p class="note">${escapeHtml(n)}</p>`).join("")}`;
}

// `compact`: just "Act n", for the character screen's 3 x 2 grid.
function actButtons(current, compact = false) {
  return CharEngine.acts
    .map(
      (a) => `<button type="button" class="pick-card act-card ${current === a.act ? "selected" : ""}" data-action="pick-act" data-act="${a.act}" aria-pressed="${current === a.act}">
        <strong>${ct().act(a.act)}</strong>${compact ? "" : `<small>${escapeHtml(a.town)}</small>`}</button>`,
    )
    .join("");
}

function renderActStep() {
  const t = ct();
  const d = wizard.draft;
  return `<h2>${t.actTitle}</h2>
    <div class="card-grid acts">${actButtons(d.act)}</div>
    <label class="field narrow">${t.level}<input id="charLevel" type="number" inputmode="numeric" min="1" max="100" value="${d.level ?? ""}"></label>
    <div id="levelWarn">${levelWarning(d.level, d.act)}</div>`;
}

// Defence choices: the help line and the six chips. `heading`: the h3 on
// the character screen; setup step 5 gives its own h2 instead.
// `grid`: false (a wrapping row), "three" (3 a line, the character screen)
// or "two" (2 a line, setup step 5).
function defencePicker(current, classId, heading = true, grid = false) {
  const t = ct();
  const cls = CharEngine.classDefaults[classId];
  const chips = CharEngine.defenceOptions
    .map((opt) => {
      const on = opt.length === current.length && opt.every((d) => current.includes(d));
      // ★ the class's own set; ✓ any other set that shares its defence.
      const usual = opt.length === cls.defences.length && opt.every((d) => cls.defences.includes(d));
      const works = !usual && CharEngine.baseFit({ defences: cls.defences }, opt) !== "offPreference";
      return `<button type="button" class="chip-btn ${on ? "selected" : ""}" data-action="pick-defence" data-defences="${opt.join(",")}" aria-pressed="${on}">${defenceLabel(opt)}${usual ? recStar() : works ? okTick() : ""}</button>`;
    })
    .join("");
  return `${heading ? `<h3>${t.defence}</h3>` : ""}<p class="note">${t.defenceHelp(cls.name, defenceLabel(cls.defences))}</p><div class="chip-row ${grid ? `defence-grid ${grid === "two" ? "two-col" : ""}` : ""}">${chips}</div>`;
}

// The stats a character wants (on the character screen).
function renderSummary(profile) {
  const t = ct();
  const sum = CharEngine.getBuildSummary(profile);
  const rows = (list) =>
    list.map((m) => `<li><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.reason)}</span></li>`).join("");
  // Every list folds away, closed by default, so the screen stays short.
  const fold = (title, list, extra = "") =>
    `<details class="sum-block"><summary>${title} (${list.length})</summary>${extra}<ul>${rows(list)}</ul></details>`;
  const exceptional = sum.exceptional.length ? fold(t.exceptional, sum.exceptional, `<p class="note">${t.exceptionalHelp}</p>`) : "";
  return `${exceptional}
    ${fold(t.offence, sum.offence)}
    ${fold(t.defenceStats, sum.defence)}
    ${sum.ignore.length ? `<details class="sum-block ignore"><summary>${t.ignore} (${sum.ignore.length})</summary><ul>${rows(sum.ignore)}</ul></details>` : ""}`;
}

function buildHeader(profile) {
  const skillId = profile.skills.find((s) => s.role === "primary")?.id;
  const s = CharEngine.skillData[skillId];
  return `<div class="build-head">${icon(CharEngine.skillIconUrl(skillId), "skill-icon big")}<div>
    <h2>${escapeHtml(profile.name)}</h2>
    <p>${className(profile.classId)} · ${escapeHtml(skillName(skillId))} · ${weaponName(profile.weapon)} · ${ct().act(profile.act)}${profile.level ? ` · Lv ${profile.level}` : ""}</p>
  </div></div>`;
}

// Step 5: just the defence. Class, skill, weapon and equipment were picked
// on steps 1-4; the stat lists are on the character screen.
function renderSummaryStep() {
  const p = draftProfile();
  return `<h2>${ct().defenceTitle}</h2>${defencePicker(p.defences, p.classId, false, "two")}`;
}

// Last step for a new character: the loot filter setup page (filterSetupPage
// in script.js). Continue stays disabled until the filter is downloaded or
// shared, or skipped on purpose.
function renderFilterStep() {
  const p = draftProfile();
  return `<h2>${ct().filterTitle}</h2>${filterSetupPage(p, filterFinish(draftFilterChoice(), draftFilterInstalled()))}`;
}

function renderWizard() {
  const t = ct();
  const n = wizard.step + 1;
  const steps = wizardSteps();
  const renderers = { class: renderClassStep, skill: renderSkillStep, weapon: renderWeaponStep, act: renderActStep, summary: renderSummaryStep, filter: renderFilterStep };
  const body = renderers[steps[wizard.step]]();
  const last = wizard.step === steps.length - 1;
  const canCancel = wizard.step === 0 && hasCharacters();
  const back =
    wizard.step > 0
      ? `<button type="button" class="secondary" data-action="wiz-back">${t.back}</button>`
      : canCancel
        ? `<button type="button" class="secondary" data-action="wiz-cancel">${t.cancel}</button>`
        : "";
  const next = last
    ? currentStep() === "filter"
      ? `<button type="button" class="primary" id="wizFinish" data-action="wiz-save" ${stepReady() ? "" : "disabled"}>${t.finish}</button>`
      : `<button type="button" class="primary" data-action="wiz-save">${t.save}</button>`
    : `<button type="button" class="primary" data-action="wiz-next" ${stepReady() ? "" : "disabled"}>${t.next}</button>`;
  return `<div class="guide-panel char-panel"><div class="progress">${t.step(n, steps.length)}</div>${body}<div class="actions sticky">${back}${next}</div></div>`;
}

// --- saved characters -------------------------------------------------------
function renderHome() {
  const t = ct();
  const p = activeProfile();
  const banner = "";
  const others = charState.profiles.filter((x) => x.id !== p.id);
  const otherList = others.length
    ? `<h3>${t.others}</h3><ul class="char-list">${others
        .map(
          (o) => `<li><span><strong>${escapeHtml(o.name)}</strong> · ${className(o.classId)} · ${escapeHtml(skillName(o.skills[0]?.id))} · ${t.act(o.act)}</span>
          <span class="row-actions"><button type="button" class="secondary" data-action="switch" data-id="${escapeHtml(o.id)}">${t.switchTo}</button>
          <button type="button" class="secondary danger" data-action="delete" data-id="${escapeHtml(o.id)}">${t.remove}</button></span></li>`,
        )
        .join("")}</ul>`
    : "";
  // The character screen: opened from the chip at the top right. Everything
  // the old status bar showed lives here; Back returns to the screen it came from.
  return `<div class="guide-panel char-panel">${banner}
    <div class="actions"><button type="button" class="secondary" data-action="char-back">${t.chip.back}</button></div>
    ${buildHeader(p)}
    <div class="home-fields"><label class="field">${t.homeName}<input id="homeName" type="text" maxlength="30" autocomplete="off" value="${escapeHtml(p.name)}"></label>
    <label class="field">${t.homeLevel}<input id="homeLevel" type="number" inputmode="numeric" min="1" max="100" value="${p.level ?? ""}"></label></div>
    <div id="homeLevelWarn">${levelWarning(p.level, p.act)}</div>
    <div class="actions home-actions"><button type="button" class="secondary" data-action="new">${t.homeNew}</button>
    <button type="button" class="secondary danger" data-action="delete" data-id="${escapeHtml(p.id)}">${t.remove}</button></div>
    ${skillRow(p)}${gearRows(p)}
    <div class="card-grid acts compact" role="group" aria-label="${t.actTitle}">${actButtons(p.act, true)}</div>${reminderBlock()}
    ${defencePicker(p.defences, p.classId, true, "three")}
    ${renderSummary(p)}
    ${otherList}</div>`;
}

// --- character card (always on top once a character exists) ---------------
function reminderBlock() {
  const t = ct();
  return actReminder
    ? `<div class="result reminder" role="status"><p>${t.reminder}</p><div class="actions"><button type="button" class="primary" data-action="reminder-update">${t.updateBuild}</button><button type="button" class="secondary" data-action="reminder-dismiss">${t.noChanges}</button></div></div>`
    : "";
}

// The character chip at the top right of the header: skill icon, name and
// act (the level is on the character screen). Tapping it opens the character screen. Hidden during setup, on the
// character screen itself and on a shared-code page.
function renderCharCard() {
  const chip = $("charChip");
  if (!chip) return;
  const p = activeProfile();
  const show = p && !wizard && !linkFilter && tab !== "character";
  chip.classList.toggle("hidden", !show);
  if (!show) {
    chip.innerHTML = "";
    return;
  }
  const t = ct();
  const skillId = p.skills.find((s) => s.role === "primary")?.id;
  const name = escapeHtml(p.name || className(p.classId));
  chip.setAttribute("aria-label", t.chip.open(p.name || className(p.classId)));
  chip.innerHTML = `${icon(CharEngine.skillIconUrl(skillId), "chip-icon")}<span class="chip-text"><strong>${name}</strong><small>${t.act(p.act)}</small></span>`;
}

function renderCharacter() {
  renderCharCard();
  const view = $("viewCharacter");
  if (!view) return;
  const t = ct();
  const warning = saveFailed ? `<p class="result warn">${t.saveFailed}</p>` : "";
  if (wizard) view.innerHTML = warning + renderWizard();
  else if (hasCharacters()) {
    view.innerHTML = warning + renderHome();
    scrollGearRows();
  }
  else
    view.innerHTML = `<div class="guide-panel char-panel welcome"><h2>${t.welcomeTitle}</h2><p>${t.intro}</p>
      <ol class="welcome-steps">${t.welcomeSteps.map((x) => `<li>${x}</li>`).join("")}</ol>
      <p class="hint">${t.welcomeTime}</p>
      <div class="actions"><button type="button" class="primary wide big" data-action="new">${t.create}</button></div>${codeForm()}</div>`;
}

// --- events (delegated once; the view's HTML is replaced on every render) ---
function onCharacterClick(event) {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const { action, id } = el.dataset;
  const d = wizard?.draft;

  if (action === "new") {
    startWizard();
    tab = "character";
  } else if (action === "edit") {
    startWizard(activeProfile());
    tab = "character";
  } else if (action === "manage") {
    if (tab !== "character") lastTab = tab;
    tab = "character";
  } else if (action === "home-skill") {
    const p = activeProfile();
    const extras = p.skills.filter((s) => s.role !== "primary" && s.id !== id);
    const options = CharEngine.getWeaponOptions(id).filter((o) => CharEngine.equipmentRules.weaponTypes[o.type] === "weapon" && o.allowed);
    const keep = options.some((o) => o.type === p.weapon);
    const weapon = keep ? p.weapon : (options.find((o) => o.fit === "best") || options[0])?.type || p.weapon;
    persist(CharStore.updateProfile(charState, p.id, { skills: [{ id, role: "primary" }, ...extras], weapon, offhand: keep ? p.offhand : null }));
    actReminder = false;
  } else if (action === "home-weapon") {
    // A new main hand: back to the suggested off-hand.
    const p = activeProfile();
    if (p.weapon !== id) persist(CharStore.updateProfile(charState, p.id, { weapon: id, offhand: null }));
  } else if (action === "home-offhand") {
    persist(CharStore.updateProfile(charState, charState.activeId, { offhand: id }));
  } else if (action === "char-back") {
    tab = lastTab;
    actReminder = false;
  } else if (action === "pick-class") {
    // A different class: its skills, weapon and defences start over. Tapping
    // the same class again (or going back) keeps what was picked.
    if (d.classId !== id) {
      d.defences = null; // follow the new class's default
      d.skillId = null;
      d.weapon = null;
      d.offhand = null;
      skillQuery = "";
      showAllSkills = false;
    }
    d.classId = id;
  } else if (action === "pick-skill") {
    d.skillId = id;
    const option = CharEngine.getWeaponOptions(id).find((o) => o.type === d.weapon);
    if (!option || !option.allowed) {
      d.weapon = null;
      d.offhand = null;
    }
  } else if (action === "show-all-skills") showAllSkills = true;
  else if (action === "pick-weapon") {
    if (d.weapon !== id) d.offhand = null;
    d.weapon = id;
  } else if (action === "pick-offhand") d.offhand = id;
  else if (action === "pick-act") {
    const act = Number(el.dataset.act);
    if (wizard) d.act = act;
    else {
      const result = CharStore.setAct(charState, charState.activeId, act);
      persist(result.state);
      actReminder = result.remind;
      // From act 2 the town visit starts at "Check your items".
      if (townStep === 0 && !townDone) townStep = townStartStep(activeProfile());
    }
  } else if (action === "pick-defence") {
    const defences = el.dataset.defences.split(",");
    if (wizard) d.defences = defences;
    else persist(CharStore.updateProfile(charState, charState.activeId, { defences }));
  } else if (action === "wiz-next" && stepReady()) wizard.step += 1;
  else if (action === "wiz-back") wizard.step -= 1;
  else if (action === "wiz-cancel") wizard = null;
  else if (action === "filter-download" && wizard) {
    downloadFilter(filterFor(draftProfile()));
    return;
  } else if (action === "filter-share-file" && wizard) {
    shareFilterFile(filterFor(draftProfile()));
    return;
  } else if (action === "filter-copy") {
    copyFilterLink(el);
    return;
  } else if (action === "wiz-save") {
    if (currentStep() === "filter" && !stepReady()) return; // the button is disabled too
    const saved = draftProfile();
    // Only "downloaded or shared" is remembered; a skip asks again next time.
    if (currentStep() === "filter" && draftFilterChoice() === "done") confirmFilter(CharEngine.filterOptions(saved));
    persist(CharStore.upsertProfile(charState, saved));
    wizard = null;
    actReminder = false;
    tab = "town"; // the town visit is the app's main screen
    townStep = townStartStep(saved);
    townDone = false;
  } else if (action === "switch") {
    persist(CharStore.setActive(charState, id));
    actReminder = false;
    townStep = townStartStep(activeProfile()); // a new character, a new town visit
    townDone = false;
  } else if (action === "delete") {
    const target = charState.profiles.find((p) => p.id === id);
    if (!target || !window.confirm(ct().confirmDelete(target.name))) return;
    persist(CharStore.deleteProfile(charState, id));
    actReminder = false;
  } else if (action === "reminder-update") {
    actReminder = false;
    startWizard(activeProfile(), "skill");
    tab = "character";
  } else if (action === "reminder-dismiss") actReminder = false;
  render();
  if (["wiz-next", "wiz-back", "new", "edit", "reminder-update", "manage", "char-back", "wiz-save"].includes(action)) window.scrollTo({ top: 0 });
}

function onCharacterInput(event) {
  const el = event.target;
  if (el.id === "charName" && wizard) wizard.draft.name = el.value;
  else if (el.id === "skillSearch") {
    // Redraw only the list so the search box keeps focus while typing.
    skillQuery = el.value;
    $("skillList").innerHTML = renderSkillList();
  } else if (el.name === "filterChoice" && wizard) {
    // Remembered for this filter only (draftFilterChoice). Updates the
    // button in place (keeps focus).
    wizard.filterChoice = { value: el.value, key: CharEngine.filterKey(CharEngine.filterOptions(draftProfile())) };
    $("wizFinish").disabled = !stepReady();
  } else if (el.id === "homeLevel" && !wizard) {
    // The level warning follows the typing; the level is saved on change.
    $("homeLevelWarn").innerHTML = levelWarning(parseLevel(el.value), activeProfile().act);
  } else if (el.id === "charLevel" && wizard) {
    const n = Number.parseInt(el.value, 10);
    wizard.draft.level = Number.isFinite(n) && n > 0 ? Math.min(n, 100) : null;
    $("levelWarn").innerHTML = levelWarning(wizard.draft.level, wizard.draft.act); // keeps the keyboard up
  }
}

// Name and level on the character screen: saved when the field is left (or
// Enter is pressed), so the keyboard stays up while typing.
const parseLevel = (value) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 100) : null;
};
function saveHomeField(el) {
  const p = activeProfile();
  if (!p || wizard) return;
  const changes = el.id === "homeName" ? { name: el.value.trim() || className(p.classId) } : { level: parseLevel(el.value) };
  persist(CharStore.updateProfile(charState, p.id, changes));
  render();
}

function initCharacterView() {
  const view = document.getElementById("viewCharacter");
  if (!view) return;
  view.addEventListener("click", onCharacterClick);
  view.addEventListener("input", onCharacterInput);
  view.addEventListener("change", (event) => {
    if (event.target.name === "filterChoice") onCharacterInput(event); // older Safari: no input event on radios
    else if (event.target.id === "homeName" || event.target.id === "homeLevel") saveHomeField(event.target);
  });
  document.getElementById("charChip")?.addEventListener("click", onCharacterClick);
}
initCharacterView();
