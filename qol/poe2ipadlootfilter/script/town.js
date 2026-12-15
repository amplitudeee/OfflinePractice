"use strict";
/*
 * In town: the app's main screen. A town visit one step at a time
 * (identify → check your items → salvage → stash → sell → shop), then back
 * to the fight. Step 2 shows the item check (item-check.js, #viewCheck) under
 * it; step 6 has one vendor search made for the active character
 * (engine.vendorRegex) to paste into both vendors. Loaded after character.js (uses CharEngine, escapeHtml,
 * activeProfile, className, skillName) and before script.js (uses lang, tab,
 * $, render only inside functions).
 */
let townCopyState = null; // null | "copied" | "failed"
const TOWN_STEPS = ["identify", "evaluate", "salvage", "stash", "sell", "shop"];
let townStep = 0; // index in TOWN_STEPS, remembered with the UI state
let townDone = false; // "back to the fight" message on step 1

// Open the item check (town step 2) from anywhere.
function openItemCheck() {
  tab = "town";
  townStep = TOWN_STEPS.indexOf("evaluate");
  townDone = false;
}

const townI18n = {
  en: {
    heading: "Town visit",
    intro: "Six quick steps, one at a time, then back to the fight.",
    stepOf: (n, total) => `Step ${n} of ${total}`,
    steps: {
      identify: ["Identify", "Identify the magic and rare items you picked up, so you can read their stats."],
      evaluate: ["Check your items", "Check each item you picked up below: tap what you found and get Keep, Sell or Leave it. Wear the upgrades."],
      salvage: ["Salvage", "Items with a cyan border (quality or sockets, weapons too): if they aren't an upgrade, break them at the Salvage Bench for crafting materials."],
      stash: ["Stash", "Put currency, runes, gems, jewels and items marked Keep for later in your stash. They're worth more than gold."],
      sell: ["Sell", "Sell everything marked Sell, and the gear you just replaced. Never sell currency: orbs and scrolls are worth more than gold."],
      shop: ["Shop both vendors", "Paste this into the search box of each vendor. Highlighted items have stats your build wants: check them before you buy."],
    },
    back: "Back",
    next: (name) => `Next: ${name}`,
    done: "⚔️ Back to the fight",
    doneMessage: "All done. Good hunting! Next time you're in town, start here.",
    copy: "📋 Copy vendor search",
    copied: "✅ Copied! Paste it into the vendor's search box.",
    failed: "Couldn't copy: hold your finger on the text above to copy it.",
    length: (n, max) => `${n} of ${max} characters`,
    highlights: "Highlights",
    left: "Didn't fit (less important)",
    noChar: "Create your character to get a vendor search made for your build.",
    toCharacter: "Create your character",
    newAct: "Reached a new act? Tap Next act on your character card at the top: the advice gets stricter from act 3.",
  },
  es: {
    heading: "Visita al pueblo",
    intro: "Seis pasos rápidos, uno a uno, y de vuelta al combate.",
    stepOf: (n, total) => `Paso ${n} de ${total}`,
    steps: {
      identify: ["Identificar", "Identifica los objetos mágicos y raros que recogiste para poder leer sus estadísticas."],
      evaluate: ["Revisar tus objetos", "Revisa abajo cada objeto que recogiste: toca lo que encontraste y verás Guárdalo, Véndelo o Déjalo. Ponte las mejoras."],
      salvage: ["Desguazar", "Objetos con borde cian (calidad o engarces, también armas): si no son una mejora, desgúazalos en el Salvage Bench para obtener materiales."],
      stash: ["Guardar en el alijo", "Guarda en el alijo la moneda, las runas, las gemas, las joyas y los objetos marcados Guárdalo para más tarde. Valen más que el oro."],
      sell: ["Vender", "Vende todo lo marcado Véndelo y el equipo que acabas de reemplazar. Nunca vendas moneda: los orbes y pergaminos valen más que el oro."],
      shop: ["Comprar en ambos vendedores", "Pega esto en la búsqueda de cada vendedor. Los objetos resaltados tienen estadísticas que tu build quiere: revísalos antes de comprar."],
    },
    back: "Atrás",
    next: (name) => `Siguiente: ${name}`,
    done: "⚔️ De vuelta al combate",
    doneMessage: "Listo. ¡Buena caza! La próxima vez que estés en el pueblo, empieza aquí.",
    copy: "📋 Copiar búsqueda de tienda",
    copied: "✅ ¡Copiado! Pégalo en la búsqueda del vendedor.",
    failed: "No se pudo copiar: mantén el dedo sobre el texto de arriba para copiarlo.",
    length: (n, max) => `${n} de ${max} caracteres`,
    highlights: "Resalta",
    left: "No cupo (menos importante)",
    noChar: "Crea tu personaje para obtener una búsqueda de tienda hecha para tu build.",
    toCharacter: "Crear personaje",
    newAct: "¿Llegaste a un acto nuevo? Toca Siguiente acto en la tarjeta de tu personaje arriba: los consejos se vuelven más exigentes desde el acto 3.",
  },
};
const tt = () => townI18n[lang];

// Back / Next (or "back to the fight" on the last step).
function townNav() {
  const t = tt();
  const last = townStep === TOWN_STEPS.length - 1;
  const back = townStep > 0 ? `<button type="button" class="secondary" data-action="town-back">${t.back}</button>` : "";
  const next = last
    ? `<button type="button" class="primary" data-action="town-done">${t.done}</button>`
    : `<button type="button" class="primary" data-action="town-next">${t.next(t.steps[TOWN_STEPS[townStep + 1]][0])}</button>`;
  return `<div class="actions town-nav">${back}${next}</div>`;
}

function vendorBlock(p) {
  const t = tt();
  if (!p)
    return `<p class="hint">${t.noChar}</p><div class="actions"><button type="button" class="primary" data-action="town-to-character">${t.toCharacter}</button></div>`;
  const r = CharEngine.vendorRegex(p, lang);
  const status = townCopyState ? `<p class="hint copy-status" role="status">${townCopyState === "copied" ? t.copied : t.failed}</p>` : "";
  const chips = (list) => list.map((s) => `<li>${escapeHtml(s.name)}</li>`).join("");
  return `<div class="regex-box" id="vendorRegex">${escapeHtml(r.regex)}</div>
    <p class="hint">${t.length(r.regex.length, r.limit)}</p>
    <button type="button" class="copy-btn" data-action="town-copy">${t.copy}</button>${status}
    <details class="sum-block town-highlights"><summary>${t.highlights} (${r.included.length})</summary><ul>${chips(r.included)}</ul>
    ${r.left.length ? `<h3>${t.left}</h3><ul>${chips(r.left)}</ul>` : ""}</details>`;
}

function renderTown() {
  const view = $("viewTown");
  if (!view) return;
  const t = tt();
  const p = activeProfile();
  const id = TOWN_STEPS[townStep];
  const [title, text] = t.steps[id];
  // Numbered step buttons: tap any to jump; done ones are ticked.
  const chips = TOWN_STEPS.map(
    (s, i) => `<li><button type="button" class="town-chip ${i === townStep ? "current" : ""} ${i < townStep ? "done" : ""}" data-action="town-step" data-step="${i}" ${i === townStep ? 'aria-current="step"' : ""}>
      <span class="town-chip-n">${i < townStep ? "✓" : i + 1}</span><span>${t.steps[s][0]}</span></button></li>`,
  ).join("");
  const extra = id === "shop" ? vendorBlock(p) : "";
  view.innerHTML = `<div class="guide-panel char-panel town-panel"><h2>${t.heading}</h2><p>${t.intro}</p>
    ${townDone ? `<p class="town-done" role="status">${t.doneMessage}</p>` : ""}
    <ol class="town-chips">${chips}</ol>
    <article class="town-step current"><p class="progress">${t.stepOf(townStep + 1, TOWN_STEPS.length)}</p><h2>${title}</h2><p>${text}</p>${extra}</article>
    ${townNav()}
    ${p ? `<p class="hint">${t.newAct}</p>` : ""}</div>`;
  // Under the item check (step 2): the same Back / Next, so nobody scrolls up.
  const footer = $("townFooter");
  if (footer) footer.innerHTML = id === "evaluate" ? `<div class="guide-panel town-footer">${townNav()}</div>` : "";
}

async function copyVendorRegex() {
  const p = activeProfile();
  if (!p) return;
  const text = CharEngine.vendorRegex(p, lang).regex;
  try {
    await navigator.clipboard.writeText(text);
    townCopyState = "copied";
  } catch {
    // Older Safari / file:// pages: select the text so a long press copies it.
    const box = $("vendorRegex");
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    townCopyState = document.execCommand && document.execCommand("copy") ? "copied" : "failed";
  }
  renderTown();
}

function onTownClick(event) {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const { action } = el.dataset;
  if (action === "town-copy") return copyVendorRegex();
  if (action === "town-to-character") tab = "character";
  else if (action === "town-next") townStep = Math.min(townStep + 1, TOWN_STEPS.length - 1);
  else if (action === "town-back") townStep = Math.max(townStep - 1, 0);
  else if (action === "town-step") townStep = Number(el.dataset.step);
  else if (action === "town-done") {
    townStep = 0;
    townDone = true;
  } else return;
  if (action !== "town-done") townDone = false;
  townCopyState = null;
  render();
  window.scrollTo({ top: 0 });
}

function initTownView() {
  document.getElementById("viewTown")?.addEventListener("click", onTownClick);
  document.getElementById("townFooter")?.addEventListener("click", onTownClick);
}
initTownView();
