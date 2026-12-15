"use strict";
/*
 * Town tab: a short checklist for each town visit, with one vendor search
 * made for the active character (engine.vendorRegex) to paste into both
 * vendors. Loaded after character.js (uses CharEngine, escapeHtml,
 * activeProfile, className, skillName) and before script.js (uses lang, tab,
 * $, render only inside functions).
 */
let townCopyState = null; // null | "copied" | "failed"

const townI18n = {
  en: {
    heading: "Town visit",
    intro: "Five quick steps, then back to the fight.",
    steps: {
      identify: ["1. Identify", "Identify the magic and rare items you picked up, so you can read their stats."],
      check: ["2. Check and equip", "Check each one on the Found an item tab. Wear the upgrades; the rest is for selling."],
      checkButton: "Check an item",
      salvage: ["3. Salvage", "Items with a cyan border (quality or sockets, weapons too): if they aren't an upgrade, break them at the Salvage Bench."],
      sell: ["4. Sell", "Sell everything marked Sell. Never sell currency: orbs and scrolls are worth more than gold."],
      shop: ["5. Shop both vendors", "Paste this into the search box of each vendor. Highlighted items have stats your build wants: check them before you buy."],
    },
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
    intro: "Cinco pasos rápidos y de vuelta al combate.",
    steps: {
      identify: ["1. Identificar", "Identifica los objetos mágicos y raros que recogiste para poder leer sus estadísticas."],
      check: ["2. Revisar y equipar", "Revisa cada uno en la pestaña Encontré un objeto. Ponte las mejoras; el resto es para vender."],
      checkButton: "Revisar un objeto",
      salvage: ["3. Desguazar", "Objetos con borde cian (calidad o engarces, también armas): si no son una mejora, desgúazalos en el Salvage Bench."],
      sell: ["4. Vender", "Vende todo lo marcado Véndelo. Nunca vendas moneda: los orbes y pergaminos valen más que el oro."],
      shop: ["5. Comprar en ambos vendedores", "Pega esto en la búsqueda de cada vendedor. Los objetos resaltados tienen estadísticas que tu build quiere: revísalos antes de comprar."],
    },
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

function townStep([title, text], extra = "") {
  return `<article class="town-step"><h2>${title}</h2><p>${text}</p>${extra}</article>`;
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
  view.innerHTML = `<div class="guide-panel char-panel town-panel"><h2>${t.heading}</h2><p>${t.intro}</p>
    ${townStep(t.steps.identify)}
    ${townStep(t.steps.check, `<div class="actions"><button type="button" class="secondary" data-action="town-to-check">${t.steps.checkButton}</button></div>`)}
    ${townStep(t.steps.salvage)}
    ${townStep(t.steps.sell)}
    ${townStep(t.steps.shop, vendorBlock(p))}
    ${p ? `<p class="hint">${t.newAct}</p>` : ""}</div>`;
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
  if (action === "town-copy") copyVendorRegex();
  else if (action === "town-to-check" || action === "town-to-character") {
    tab = action === "town-to-check" ? "check" : "character";
    townCopyState = null;
    render();
    window.scrollTo({ top: 0 });
  }
}

function initTownView() {
  const view = document.getElementById("viewTown");
  if (view) view.addEventListener("click", onTownClick);
}
initTownView();
