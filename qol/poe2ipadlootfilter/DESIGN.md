# Design decisions (locked)

Condensed from `prompts`. The engine in `script/data-model.js` implements these; `script/data-model.test.js` encodes the worked examples.

**Audience:** first-time PoE 2 players finishing the campaign. No crafting, no item-level reasoning, minimal time in town. The goal is sensible choices fast, not the mathematically best item.

## Character setup (one profile per character, saved in localStorage)

| Step | Input | Required |
|---|---|---|
| 1 | Name + class | yes |
| 2 | Primary skill: class-recommended list + search all; show unlock act | yes |
| 3 | Weapon type: icon cards marked ⭐ best / ✓ viable / required; others allowed with a warning | yes |
| 4 | Campaign act | yes |
| 5 | Character level | optional |
| 6 | Build summary: important mods **with why they matter** | auto |

- Additional skills can be added later. Roles are assigned automatically (primary / secondary / setup / utility) and can be overridden.
- Defence preference comes from class (Sorceress → ES, etc.) and can be changed at any time, including hybrids.
- Changing act shows a dismissible "Changed your main skill?" reminder.
- Multiple character profiles. Export/import comes later.

## Modifier relevance

- Comes from shared **tags** between skills and mods, with skill-specific exceptions (`conditionalTags`).
- 5 tiers: ⭐ exceptional (passes the item alone) · high (counts toward the threshold) · useful · conditional · irrelevant.
- Exceptional is decided by mod **type**, not roll value, and only when it benefits the player's skills.
  - One exception, by the player's request: **sceptre Spirit**. 40%+ increased Spirit (the item shows Spirit 140+; tier 4+, item level 33+) is exceptional, and under 40% is a high stat. These are two checkboxes, so the player still only taps.
  - Every build can spend Spirit on buffs, so sceptre Spirit counts for **any character with a free hand**. Minion builds hold the sceptre as their weapon. Anyone with a one-handed weapon (from the game data; maces, swords and axes count as one-handed because they come both ways) holds it in the other hand for Spirit, and then one Spirit stat is enough. Two-handed weapons (bow, crossbow, staff, quarterstaff, talisman) leave no hand free → sell.
- Secondary skills are capped below the primary. Setup skills may introduce exceptional mods.
- Defence: life, elemental resistances and movement speed (boots) are always high. The preferred AR/EV/ES type is high; other types are conditional.

## Item evaluation (quick; detailed roll check is optional)

1. Unique → unique lookup. Normal → skip.
2. Weapon type unsuited to the primary skill → sell.
3. **Base defence must match** (armour pieces, shields, focus): every defence on the base must be one the character uses, otherwise → sell, even with an exceptional mod. ES-only → ES bases only; Armour/Evasion → Armour, Evasion or Armour/Evasion, never anything with ES. A focus is always ES.
4. Any exceptional mod (or slot exception such as boots MS) → **compare**.
5. Count important (high+) mods of the kinds the slot counts:
   - weapons: offence only
   - armour, jewellery, off-hand: defence + offence
   - the matching base is required, not a bonus: it never counts as a stat, so a magic item needs one real good stat
6. Enough good stats → **compare**, otherwise **sell**. The bar rises from act 3 (the character's saved act), except on weapons and quivers, where few damage stats count:

   | | Acts 1–2 | Act 3+ |
   |---|---|---|
   | Rare armour, jewellery, shield, focus | 2 | 3 |
   | Rare weapon or quiver | 2 | 2 |
   | Magic armour, jewellery, shield, focus | 1 | 2 |
   | Magic weapon or quiver | 1 | 1 |
7. Rarity only gates inspection. Once an item passes, a rare isn't ranked above a magic.

## Town visit

1. Identify → 2. check and equip (Found an item tab) → 3. salvage cyan-border items that aren't upgrades → 4. sell, never currency → 5. shop both vendors.
- **One vendor search per character**, pasted into both vendors. It ORs short fragments of the stats the character wants (from `getItemStats` over every slot it can use), ranked ⭐ → movement speed → life → damage → resistances → rest, and cut to the 250-character search box. Generated fragments never match another campaign mod, a property line or a base name; a contained line ("increased Cast Speed" inside "Allies … increased Cast Speed") is an accepted overlap.
- Salvage stays the loot filter's cyan-border rule; a finer rule is not yet defined.

## Not yet decided

- Salvage rule (which items, if any).
- Unique lookup data source and shape.
- How to verify game data (`verified: false` everywhere) and keep it patch-versioned.
