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
- Secondary skills are capped below the primary. Setup skills may introduce exceptional mods.
- Defence: life, elemental resistances and movement speed (boots) are always high. The preferred AR/EV/ES type is high; other types are conditional.

## Item evaluation (quick; detailed roll check is optional)

1. Unique → unique lookup. Normal → skip.
2. Weapon type unsuited to the primary skill → sell.
3. Any exceptional mod (or slot exception such as boots MS) → **compare**.
4. Count important (high+) mods of the kinds the slot counts:
   - weapons: offence only
   - armour, jewellery, off-hand: defence + offence
   - a preferred base defence counts as +1
5. Magic ≥ 1, rare ≥ 2 → **compare**, otherwise **sell**.
6. Rarity only gates inspection. Once an item passes, a rare isn't ranked above a magic.
7. An off-preference base still passes on its mods, but is flagged `offPreference`. The UI says "recommended: the one matching your defence" and warns about the life/res it gives up.

Town: compare / sell / keep currency / inspect uniques. Salvage only clearly worthwhile items (rule not yet defined).

## Not yet decided

- Salvage rule (which items, if any).
- Unique lookup data source and shape.
- Whether a preferred base alone (no useful mods) should pass a rare.
- How to verify game data (`verified: false` everywhere) and keep it patch-versioned.
