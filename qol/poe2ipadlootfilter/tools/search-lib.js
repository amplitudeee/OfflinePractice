"use strict";
/*
 * Finds, for each modifierData entry, the shortest search fragments that
 * highlight its mods in the in-game vendor / stash search and nothing else
 * that can roll in the campaign. Shared by tools/build-search.js and the tests.
 *
 * The game search is case-insensitive and treats "|" as "or". Spaces would
 * split the search into separate words, so a space in a fragment is written
 * as "." (any one character).
 */
const { campaignIndex } = require("./slot-mods-lib.js");

// 4+ letters: 3-letter pieces like "mor" also hit item names ("Morbid …").
const MIN_LENGTH = 4;
const MAX_LENGTH = 30;

// Lines every item shows besides its mods. A fragment must not match these,
// or it would highlight every item of a base type.
const PROPERTY_LINES = [
  "Armour: 120", "Evasion Rating: 120", "Energy Shield: 120", "Spirit: 100", "Block chance: 25%",
  "Physical Damage: 12-24", "Fire Damage: 12-24", "Cold Damage: 12-24", "Lightning Damage: 1-24", "Chaos Damage: 12-24",
  "Critical Hit Chance: 5.00%", "Attacks per Second: 1.20", "Reload Time: 0.80", "Weapon Range: 1.1",
  "Requires: Level 12, 12 Str, 12 Dex, 12 Int", "Quality: +12%", "Item Level: 12", "Charm Slots: 1",
  "Rarity: Rare", "Rarity: Magic", "Unidentified", "Corrupted",
];

// "+# to maximum Life" → "+12 to maximum life" (what an item really shows)
const asShown = (line) => line.replace(/#/g, "12").toLowerCase();
const toPattern = (fragment) => fragment.replace(/ /g, ".");
const patternRegex = (pattern) => new RegExp(pattern, "i");

// Candidate fragments: runs of letters and inner spaces taken from the mod
// text itself (numbers and symbols vary or need escaping).
function* candidates(line) {
  const text = line.toLowerCase();
  for (let start = 0; start < text.length; start++) {
    for (let len = MIN_LENGTH; len <= MAX_LENGTH && start + len <= text.length; len++) {
      const piece = text.slice(start, start + len);
      if (!/^[a-z][a-z ]*[a-z]$/.test(piece)) {
        if (/[^a-z ]/.test(piece)) break; // grows past a number or symbol
        continue;
      }
      yield { piece, start };
    }
  }
}

// → { [modId]: { fragments: [patterns], uncovered: [source texts] } }
// extraLines: more text a fragment must not match (e.g. base item names).
// A wanted line that sits entirely inside another mod's line ("#% increased
// Cast Speed" in "Allies in your Presence have #% increased Cast Speed") can't
// avoid it; that overlap is accepted rather than leaving the stat out.
function deriveSearch(modifierData, slotMods, extraLines = []) {
  const index = campaignIndex(slotMods); // text (" / " joins hybrid lines) → slots
  const allTexts = [...index.keys()];
  const out = {};
  for (const [id, mod] of Object.entries(modifierData)) {
    const wanted = mod.sources.filter((s) => index.has(s));
    const wantedSet = new Set(wanted);
    const wantedLines = wanted.flatMap((s) => s.split(" / ")).map(asShown);
    const unwanted = [
      ...allTexts.filter((t) => !wantedSet.has(t)).flatMap((t) => t.split(" / ")).map(asShown)
        .filter((line) => !wantedLines.some((w) => line.includes(w))),
      ...PROPERTY_LINES.map((l) => l.toLowerCase()),
      ...extraLines.map((l) => l.toLowerCase()),
    ];
    const isClean = (pattern) => {
      const re = patternRegex(pattern);
      return !unwanted.some((line) => re.test(line));
    };
    const covers = (pattern, source) => {
      const re = patternRegex(pattern);
      return source.split(" / ").some((line) => re.test(asShown(line)));
    };

    // Shortest clean fragment from each start position of each wanted line.
    const pool = new Map();
    for (const source of wanted) {
      for (const line of source.split(" / ")) {
        let lastStart = -1;
        for (const { piece, start } of candidates(line)) {
          if (start === lastStart) continue; // already found the shortest here
          const pattern = toPattern(piece);
          if (pool.has(pattern) || !isClean(pattern)) continue;
          pool.set(pattern, wanted.filter((s) => covers(pattern, s)));
          lastStart = start;
        }
      }
    }

    // Fallback for lines whose only distinctive parts sit on both sides of a
    // number ("…Presence have #% increased Attack Speed"): "have.*atta".
    for (const source of wanted) {
      if ([...pool.values()].some((covered) => covered.includes(source))) continue;
      let best = null;
      for (const line of source.split(" / ")) {
        const parts = line.toLowerCase().split("#");
        const pieces = (text) => {
          const out = new Set();
          for (let a = 0; a < text.length; a++)
            for (let len = 3; len <= 8 && a + len <= text.length; len++) {
              const p = text.slice(a, a + len);
              if (/^[a-z][a-z ]*[a-z]$/.test(p)) out.add(toPattern(p));
            }
          return [...out];
        };
        for (let i = 0; i < parts.length; i++)
          for (let j = i + 1; j < parts.length; j++) {
            const left = pieces(parts[i]);
            const right = pieces(parts[j]);
            for (const p of left)
              for (const q of right) {
                const pattern = `${p}.*${q}`;
                if (best && pattern.length >= best.length) continue;
                if (isClean(pattern) && covers(pattern, source)) best = pattern;
              }
          }
      }
      if (best) pool.set(best, wanted.filter((s) => covers(best, s)));
    }

    // Greedy cover: most sources per character, shortest first, no dots preferred.
    const left = new Set(wanted);
    const fragments = [];
    while (left.size) {
      let best = null;
      for (const [pattern, covered] of pool) {
        const gain = covered.filter((s) => left.has(s)).length;
        if (!gain) continue;
        const score = [gain / (pattern.length + 1), -pattern.length, -(pattern.match(/\./g) || []).length];
        if (!best || score[0] > best.score[0] || (score[0] === best.score[0] && (score[1] > best.score[1] || (score[1] === best.score[1] && (score[2] > best.score[2] || (score[2] === best.score[2] && pattern < best.pattern))))))
          best = { pattern, covered, score };
      }
      if (!best) break;
      fragments.push(best.pattern);
      best.covered.forEach((s) => left.delete(s));
    }
    out[id] = { fragments, uncovered: [...left] };
  }
  return out;
}

module.exports = { deriveSearch, PROPERTY_LINES, asShown };
