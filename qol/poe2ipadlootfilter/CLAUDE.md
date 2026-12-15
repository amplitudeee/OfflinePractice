# PoE 2 Loot & Town Helper

Static, no-build web page (made for iPad and phone) that helps beginner Path of Exile 2 players on their first campaign: set up a character, read loot-filter colours, plan town trips, and check whether a dropped item is worth keeping. Bilingual: English (default) and Spanish. It is part of the `OfflinePractice` learning repo and is meant to be hosted on GitHub Pages.

## Files

- `index.html`: the page shell. It holds only empty containers (`#appTitle`, `#charCard`, the `#tabs` buttons, `#viewCharacter` / `#viewTown` / `#viewCheck` / `#townFooter` / `#viewColors`), and the JS fills them in. Layout: the character card always sits on top, with two tabs below it: In town (the main screen) and Loot filter. The item check (`#viewCheck`) is step 2 of the town visit and shows under it, with that step's Back / Next repeated in `#townFooter`. The character card is a compact status bar (icon, name, class · skill, "Weapons: Mace + Targe", "Act 2 | Level 24", and Next act / Edit / Details); Details opens the town, defences, weapon reason and "Switch character". The character screen is not a tab: Switch character opens it, Edit opens the wizard. Scripts load in this order: `skill-data.js`, `search-data.js`, `unique-data.js`, `item-data.js`, `item-guide.js`, `data-model.js`, `profiles.js`, `character.js`, `item-check.js`, `town.js`, then `script.js`.
- `script/script.js` (~230 lines): the shell and the Ground tab. Plain globals, no modules.
  - Top: `lang`, `tab`, `lootData` (filter colour → meaning, with `es`/`en` text) and `copy` (UI strings, keyed `copy.es` / `copy.en`).
  - `render()` is the single redraw entry point. With no character saved, or while the setup wizard is open, it shows only the character screen (setup first: advice is wrong without a character). Otherwise it shows the card, the tabs and the view for `tab` (`town` | `colors` | `character`), plus the item check when the town visit is on its "evaluate" step. It saves `lang`, `tab` and `townStep` to `localStorage` (`poe2-helper.ui`); an old saved `tab: "check"` opens the item check step so the app reopens where it was, then calls `renderCharacter` (which also draws the card), `renderColors`, `renderTown` and `renderItemCheck`. `renderColors` also draws the "Your loot filter" panel: a download of `buildLootFilter` for the active character, a link for the PC (`?filter=<weapon>&def=<a.b>[&spirit=1]` opens only the filter, no character needed), install and update steps (strings in `copy.*.filter`). Keep `lootData` in step with the filter's colours.
  - The bottom of the file wires up the language and tab buttons, opens the Character tab if no character is saved, and calls `render()`.
- `script/data-model.js`: the recommendation engine, wrapped in a UMD-style block so it works both in the browser (`window.PoeRecommendationEngine`) and in Node (`require`). It holds the four data structures (`skillData`, `modifierData`, `equipmentRules`, `classDefaults`) plus `createProfile`, `getSuggestedSkills`, `searchSkills`, `getModifierRelevance`, `getWeaponOptions`, `getChecklist`, `getBuildSummary`, `evaluateItem`, `getItemStats` (the stats the item check offers: only those that can change the verdict on that slot; a test checks that hidden stats never can), `requiredStats`, `sceptreUse`, `vendorRegex`, plus `evaluateUnique` / `uniquesFor` / `judgeLine` (a stat line → modifier template, marked good, drawback, special or plain), `evaluateRune` / `runeSockets`, `itemAdvice`, `recommendedLoadout` (main hand + off-hand from `weaponHands`: bow → quiver, other two-handers → none, wand → Spirit sceptre or focus, one-handed martial → the shield of the character's defences, shown in the wizard and first in the item check's off-hand list), `levelCheck` (warns, never blocks, when the level is more than 3 + floor(level/16) outside the act's `zoneMin`–`zoneMax`), and the campaign loot filter: `filterOptions(profile)`, `filterWeaponClasses` and `buildLootFilter(options)` (weapon classes and shield from the weapon and defences, armour by `BaseArmour`/`BaseEvasion`/`BaseEnergyShield`, flasks, charms, runes; class names are the game's filter names). Change `FILTER_VERSION` whenever the rules change: the site shows it so players know to download again. `filterKey` / `filterFileName` give one key and file per weapon + defence set (`poe2-helper-wand-es.filter`), so several filters can sit in the game folder. Skills come from the generated `skill-data.js`; tests use Spark, Frostbolt, Lightning Arrow, Rolling Slam and Raise Zombie. Game data is marked `verified: false`.
  - `classDefaults` lists the 10 released classes. Marauder and Templar are left out because the game data only has unused placeholder ascendancies for them. Each class has default defences, attributes, `recommendedSkills` (shown first) and `signatureTags` (for example Duelist `sword`, Mercenary `crossbow`), which rank the rest of the suggested skills.
  - Icons are local: `skillIconUrl(id)` → `img/skills/<id>.webp`, `weaponIconUrl(type)` → `img/weapons/<type>.webp`, `slotIconUrl(slot)` → `img/slots/<slot>.webp` (helmet, chest, gloves, boots, belt, ring, amulet). A missing image hides itself.
- `script/item-check.js`: the item check ("Is this item worth keeping?"), step 2 of the town visit. One screen for the active character; it starts over when the active character changes. It starts with "What did you find?": gear goes rarity → slot (→ weapon type or base defence) → tick stats, and a unique goes slot → pick it from pictures (with a name filter); currency, gems, jewels, runes, flasks and other items are picked from pictures and get advice (runes show one card per family, since Lesser/Greater/Perfect tiers share the same effects; a rune that doesn't help is "Stash it", never sold). "What did you find?" puts Gear in its own left column (`.kind-layout`, narrow panels stack it on top through a container query). Recommended choices (defence types here and in the wizard) get a gold `recStar()` and no other highlight. Each answer scrolls to the next question (and ticking a stat scrolls down to show the whole result and "Check another item"), and the verdict bar stays pinned to the bottom of the screen. Same pattern as `character.js` (one delegated click listener on `#viewCheck`, strings in `checkI18n`) and it uses `character.js` helpers, so it loads after it.
- `script/town.js`: In town, the main screen. A 6-step town visit shown one step at a time (identify, check your items, salvage, stash, sell, shop; `TOWN_STEPS`, `townStep`, `openItemCheck()` jumps to step 2), ending with "Back to the fight", and one vendor search per character from `vendorRegex` (stat fragments ranked ⭐ → movement speed → life → damage → resistances, cut to the 250-character search box), with a copy button. Strings in `townI18n`.
- `script/item-guide.js`: hand-written, bilingual advice for non-gear items (categories → items with a verdict and advice; `onlyFor` tailors it to martial or caster weapons). Each item's `name` is its exact English in-game name, used to find its picture.
- `script/unique-data.js`: generated campaign uniques from poe2wiki (see Commands), licensed CC BY-NC-SA 3.0 and credited in the app. Never edit it by hand.
- `script/item-data.js`: generated pictures for the item guide and every campaign rune with its effects per socket kind (see Commands). Never edit it by hand.
- `script/search-data.js`: generated search fragments per `modifierData` entry (see Commands). Never edit it by hand.
- `script/skill-data.js`: generated skill data (see Commands). Never edit it by hand.
- `script/profiles.js`: saved characters in `localStorage` (key `poe2-helper.characters`). These are pure functions that return a new state object; only `loadState` and `saveState` touch storage. Loading never throws, so a broken save can't lock anyone out.
- `script/character.js`: the character status bar (`renderCharCard`, `loadoutLabel`, `cardOpen` for Details), the welcome screen, the setup wizard (class → skill → weapon → act → summary → loot filter; the filter step shows only for a new character whose filter the player hasn't confirmed: download, install steps, and a tick box that enables Finish; confirmations are stored per `filterKey` under `poe2-helper.filter`, apart from the characters, and editing never asks) and the saved-characters screen. It uses one delegated click/input listener on `#viewCharacter` (`data-action` attributes), its strings are in `charI18n`, and user text goes through `escapeHtml`. It loads before `script.js` and uses that file's globals (`lang`, `tab`, `$`, `render`) only inside functions.
- `img/skills/`, `img/weapons/`, `img/slots/`, `img/uniques/` and `img/items/`: game pictures downloaded by `tools/fetch-icons.js` (about 9.5 MB, 7 MB of it uniques; pictures load lazily). They are committed so the page works without RePoE.
- `../d-s-campaign.filter` (in `qol/`, outside this folder): the original hand-made Duelist & Sorceress filter. `buildLootFilter` keeps its rule order and colours; the site doesn't serve the file.
- `data/slot-mods.json` and `data/slot-mods.md`: generated reference data (see Commands).
- `tools/`: Node scripts that read the RePoE PoE2 export (`repoe.js` is the shared loader). They are not loaded by the page.
- `DESIGN.md`: the locked design decisions in condensed form. Read this instead of `prompts`.
- `script/data-model.test.js` and `script/profiles.test.js`: tests using Node's built-in test runner.
- `css/styles.css`: all styles (dark theme, `#0f1115`). The `.hidden` class toggles views.
- `prompts`: a long design-discussion log (~3000 lines). Don't read it in full. Grep for "Decision" to find the agreed design choices.

## Commands

- Run the tests: `node --test script/data-model.test.js script/profiles.test.js` (run from this folder). Running `node --test script/` fails because Node treats the folder as a single file. One test checks that every skill and weapon icon exists in `img/`.
- Rebuild slot mods: `node tools/build-slot-mods.js` downloads the RePoE PoE2 export and writes `data/slot-mods.json` and `data/slot-mods.md`, which list every prefix and suffix that can roll on each slot and base type. These files are reference data for checking `modifierData`; the page doesn't load them.
- Rebuild skills: `node tools/build-skill-data.js` writes `script/skill-data.js`, which holds every skill gem a player can cut (tags, attributes, gem tier, the weapon requirements the export has, icon path, description), plus the act list (with each act's story-zone level range `zoneMin`/`zoneMax`), weapon and slot icon paths and `weaponHands` (one-, two- or either-handed per weapon type, used by `sceptreUse`). It contains game facts only. Our advice lives in `data-model.js`: `defaultWeapons()` by skill type, `skillOverrides` for what the export lacks (melee weapon needs, Spark's Cold Infusion), and `classDefaults`.
- Rebuild vendor search fragments: `node tools/build-search.js` writes `script/search-data.js`. For each modifier it finds the shortest text pieces (spaces written as `.`) that match its mods and no other campaign mod, property line or base item name (`tools/search-lib.js`); `--check` only reports. A test fails if a fragment stops matching its mods or starts matching others.
- Rebuild uniques: `node tools/build-uniques.js` reads the poe2wiki Cargo API (items with rarity unique, required level ≤ 65) and joins the RePoE base items (defences, two-handed) and unique art. Variable mods keep only the wiki's summary line.
- Rebuild items: `node tools/build-items.js` finds a picture for every `item-guide.js` item by name and writes every rune that drops in the campaign (drop level ≤ 65) with its effects from `augments.json`. It fails if a guide name isn't in the game data.
- Download icons: `node tools/fetch-icons.js` saves any missing picture into `img/` (skills, weapons, uniques, items and runes). `--force` downloads them all again; `--prune` deletes pictures nothing uses any more.
- After each game patch, run in this order:
  1. `node tools/build-skill-data.js`
  2. `node tools/build-uniques.js` and `node tools/build-items.js`
  3. `node tools/fetch-icons.js --prune`
  4. `node tools/build-slot-mods.js`
  5. `node tools/sync-appears-on.js` (it rewrites every `appearsOn` in `data-model.js`; `--check` only reports)
  6. `node tools/build-search.js`
  7. the tests
  
  A failing "sources exist" test means the patch renamed or removed a mod, so fix that entry's `sources`. `node tools/sync-appears-on.js --unmapped` lists campaign mods that no entry uses yet. If a new class is released, add it to `classDefaults`.
- Each `modifierData` entry is one checkbox. Its `sources` are exact texts from `data/slot-mods.md`, and `appearsOn` is generated from them, so never edit `appearsOn` by hand.
- Preview the page: open `index.html` in a browser. There is no build step and no dependencies.

## Conventions

- Keep it vanilla HTML/CSS/JS, with no frameworks, bundlers or npm packages.
- Every user-facing string needs both `es` and `en` versions (in `copy`, `charI18n`, `checkI18n`, `townI18n`, `item-guide.js` or the data entries). Unique and rune names and stat lines are English only (game and wiki data). English is the default (`let lang = "en"` at the top of `script.js`). Skill names are English only for now.
- UI changes follow the pattern of changing state and then calling `render()`. Get elements with `$(id)`.
- Keep game logic and data in `data-model.js` so it stays testable in Node, and keep DOM code in `script.js` / `character.js` / `item-check.js` / `town.js`. Add or update a test when engine rules change.
- The target devices are iPad and phone, so use touch-friendly controls and no hover-only interactions.

## Design direction (from `prompts`)

The site is planned as five systems, each building on the one before:

1. Build Setup (done: Character tab)
2. Modifier Relevance
3. Equipment Tracking
4. Loot Evaluation (first version: Found an item tab)
5. Town Management (first version: Town tab with a vendor search per character)

Modifier relevance should come from **shared tags** between skills and modifiers (for example, Spark has `spell` / `lightning` / `projectile` / `duration`), not from hand-made lists for each skill. Unusual skill mechanics are handled as exceptions. Characters are saved in `localStorage` (no accounts). Next steps: adding more skills to a profile and equipment memory (compare with what's worn).
