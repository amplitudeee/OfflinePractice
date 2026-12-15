# PoE 2 Loot & Town Helper

Static, no-build web page (made for iPad) that helps beginner Path of Exile 2 players read loot-filter colours, manage inventory and town trips, and judge rare items. Bilingual: English (default) and Spanish. It is part of the `OfflinePractice` learning repo and is meant to be hosted on GitHub Pages.

## Files

- `index.html`: the page shell. It holds only empty containers (`#appTitle`, the tab buttons, `#viewCharacter` / `#viewColors` / `#viewInventory` / `#viewTown` / `#viewRares`), and the JS fills them in. Scripts load in this order: `skill-data.js`, `data-model.js`, `profiles.js`, `character.js`, then `script.js`.
- `script/script.js` (~2850 lines): all UI code. Plain globals, no modules.
  - Top: `lang`, `tab`, `lootData` (filter colour → meaning, with `es`/`en` text), `regexString`, and `copy` (all UI strings, keyed `copy.es` / `copy.en`).
  - `render()` (~L307) is the single redraw entry point. It sets the tabs and visibility, syncs the Rares build panel from the active character (`syncBuildFromCharacter`), and then calls `renderCharacter`, `renderColors`, `renderTown`, `renderGuide` (Inventory tab) and `renderRareCheck`.
  - Inventory guide: `renderGuide`, the stat picker, `getArmorRecommendedStats` and `getWeaponRecommendedStats`.
  - `rareItemData` (~L801–2525) is a large data table. Search it; don't read it in full.
  - Rares tab: `rareI18n`, the roll-range helpers, and `renderBuildPanel` / `bindBuildPanel`, which call `window.PoeRecommendationEngine`.
  - The bottom of the file wires up the language and tab buttons and calls `render()`.
- `script/data-model.js`: the recommendation engine, wrapped in a UMD-style block so it works both in the browser (`window.PoeRecommendationEngine`) and in Node (`require`). It holds the four data structures (`skillData`, `modifierData`, `equipmentRules`, `classDefaults`) plus `createProfile`, `getModifierRelevance`, `getWeaponOptions`, `getChecklist`, `evaluateItem`, and a legacy `getRecommendations` adapter used by the current Rares-tab panel. Skills come from the generated `skill-data.js`; tests use Spark, Frostbolt, Lightning Arrow, Rolling Slam and Raise Zombie. Game data is marked `verified: false`.
- `script/profiles.js`: saved characters in `localStorage` (key `poe2-helper.characters`). These are pure functions that return a new state object; only `loadState` and `saveState` touch storage. Loading never throws, so a broken save can't lock anyone out.
- `script/character.js`: the Character tab, with the 5-step setup wizard (class → skill → weapon → act → summary) and the saved-characters screen. It uses one delegated click/input listener on `#viewCharacter`, its strings are in `charI18n`, and user text goes through `escapeHtml`. It loads before `script.js` and uses that file's globals (`lang`, `tab`, `# PoE 2 Loot & Town Helper

Static, no-build web page (made for iPad) that helps beginner Path of Exile 2 players read loot-filter colours, manage inventory and town trips, and judge rare items. Bilingual: English (default) and Spanish. It is part of the `OfflinePractice` learning repo and is meant to be hosted on GitHub Pages.

## Files

- `index.html`: the page shell. It holds only empty containers (`#appTitle`, the tab buttons, `#viewCharacter` / `#viewColors` / `#viewInventory` / `#viewTown` / `#viewRares`), and the JS fills them in. Scripts load in this order: `skill-data.js`, `data-model.js`, `profiles.js`, `character.js`, then `script.js`.
- `script/script.js` (~2850 lines): all UI code. Plain globals, no modules.
  - Top: `lang`, `tab`, `lootData` (filter colour → meaning, with `es`/`en` text), `regexString`, and `copy` (all UI strings, keyed `copy.es` / `copy.en`).
  - `render()` (~L307) is the single redraw entry point. It sets the tabs and visibility, syncs the Rares build panel from the active character (`syncBuildFromCharacter`), and then calls `renderCharacter`, `renderColors`, `renderTown`, `renderGuide` (Inventory tab) and `renderRareCheck`.
  - Inventory guide: `renderGuide`, the stat picker, `getArmorRecommendedStats` and `getWeaponRecommendedStats`.
  - `rareItemData` (~L801–2525) is a large data table. Search it; don't read it in full.
  - Rares tab: `rareI18n`, the roll-range helpers, and `renderBuildPanel` / `bindBuildPanel`, which call `window.PoeRecommendationEngine`.
  - The bottom of the file wires up the language and tab buttons and calls `render()`.
- `script/data-model.js`: the recommendation engine, wrapped in a UMD-style block so it works both in the browser (`window.PoeRecommendationEngine`) and in Node (`require`). It holds the four data structures (`skillData`, `modifierData`, `equipmentRules`, `classDefaults`) plus `createProfile`, `getModifierRelevance`, `getWeaponOptions`, `getChecklist`, `evaluateItem`, and a legacy `getRecommendations` adapter used by the current Rares-tab panel. Skills come from the generated `skill-data.js`; tests use Spark, Frostbolt, Lightning Arrow, Rolling Slam and Raise Zombie. Game data is marked `verified: false`.
, `render`) only inside functions.
- `DESIGN.md`: the locked design decisions in condensed form. Read this instead of `prompts`.
- `script/data-model.test.js` and `script/profiles.test.js`: tests using Node's built-in test runner.
- `css/styles.css`: all styles (dark theme, `#0f1115`). The `.hidden` class toggles views.
- `prompts`: a long design-discussion log (~3000 lines). Don't read it in full. Grep for "Decision" to find the agreed design choices.

## Commands

- Run the tests: `node --test script/data-model.test.js script/profiles.test.js` (run from this folder). Running `node --test script/` fails because Node treats the folder as a single file.
- Rebuild game data: `node tools/build-slot-mods.js` downloads the RePoE PoE2 export and writes `data/slot-mods.json` and `data/slot-mods.md`, which list every prefix and suffix that can roll on each slot and base type. These files are reference data for checking `modifierData`; the page doesn't load them.
- Rebuild skills: `node tools/build-skill-data.js` writes `script/skill-data.js`, which holds every skill gem a player can cut (tags, attributes, gem tier, the weapon requirements the export has, icon path, description). The page loads it before `data-model.js`. It contains game facts only. Our advice lives in `data-model.js`: `defaultWeapons()` by skill type, `skillOverrides` for what the export lacks (melee weapon needs, Spark's Cold Infusion), and `classDefaults.recommendedSkills`. Never edit `skill-data.js` by hand.
- After each game patch: run `node tools/build-skill-data.js` and `node tools/build-slot-mods.js`, then `node tools/sync-appears-on.js` (it rewrites every `appearsOn` in `data-model.js`; `--check` only reports), then the tests. A failing "sources exist" test means the patch renamed or removed a mod, so fix that entry's `sources`. `node tools/sync-appears-on.js --unmapped` lists campaign mods that no entry uses yet.
- Each `modifierData` entry is one checkbox. Its `sources` are exact texts from `data/slot-mods.md`, and `appearsOn` is generated from them, so never edit `appearsOn` by hand.
- Preview the page: open `index.html` in a browser. There is no build step and no dependencies.

## Conventions

- Keep it vanilla HTML/CSS/JS, with no frameworks, bundlers or npm packages.
- Every user-facing string needs both `es` and `en` versions (in `copy`, `rareI18n` or the data entries). English is the default (`let lang = "en"` at the top of `script.js`).
- UI changes follow the pattern of changing state and then calling `render()`. Get elements with `$(id)`.
- Keep game logic and data in `data-model.js` so it stays testable in Node, and keep DOM code in `script.js`. Add or update a test when engine rules change.
- The target device is an iPad, so use touch-friendly controls and no hover-only interactions.

## Design direction (from `prompts`)

The site is planned as five systems, each building on the one before:

1. Build Setup
2. Modifier Relevance
3. Equipment Tracking
4. Loot Evaluation
5. Town Management

Modifier relevance should come from **shared tags** between skills and modifiers (for example, Spark has `spell` / `lightning` / `projectile` / `duration`), not from hand-made lists for each skill. Unusual skill mechanics are handled as exceptions. Characters are saved in `localStorage` (no accounts). Game art (skill and weapon icons) is linked from the RePoE site via `iconUrl()`, and a missing image hides itself. Next steps: an item-check screen built on `evaluateItem` to replace the Rares-tab logic, adding additional skills to a profile, and a unique lookup.
