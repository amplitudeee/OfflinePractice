"use strict";
/*
 * In town: the app's main screen. A town visit one step at a time
 * (identify → check your items → sell → shop → salvage → stash), then back
 * to the fight: checking, selling and shopping come together, so there is
 * less walking back and forth. Act 1 starts at step 1 to teach the whole
 * visit; from act 2 it starts at step 2 (the Hooded One identifies for free),
 * and every step stays one tap away. Step 2 shows the item check
 * (item-check.js, #viewCheck) under it; step 4 has one vendor search made for the active character
 * (engine.vendorRegex) to paste into both vendors. Loaded after character.js (uses CharEngine, escapeHtml,
 * activeProfile, className, skillName) and before script.js (uses tab,
 * $, render only inside functions).
 */
let townCopyState = null; // null | "copied" | "failed"
const TOWN_STEPS = ["identify", "evaluate", "sell", "shop", "salvage", "stash"];
let townStep = 0; // index in TOWN_STEPS, remembered with the UI state
let townDone = false; // "back to the fight" message on step 1

// Where a town visit starts: act 1 walks through all six steps; from act 2
// it opens on "Check your items".
const townStartStep = (p) => (p && (p.act || 1) >= 2 ? TOWN_STEPS.indexOf("evaluate") : 0);

// Open the item check (town step 2) from anywhere.
function openItemCheck() {
  tab = "town";
  townStep = TOWN_STEPS.indexOf("evaluate");
  townDone = false;
}

const townI18n = {
  heading: "Town visit",
  intro: "Six quick steps, one at a time, then back to the fight.",
  steps: {
    identify: ["Identify", "Identify the magic and rare items you picked up, so you can read their stats. Use a Scroll of Wisdom on each one (Una in town sells them for 25 gold). You only need scrolls until the Hooded One wakes up: in the Cemetery of the Eternals, beat Lachlann, then talk to Una back in town. From then on the Hooded One identifies everything in your bag for free."],
    evaluate: ["Check your items", "Check each item you picked up below: tap what you found and get KEEP, CHECK MARKET, STASH or VENDOR. Wear the upgrades."],
    sell: ["Sell", "Sell everything marked VENDOR to an NPC, and the gear you just replaced. Keep items marked CHECK MARKET: look them up on the <a href=\"https://www.pathofexile.com/trade2\" target=\"_blank\" rel=\"noopener\">official PoE2 trade site</a> and stash the ones that sell for currency. Keep cyan-border items for the Salvage Bench (step 5). Never sell currency: orbs and scrolls are worth more than gold."],
    shop: ["Shop both vendors", "Paste this into the search box of each vendor. Highlighted items have stats your build wants: check them before you buy."],
    salvage: ["Salvage", "Items with a cyan border (quality or sockets, weapons too): if they aren't an upgrade, break them at the Salvage Bench for crafting materials."],
    stash: ["Stash", "Put currency, runes, gems, jewels and items marked STASH or CHECK MARKET in your stash. They're worth more than gold."],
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
  // Act 2 onwards: the Hooded One (woken in act 1) identifies for free.
  identifyFree: "Talk to the Hooded One in town: he identifies every item in your bag for free. Stop buying Scrolls of Wisdom. Only keep a few in your bag to check an item before you get back to town.",
  newAct: "Reached a new act? Tap your character at the top right and pick the act: the advice gets stricter from act 3.",
};
const tt = () => townI18n;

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
  const r = CharEngine.vendorRegex(p);
  const status = townCopyState ? `<p class="hint copy-status" role="status">${townCopyState === "copied" ? t.copied : t.failed}</p>` : "";
  const chips = (list) => list.map((s) => `<li>${escapeHtml(s.name)}</li>`).join("");
  return `<div class="regex-box">${escapeHtml(r.regex)}</div>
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
  const [title, stepText] = t.steps[id];
  // From act 2 the Hooded One identifies for free, so scrolls stop mattering.
  const text = id === "identify" && p && p.act >= 2 ? `${stepText.split(". ")[0]}. ${t.identifyFree}` : stepText;
  // Numbered step buttons: tap any to jump; done ones are ticked.
  const chips = TOWN_STEPS.map(
    (s, i) => `<li><button type="button" class="town-chip ${i === townStep ? "current" : ""} ${i < townStep ? "done" : ""}" data-action="town-step" data-step="${i}" ${i === townStep ? 'aria-current="step"' : ""}>
      <span class="town-chip-n">${i < townStep ? "✓" : i + 1}</span><span>${t.steps[s][0]}</span></button></li>`,
  ).join("");
  const extra = id === "shop" ? vendorBlock(p) : "";
  // The numbered chips name every step, so the step itself has no heading.
  // On "Check your items" the chips are all there is: the item check below
  // explains itself. The "reached a new act?" tip shows on Shop only.
  // The intro is for act 1, where the whole visit is taught.
  const firstAct = !p || (p.act || 1) < 2;
  view.innerHTML = `<div class="guide-panel char-panel town-panel"><h2>${t.heading}</h2>${firstAct ? `<p>${t.intro}</p>` : ""}
    ${townDone ? `<p class="town-done" role="status">${t.doneMessage}</p>` : ""}
    <ol class="town-chips">${chips}</ol>
    ${id === "evaluate" ? "" : `<article class="town-step current" aria-label="${escapeHtml(title)}"><p>${text}</p>${extra}</article>`}
    ${id === "evaluate" ? "" : townNav()}
    ${p && id === "shop" ? `<p class="hint">${t.newAct}</p>` : ""}</div>`;
  // Step 2 (check your items): Back / Next only under the item check, so
  // there is a single pair on screen and nobody scrolls up for it.
  const footer = $("townFooter");
  if (footer) footer.innerHTML = id === "evaluate" ? `<div class="guide-panel town-footer">${townNav()}</div>` : "";
}

// Copies the search shown next to the button: in town, or on the PC page a
// share code opens (script.js), which has no saved character.
async function copyVendorRegex(button) {
  const box = button.parentElement.querySelector(".regex-box");
  if (!box) return;
  const text = box.textContent;
  try {
    await navigator.clipboard.writeText(text);
    townCopyState = "copied";
  } catch {
    // Older Safari / file:// pages: select the text so a long press copies it.
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    townCopyState = document.execCommand && document.execCommand("copy") ? "copied" : "failed";
  }
  render();
}

function onTownClick(event) {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const { action } = el.dataset;
  if (action === "town-copy") return copyVendorRegex(el);
  if (action === "town-to-character") tab = "character";
  else if (action === "town-next") townStep = Math.min(townStep + 1, TOWN_STEPS.length - 1);
  else if (action === "town-back") townStep = Math.max(townStep - 1, 0);
  else if (action === "town-step") townStep = Number(el.dataset.step);
  else if (action === "town-done") {
    townStep = townStartStep(activeProfile());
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
