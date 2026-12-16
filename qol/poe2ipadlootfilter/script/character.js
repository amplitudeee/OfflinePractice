"use strict";
/*
 * Character tab: the setup wizard (class → skill → weapon → act → summary)
 * and the saved-characters screen. Loaded after data-model.js / profiles.js and
 * BEFORE script.js; it uses script.js globals (lang, tab, $, render) only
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
let cardOpen = false; // the status bar's details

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
  en: {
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
    suggested: "Suggested for your class",
    results: "Search results",
    showAll: (n) => `Show all ${n}`,
    noResults: "No skill found with that name.",
    gemLevel: (n) => `Uncut gem level ${n}`,
    weaponTitle: "Which weapon are you using?",
    weaponHelp: (skill) => `Weapons marked ⭐ work best with ${skill}.`,
    needs: (skill, w) => `${skill} needs a ${w}.`,
    best: "⭐ Best",
    viable: "✓ Works",
    other: "Not ideal",
    otherWeapons: "Other weapons",
    explainBest: (skill) => `Rolls the stats ${skill} wants most.`,
    explainViable: (skill) => `Works with ${skill}, but rolls fewer useful stats.`,
    explainOther: (skill) => `${skill} can't make good use of this. You can still pick it.`,
    actTitle: "Where are you in the campaign?",
    actHelp: "Pick the act, or the town you return to.",
    act: (n) => `Act ${n}`,
    level: "Character level (optional)",
    levelWarn: {
      low: (lvl, act, min, max) => `Level ${lvl} is low for act ${act}: its zones are level ${min}–${max}. Monsters will hit hard and you'll get less experience. Going back a zone or two for a few levels helps. You can still continue.`,
      high: (lvl, act, min, max) => `Level ${lvl} is high for act ${act}: its zones are level ${min}–${max}. You'll get less experience here. Check the act is right. You can still continue.`,
    },
    filterTitle: "Set up your loot filter",
    filterHelp: (name) => `The loot filter colours the loot on the ground, so you can see at a glance what's worth picking up. This site then tells you what to do with it in town. This filter is made for ${name}'s weapon and armour.`,
    filterFile: (file) => `File: ${file}`,
    filterHow: "How to install it",
    filterHowPc: "How to install it on the PC",
    filterGetTitle: "Get it on the PC you play on",
    filterCodeHelp: "Loot filters only work in the PC game, so set it up there: open this site on your PC and type this code, or send yourself the link. It opens this filter and your vendor search.",
    filterOnPc: "On your PC right now? Download it here",
    filterOnPhone: "On your phone or tablet? Get a code for your PC",
    filterConfirm: "I confirm that I've installed the loot filter.",
    filterConfirmHelp: "The site can't see your game: tick this once the filter is picked in the game's options.",
    finish: "Finish character setup",
    loadoutTitle: "Recommended equipment",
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
    },
    loadoutAlt: (alt) => `Or a ${alt}: more energy shield and spell stats instead of Spirit.`,
    offhandTitle: "Your off-hand",
    offhandHelp: "★ is our suggestion. Pick another if you prefer: the advice and your loot filter follow it.",
    offhandNames: { focus: "Focus", sceptre: "Sceptre (Spirit)", twoHanded: "Two-handed, no off-hand" },
    twoHandedName: (main) => `Two-handed ${main.toLowerCase()}`,
    summaryTitle: "Your build",
    defence: "Your defence",
    defenceHelp: (cls, d) => `${cls} usually wears ${d}. Change it any time.`,
    exceptional: "⭐ Worth checking on its own",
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
    welcomeSteps: ["Pick your class", "Pick your main skill", "Pick your weapon and off-hand", "Pick your act", "Check your build", "Set up your loot filter"],
    filterAlready: "You've already installed this filter for another character. Make sure it's the one picked in the game's options, then finish.",
    welcomeTime: "Takes a few minutes, most of it installing the loot filter. Everything else in the app depends on it.",
    nextAct: "Next act ▸",
    bar: {
      weapons: "Weapons",
      level: (n) => `Level ${n}`,
      edit: "Edit",
      details: "Details",
      hide: "Hide details",
      town: "Town",
      defence: "Defence",
      noLevel: "Level not set: add it with Edit.",
      switchChar: "Switch character",
    },
    lastAct: "Final act",
    manage: "Edit / switch",
    done: "Done",
    others: "Other characters",
    switchTo: "Switch",
    remove: "Delete",
    confirmDelete: (n) => `Delete ${n}? This can't be undone.`,
    saveFailed: "Couldn't save on this device (private browsing?). Your character will be lost when you close the page.",
    tags: {
      spell: "Spell", attack: "Attack", minion: "Minion", trap: "Trap", totem: "Totem", melee: "Melee",
      projectile: "Projectile", fire: "Fire", cold: "Cold", lightning: "Lightning", chaos: "Chaos", physical: "Physical",
    },
  },
  es: {
    tabTitle: "Tu personaje",
    intro: "Dinos tu clase y tu habilidad principal una vez. Así los consejos de botín sabrán qué te sirve.",
    create: "Crear tu personaje",
    step: (n, total) => `Paso ${n} de ${total}`,
    back: "Atrás",
    next: "Siguiente",
    cancel: "Cancelar",
    save: "Guardar y empezar",
    name: "Nombre del personaje (opcional)",
    classTitle: "¿Qué clase juegas?",
    usually: "Suele usar",
    skillTitle: "¿Cuál es tu habilidad principal de daño?",
    skillHelp: "La habilidad que más usas para matar enemigos. Puedes añadir más después.",
    search: "Buscar todas las habilidades…",
    suggested: "Sugeridas para tu clase",
    results: "Resultados",
    showAll: (n) => `Ver las ${n}`,
    noResults: "No hay habilidades con ese nombre.",
    gemLevel: (n) => `Gema sin tallar nivel ${n}`,
    weaponTitle: "¿Qué arma usas?",
    weaponHelp: (skill) => `Las armas con ⭐ son las mejores para ${skill}.`,
    needs: (skill, w) => `${skill} necesita: ${w}.`,
    best: "⭐ Mejor",
    viable: "✓ Sirve",
    other: "No ideal",
    otherWeapons: "Otras armas",
    explainBest: (skill) => `Tiene las estadísticas que ${skill} más necesita.`,
    explainViable: (skill) => `Funciona con ${skill}, pero tiene menos estadísticas útiles.`,
    explainOther: (skill) => `${skill} no aprovecha bien esta arma. Igual puedes elegirla.`,
    actTitle: "¿En qué parte de la campaña estás?",
    actHelp: "Elige el acto o el pueblo al que vuelves.",
    act: (n) => `Acto ${n}`,
    level: "Nivel del personaje (opcional)",
    levelWarn: {
      low: (lvl, act, min, max) => `El nivel ${lvl} es bajo para el acto ${act}: sus zonas son de nivel ${min}–${max}. Los monstruos pegarán fuerte y ganarás menos experiencia. Volver una o dos zonas para subir unos niveles ayuda. Puedes continuar igualmente.`,
      high: (lvl, act, min, max) => `El nivel ${lvl} es alto para el acto ${act}: sus zonas son de nivel ${min}–${max}. Aquí ganarás menos experiencia. Comprueba que el acto es correcto. Puedes continuar igualmente.`,
    },
    filterTitle: "Configura tu filtro de botín",
    filterHelp: (name) => `El filtro de botín colorea el botín en el suelo, para que veas de un vistazo qué vale la pena recoger. Luego esta web te dice qué hacer con él en el pueblo. Este filtro está hecho para el arma y la armadura de ${name}.`,
    filterFile: (file) => `Archivo: ${file}`,
    filterHow: "Cómo instalarlo",
    filterHowPc: "Cómo instalarlo en el PC",
    filterGetTitle: "Consíguelo en el PC donde juegas",
    filterCodeHelp: "Los filtros de botín solo funcionan en el juego de PC, así que instálalo allí: abre este sitio en tu PC y escribe este código, o envíate el enlace. Abre este filtro y tu búsqueda de tienda.",
    filterOnPc: "¿Estás en tu PC ahora? Descárgalo aquí",
    filterOnPhone: "¿En tu móvil o tableta? Consigue un código para tu PC",
    filterConfirm: "Confirmo que he instalado el filtro de botín.",
    filterConfirmHelp: "La web no puede ver tu juego: márcalo cuando el filtro esté elegido en las opciones del juego.",
    finish: "Terminar la configuración",
    loadoutTitle: "Equipo recomendado",
    mainHand: "Mano principal",
    offHand: "Mano secundaria",
    noOffhand: "Nada: usa las dos manos",
    loadoutWhy: {
      bow: () => "Los arcos llevan un carcaj en la otra mano: añade daño u otras bonificaciones a tus flechas.",
      twoHanded: (main) => `Un arma así (${main}) usa las dos manos, así que no hay mano secundaria. Todo tu daño sale del arma.`,
      wand: () => "La varita lanza tus hechizos. Un cetro en la otra mano da Espíritu, que alimenta mejoras y esbirros.",
      sceptre: (main, off) => `El cetro da Espíritu para tus esbirros y mejoras. En la otra mano, para defenderte: ${off}.`,
      shieldSkill: (main, off, skill) => `${skill} necesita un escudo en la otra mano. El que encaja con tu defensa: ${off}.`,
      martial: (main, off) => `Un arma de una mano (${main}) deja libre la otra para un escudo: más defensa y puedes bloquear. El que encaja con tu defensa: ${off}.`,
      chosenShield: (main, off) => `Tu elección: ${off}, para más defensa, y puedes bloquear.`,
      chosenFocus: () => "Tu elección: un foco, para más escudo de energía y estadísticas de hechizo.",
      chosenSceptre: () => "Tu elección: un cetro, para Espíritu que alimenta mejoras y esbirros.",
      chosenTwoHanded: (main) => `Tu elección: ${main} a dos manos. Golpes más fuertes, sin mano secundaria.`,
    },
    loadoutAlt: (alt) => `O un ${alt}: más escudo de energía y estadísticas de hechizo en lugar de Espíritu.`,
    offhandTitle: "Tu mano secundaria",
    offhandHelp: "★ es nuestra sugerencia. Elige otra si prefieres: los consejos y tu filtro de botín la siguen.",
    offhandNames: { focus: "Foco", sceptre: "Cetro (Espíritu)", twoHanded: "A dos manos, sin mano secundaria" },
    twoHandedName: (main) => `${main} a dos manos`,
    summaryTitle: "Tu build",
    defence: "Tu defensa",
    defenceHelp: (cls, d) => `${cls} suele usar ${d}. Puedes cambiarlo cuando quieras.`,
    exceptional: "⭐ Vale la pena por sí solo",
    exceptionalHelp: "Con uno de estos, el objeto merece compararse aunque no tenga nada más bueno.",
    offence: "Estadísticas de daño a buscar",
    defenceStats: "Estadísticas de supervivencia a buscar",
    ignore: "Normalmente ignorar",
    reminder: "¡Nuevo acto! ¿Cambiaste tu habilidad principal? Actualízala para que los consejos sigan siendo correctos.",
    updateBuild: "Actualizar habilidad",
    noChanges: "Sin cambios",
    edit: "Editar personaje",
    newChar: "Nuevo personaje",
    openGuide: "Revisar un objeto",
    welcomeTitle: "Empieza aquí: crea tu personaje",
    welcomeSteps: ["Elige tu clase", "Elige tu habilidad principal", "Elige tu arma y tu mano secundaria", "Elige tu acto", "Revisa tu build", "Configura tu filtro de botín"],
    filterAlready: "Ya instalaste este filtro para otro personaje. Comprueba que es el elegido en las opciones del juego y termina.",
    welcomeTime: "Lleva unos minutos, casi todo para instalar el filtro de botín. Todo lo demás de la app depende de esto.",
    nextAct: "Siguiente acto ▸",
    bar: {
      weapons: "Armas",
      level: (n) => `Nivel ${n}`,
      edit: "Editar",
      details: "Detalles",
      hide: "Ocultar detalles",
      town: "Pueblo",
      defence: "Defensa",
      noLevel: "Nivel sin indicar: añádelo con Editar.",
      switchChar: "Cambiar de personaje",
    },
    lastAct: "Último acto",
    manage: "Editar / cambiar",
    done: "Listo",
    others: "Otros personajes",
    switchTo: "Cambiar",
    remove: "Borrar",
    confirmDelete: (n) => `¿Borrar a ${n}? No se puede deshacer.`,
    saveFailed: "No se pudo guardar en este dispositivo (¿navegación privada?). Perderás tu personaje al cerrar la página.",
    tags: {
      spell: "Hechizo", attack: "Ataque", minion: "Esbirro", trap: "Trampa", totem: "Tótem", melee: "Cuerpo a cuerpo",
      projectile: "Proyectil", fire: "Fuego", cold: "Frío", lightning: "Rayo", chaos: "Caos", physical: "Físico",
    },
  },
};

// --- helpers -----------------------------------------------------------------
const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const tr = (text) => (text ? text[lang] || text.en : "");
const ct = () => charI18n[lang];
const skillName = (id) => tr(CharEngine.skillData[id]?.name) || id;
const className = (id) => tr(CharEngine.classDefaults[id]?.name) || id;
const weaponName = (id) => tr(CharEngine.weaponNames[id]) || id;
const defenceLabel = (list) => list.map((d) => tr(CharEngine.defenceNames[d])).join(" / ");
// url from CharEngine.skillIconUrl / weaponIconUrl (pictures live in img/).
const icon = (url, cls = "") => {
  return url ? `<img class="${cls}" src="${url}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : "";
};
const activeProfile = () => CharStore.getActive(charState);
// Gold star for a recommended choice; the label is for screen readers.
const recStar = () => `<span class="rec-star" role="img" aria-label="${lang === "es" ? "recomendado" : "recommended"}">★</span>`;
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

function stepReady() {
  const d = wizard.draft;
  return {
    class: Boolean(d.classId), skill: Boolean(d.skillId), weapon: Boolean(d.weapon), act: Boolean(d.act), summary: true,
    filter: draftFilterInstalled() || wizard.filterConfirmedKey === CharEngine.filterKey(CharEngine.filterOptions(draftProfile())),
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

// "Main hand / Off-hand" box with the reason, for the weapon step and summary.
function loadoutBox(profile) {
  const t = ct();
  const l = CharEngine.recommendedLoadout(profile);
  if (!l) return "";
  const main = l.twoHandedGrip ? t.twoHandedName(weaponName(l.main)) : weaponName(l.main);
  const offName = l.shield ? tr(CharEngine.shieldNames[l.shield]) : l.offhand ? weaponName(l.offhand) : "";
  const offIcon = l.offhand ? icon(CharEngine.weaponIconUrl(l.offhand), "loadout-icon") : "";
  const skill = skillName(profile.skills.find((s) => s.role === "primary")?.id);
  const notes = [t.loadoutWhy[l.reason](weaponName(l.main).toLowerCase(), offName, skill)];
  if (l.alternative) notes.push(t.loadoutAlt(weaponName(l.alternative).toLowerCase()));
  return `<section class="loadout" aria-label="${t.loadoutTitle}"><h3>${t.loadoutTitle}</h3>
    <div class="loadout-slots">
      <div class="loadout-slot">${icon(CharEngine.weaponIconUrl(l.main), "loadout-icon")}<span><small>${t.mainHand}</small> <strong>${main}</strong></span></div>
      <div class="loadout-slot">${offIcon}<span><small>${t.offHand}</small> <strong>${l.offhand ? offName : t.noOffhand}</strong></span></div>
    </div>${notes.map((n) => `<p class="note">${escapeHtml(n)}</p>`).join("")}</section>`;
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
        <strong>${tr(cls.name)}</strong>
        <span class="chips">${cls.attributes.map((a) => `<span class="chip attr-${a}">${tr(CharEngine.attributeNames[a])}</span>`).join("")}</span>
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
  return `<h3 class="list-title">${query ? t.results : t.suggested}</h3><div class="skill-list">${shown.map(skillCard).join("")}</div>${more}`;
}

function renderSkillStep() {
  const t = ct();
  const s = CharEngine.skillData[wizard.draft.skillId];
  const info = s
    ? `<div class="skill-info">${icon(CharEngine.skillIconUrl(s.id), "skill-icon big")}<div><strong>${escapeHtml(skillName(s.id))}</strong><span class="chips">${tagChips(s)}</span><p>${escapeHtml(s.description)}</p></div></div>`
    : "";
  return `<h2>${t.skillTitle}</h2><p class="note">${t.skillHelp}</p>${info}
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
  return `<h2>${t.weaponTitle}</h2>
    <p class="note">${required.length ? t.needs(skill, required.map(weaponName).join(" / ")) : t.weaponHelp(skill)}</p>
    <div class="card-grid">${main.map((o) => weaponCard(o, skill)).join("")}</div>
    ${others.length ? `<details class="other-weapons" ${otherOpen}><summary>${t.otherWeapons} (${others.length})</summary><div class="card-grid">${others.map((o) => weaponCard(o, skill)).join("")}</div></details>` : ""}
    ${wizard.draft.weapon ? offhandPicker(draftProfile()) + loadoutBox(draftProfile()) : ""}`;
}

// Off-hand buttons for a one-handed weapon: the suggestion has the gold star,
// the current one is selected. Nothing to pick for bows and two-handers.
function offhandPicker(profile) {
  const t = ct();
  const choices = CharEngine.offhandChoices(profile);
  const l = CharEngine.recommendedLoadout(profile);
  if (!choices.length || !l) return "";
  const label = (c) => (CharEngine.shieldNames[c] ? tr(CharEngine.shieldNames[c]) : t.offhandNames[c]);
  const chips = choices
    .map((c) => {
      const on = c === l.choice;
      return `<button type="button" class="chip-btn ${on ? "selected" : ""}" data-action="pick-offhand" data-id="${c}" aria-pressed="${on}">${label(c)}${c === l.suggested ? recStar() : ""}</button>`;
    })
    .join("");
  return `<h3>${t.offhandTitle}</h3><p class="note">${t.offhandHelp}</p><div class="chip-row offhand-row">${chips}</div>`;
}

function actButtons(current) {
  return CharEngine.acts
    .map(
      (a) => `<button type="button" class="pick-card act-card ${current === a.act ? "selected" : ""}" data-action="pick-act" data-act="${a.act}">
        <strong>${ct().act(a.act)}</strong><small>${escapeHtml(a.town)}</small></button>`,
    )
    .join("");
}

function renderActStep() {
  const t = ct();
  const d = wizard.draft;
  return `<h2>${t.actTitle}</h2><p class="note">${t.actHelp}</p>
    <div class="card-grid acts">${actButtons(d.act)}</div>
    <label class="field narrow">${t.level}<input id="charLevel" type="number" inputmode="numeric" min="1" max="100" value="${d.level ?? ""}"></label>
    <div id="levelWarn">${levelWarning(d.level, d.act)}</div>`;
}

function defencePicker(current, classId) {
  const t = ct();
  const cls = CharEngine.classDefaults[classId];
  const chips = CharEngine.defenceOptions
    .map((opt) => {
      const on = opt.length === current.length && opt.every((d) => current.includes(d));
      const usual = opt.length === cls.defences.length && opt.every((d) => cls.defences.includes(d));
      return `<button type="button" class="chip-btn ${on ? "selected" : ""}" data-action="pick-defence" data-defences="${opt.join(",")}" aria-pressed="${on}">${defenceLabel(opt)}${usual ? recStar() : ""}</button>`;
    })
    .join("");
  return `<h3>${t.defence}</h3><p class="note">${t.defenceHelp(tr(cls.name), defenceLabel(cls.defences))}</p><div class="chip-row">${chips}</div>`;
}

// The stats a character wants. `onlyExceptional`: just the ⭐ list (setup
// step 5, kept short; the full lists are on the character screen).
function renderSummary(profile, { onlyExceptional = false } = {}) {
  const t = ct();
  const sum = CharEngine.getBuildSummary(profile, lang);
  const rows = (list) =>
    list.map((m) => `<li><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.reason)}</span></li>`).join("");
  const exceptional = sum.exceptional.length ? `<section class="sum-block exceptional"><h3>${t.exceptional}</h3><p class="note">${t.exceptionalHelp}</p><ul>${rows(sum.exceptional)}</ul></section>` : "";
  if (onlyExceptional) return exceptional;
  return `${exceptional}
    <section class="sum-block"><h3>${t.offence}</h3><ul>${rows(sum.offence)}</ul></section>
    <section class="sum-block"><h3>${t.defenceStats}</h3><ul>${rows(sum.defence)}</ul></section>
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

// Step 5: only what's new here. Class, skill, weapon and equipment were
// shown in steps 1-4, and the level warning on step 4.
function renderSummaryStep() {
  const p = draftProfile();
  return `<h2>${ct().summaryTitle}</h2>${defencePicker(p.defences, p.classId)}${renderSummary(p, { onlyExceptional: true })}`;
}

// Last step for a new character with an unconfirmed filter: download it,
// read how to install it, and confirm. Finish stays disabled until ticked.
function renderFilterStep() {
  const t = ct();
  const p = draftProfile();
  const f = { options: CharEngine.filterOptions(p), name: p.name };
  const checked = stepReady();
  const already = draftFilterInstalled();
  // Phone or tablet: the code to open it on the PC comes first. PC: the
  // download and the install steps. A link switches if the guess is wrong.
  const head = `<h2>${t.filterTitle}</h2><p class="note">${t.filterHelp(escapeHtml(p.name))}</p>
    ${already ? `<p class="town-done" role="status">${t.filterAlready}</p>` : ""}`;
  const download = `<div class="actions"><button type="button" class="primary big" data-action="wiz-filter-download">⬇ ${copy[lang].filter.download}</button>
    <span class="hint">${t.filterFile(CharEngine.filterFileName(f.options))}</span></div>`;
  const steps = `${filterInstallSteps(f.options)}<p class="hint">${copy[lang].filter.console}</p>`;
  const body = onHandheld()
    ? `<h3>${t.filterGetTitle}</h3><p class="note">${t.filterCodeHelp}</p>${filterLinkBox(p)}
      <details class="filter-how"><summary>${t.filterHowPc}</summary>${steps}</details>`
    : `${download}<h3>${t.filterHow}</h3>${steps}`;
  const swap = `<p><button type="button" class="link-btn" data-action="filter-device">${onHandheld() ? t.filterOnPc : t.filterOnPhone}</button></p>`;
  return `${head}${body}
    <label class="confirm-row"><input type="checkbox" id="filterConfirm" ${checked ? "checked" : ""} ${already ? "disabled" : ""}><span>${t.filterConfirm}</span></label>
    <p class="hint">${t.filterConfirmHelp}</p>${swap}`;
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
  return `<div class="guide-panel char-panel">${banner}${buildHeader(p)}
    <div class="actions"><button type="button" class="primary" data-action="open-guide">${t.done}</button>
    <button type="button" class="secondary" data-action="edit">${t.edit}</button>
    <button type="button" class="secondary" data-action="new">${t.newChar}</button>
    <button type="button" class="secondary danger" data-action="delete" data-id="${escapeHtml(p.id)}">${t.remove}</button></div>
    <h3>${t.actTitle}</h3><div class="card-grid acts">${actButtons(p.act)}</div>
    ${defencePicker(p.defences, p.classId)}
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

// "Mace + Tower Shield": the recommended weapons, main hand first.
function loadoutLabel(profile) {
  const l = CharEngine.recommendedLoadout(profile);
  if (!l) return weaponName(profile.weapon);
  if (l.twoHandedGrip) return ct().twoHandedName(weaponName(l.main));
  const off = l.shield ? tr(CharEngine.shieldNames[l.shield]) : l.offhand ? weaponName(l.offhand) : "";
  return off ? `${weaponName(l.main)} + ${off}` : weaponName(l.main);
}

// Compact status bar: who, what they use, where they are; details on demand.
function renderCharCard() {
  const card = $("charCard");
  if (!card) return;
  const p = activeProfile();
  if (!p || wizard) {
    card.innerHTML = "";
    return;
  }
  const t = ct();
  const b = t.bar;
  const skillId = p.skills.find((s) => s.role === "primary")?.id;
  const acts = CharEngine.acts;
  const town = acts.find((a) => a.act === p.act)?.town || "";
  const last = p.act >= (acts[acts.length - 1]?.act || 6);
  const name = escapeHtml(p.name || className(p.classId));
  const who = [className(p.classId), escapeHtml(skillName(skillId))].filter((x) => x !== name).join(" · ");
  const where = [t.act(p.act), p.level ? b.level(p.level) : ""].filter(Boolean).join(" | ");
  const l = CharEngine.recommendedLoadout(p);
  const why = l ? t.loadoutWhy[l.reason](weaponName(l.main).toLowerCase(), l.shield ? tr(CharEngine.shieldNames[l.shield]) : weaponName(l.offhand || ""), skillName(skillId)) : "";
  const details = cardOpen
    ? `<div class="status-details" id="statusDetails">
        <dl>
          <div><dt>${b.town}</dt><dd>${escapeHtml(town)}</dd></div>
          <div><dt>${b.defence}</dt><dd>${defenceLabel(p.defences)}</dd></div>
          <div><dt>${b.weapons}</dt><dd>${escapeHtml(loadoutLabel(p))}${why ? `<small>${escapeHtml(why)}</small>` : ""}</dd></div>
        </dl>
        ${p.level ? "" : `<p class="hint">${b.noLevel}</p>`}
        <div class="actions"><button type="button" class="secondary" data-action="manage">${b.switchChar}</button></div>
      </div>`
    : "";
  card.innerHTML = `<div class="status-bar">
    ${icon(CharEngine.skillIconUrl(skillId), "status-icon")}
    <div class="status-text">
      <p class="status-who"><strong>${name}</strong>${who ? ` <span>${who}</span>` : ""}</p>
      <p class="status-gear"><span class="status-label">${b.weapons}:</span> <span class="status-weapons">${escapeHtml(loadoutLabel(p))}</span> <span class="status-where">${where}</span></p>
    </div>
    <div class="status-actions">
      <button type="button" class="primary" data-action="next-act" ${last ? "disabled" : ""}>${last ? t.lastAct : t.nextAct}</button>
      <button type="button" class="secondary" data-action="edit">${b.edit}</button>
      <button type="button" class="secondary" data-action="card-details" aria-expanded="${cardOpen}" aria-controls="statusDetails">${cardOpen ? b.hide : b.details} ${cardOpen ? "▴" : "▾"}</button>
    </div>
  </div>${details}${reminderBlock()}`;
}

function renderCharacter() {
  renderCharCard();
  const view = $("viewCharacter");
  if (!view) return;
  const t = ct();
  const warning = saveFailed ? `<p class="result warn">${t.saveFailed}</p>` : "";
  if (wizard) view.innerHTML = warning + renderWizard();
  else if (hasCharacters()) view.innerHTML = warning + renderHome();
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
    tab = "character";
    cardOpen = false;
  } else if (action === "card-details") cardOpen = !cardOpen;
  else if (action === "next-act") {
    const p = activeProfile();
    const result = CharStore.setAct(charState, charState.activeId, p.act + 1);
    persist(result.state);
    actReminder = result.remind;
  }
  else if (action === "pick-class") {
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
    }
  } else if (action === "pick-defence") {
    const defences = el.dataset.defences.split(",");
    if (wizard) d.defences = defences;
    else persist(CharStore.updateProfile(charState, charState.activeId, { defences }));
  } else if (action === "wiz-next" && stepReady()) wizard.step += 1;
  else if (action === "wiz-back") wizard.step -= 1;
  else if (action === "wiz-cancel") wizard = null;
  else if (action === "wiz-filter-download") {
    const p = draftProfile();
    downloadFilter({ options: CharEngine.filterOptions(p), name: p.name });
    return;
  } else if (action === "filter-copy") {
    copyFilterLink(el);
    return;
  } else if (action === "filter-share") {
    shareFilterLink(el);
    return;
  } else if (action === "filter-device") {
    deviceOverride = !onHandheld();
  } else if (action === "wiz-save") {
    if (currentStep() === "filter" && !stepReady()) return; // the button is disabled too
    const saved = draftProfile();
    if (currentStep() === "filter") confirmFilter(CharEngine.filterOptions(saved));
    persist(CharStore.upsertProfile(charState, saved));
    wizard = null;
    actReminder = false;
    tab = "town"; // the town visit is the app's main screen
    townStep = 0;
  } else if (action === "switch") {
    persist(CharStore.setActive(charState, id));
    actReminder = false;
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
  else if (action === "open-guide") {
    openItemCheck();
    render();
    return;
  }
  render();
  if (["wiz-next", "wiz-back", "new", "edit", "reminder-update", "manage", "wiz-save"].includes(action)) window.scrollTo({ top: 0 });
}

function onCharacterInput(event) {
  const el = event.target;
  if (el.id === "charName" && wizard) wizard.draft.name = el.value;
  else if (el.id === "skillSearch") {
    // Redraw only the list so the search box keeps focus while typing.
    skillQuery = el.value;
    $("skillList").innerHTML = renderSkillList();
  } else if (el.id === "filterConfirm" && wizard) {
    // Remembered for this filter only: going back and changing weapon or
    // defence unticks it. Updates the button in place (keeps focus).
    wizard.filterConfirmedKey = el.checked ? CharEngine.filterKey(CharEngine.filterOptions(draftProfile())) : null;
    $("wizFinish").disabled = !stepReady();
  } else if (el.id === "charLevel" && wizard) {
    const n = Number.parseInt(el.value, 10);
    wizard.draft.level = Number.isFinite(n) && n > 0 ? Math.min(n, 100) : null;
    $("levelWarn").innerHTML = levelWarning(wizard.draft.level, wizard.draft.act); // keeps the keyboard up
  }
}

function initCharacterView() {
  const view = document.getElementById("viewCharacter");
  if (!view) return;
  view.addEventListener("click", onCharacterClick);
  view.addEventListener("input", onCharacterInput);
  view.addEventListener("change", (event) => {
    if (event.target.id === "filterConfirm") onCharacterInput(event); // older Safari: no input event on checkboxes
  });
  document.getElementById("charCard")?.addEventListener("click", onCharacterClick);
}
initCharacterView();
