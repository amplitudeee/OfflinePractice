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
  - Every build can spend Spirit on buffs, so sceptre Spirit counts for **any character with a free hand**. Minion builds hold the sceptre as their weapon. Anyone with a one-handed weapon holds it in the other hand for Spirit, and then one Spirit stat is enough. Two-handed weapons (bow, crossbow, staff, quarterstaff, talisman) leave no hand free → sell.
  - Warrior and Duelist with a mace, sword or axe: the suggestion is two-handed (no off-hand), since it clears the campaign fast; a shield is a pick.
- Off-hand choice: the wizard suggests an off-hand (gold star) and the player may pick another: a shield kind, focus, sceptre, or two-handed for a mace, sword or axe. With no pick the free hand still counts for a Spirit sceptre (so the default loot filter keeps Sceptres). Picking a shield, focus or two-handed fills the hand: no Spirit sceptre, and the filter shows only the picked off-hand, in its own file.
- Secondary skills are capped below the primary. Setup skills may introduce exceptional mods.
- Defence: life, elemental resistances and movement speed (boots) are always high. The preferred AR/EV/ES type is high; other types are conditional.

## Item evaluation (quick; detailed roll check is optional)

First question: **what did you find?** Gear, or one of the non-gear kinds below. Gear then asks for the name colour.

1. Unique → pick it from pictures (see Uniques). Normal → skip.
2. Weapon type unsuited to the primary skill → sell.
3. **Base defence must share one of yours** (armour pieces, shields, focus), `baseFit`: every defence on the base is one the character uses → preferred; one of theirs plus another → partial (half its defence still helps, so the stats decide, same bar). The item check stars only the exact defence set (Monk: Evasion/ES) and gives every other base that shares a defence a green ✓ (as weapons show "✓ Works"); the defence picker does the same against the class default; none of theirs → sell, even with an exceptional mod. ES Sorceress: ES ★, ES/Evasion and Armour/ES ✓, Armour, Evasion or Armour/Evasion sold. A focus is always ES. The loot filter matches: section 11 shows exact bases, section 12 (a little smaller) any base with one of the character's defences. (Changed 2026-12-16; before, mixed bases were sold.)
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

## Uniques

- Data comes from poe2wiki (Cargo API, `tools/build-uniques.js`), credited in the app (CC BY-NC-SA 3.0). Item names and stat lines stay English.
- A unique is judged **like a rare of the same slot**: weapon type, off-hand and base rules first, then its stat lines mapped onto `modifierData` and counted with the act-scaled rare bar.
  - A drawback on a stat the character wants ("-#% to Fire Resistance", "reduced maximum Life") counts −1 and is marked ⚠.
  - Lines we can't map are shown as ✦ special effects to read; if the unique fails, the player is told to try it anyway when a special line clearly helps.
  - Quivers are only for bows; other off-hands need a free hand.
- Passing unique above the current act's monster level → **keep for later** (stash until that act); otherwise **try it on**.
- A unique that fails is never vendored on our say-so → **check market** (some are worth a lot, others nothing; we know no prices).

## Four outcomes

Every item verdict is one of: **KEEP** (useful for this character), **CHECK MARKET** (may be worth currency to other players: look it up on the official trade site, orange-red accent), **STASH** (save for later), **VENDOR** (safe to sell to an NPC).
- A rare that would be vendored is CHECK MARKET when it has a stat many builds want (skill levels, boots movement speed, 40%+ sceptre Spirit, +Spirit), ticked in the stat list or in a "Before you sell it" question, or is a rare sceptre from act 3 on. Magic and normal items stay VENDOR.
- Never invent prices; when value is uncertain, say check the market.

## Non-gear items (no crafting)

- Currency, gems, jewels, flasks/charms and trial or endgame items get one hand-written advice each (`script/item-guide.js`): use it, keep it, stash it, sell it or leave it. Advice may depend on the weapon (Whetstone for martial weapons, Etcher for wand, staff or sceptre).
- Basic and trade currency is always kept, never spent on random items. Quality currency, jeweller's orbs and Artificer's orbs are used on the character's own gear and main skill.
- Runes: effects come from the game data per socket kind. Every character can use armour sockets; wand/staff users get the caster effect, other weapons the martial effect, sceptres none. A rune whose effect is at least "useful" somewhere → use it; otherwise sell.

## Town visit

1. Identify → 2. check your items → 3. sell (VENDOR items; never currency; CHECK MARKET items are looked up first) → 4. shop both vendors → 5. salvage cyan-border items that aren't upgrades → 6. stash. Checking, selling and shopping sit together to cut walking.
- Act 1 walks through all six steps; from act 2 a visit opens on step 2 (the Hooded One identifies for free), and every step stays one tap away.
- **One vendor search per character**, pasted into both vendors. It ORs short fragments of the stats the character wants (from `getItemStats` over every slot it can use), ranked ⭐ → movement speed → life → damage → resistances → rest, and cut to the 250-character search box. Generated fragments never match another campaign mod, a property line or a base name; a contained line ("increased Cast Speed" inside "Allies … increased Cast Speed") is an accepted overlap.
- Salvage stays the loot filter's cyan-border rule; a finer rule is not yet defined.

## Not yet decided

- Salvage rule (which items, if any).
- How to verify game data (`verified: false` everywhere) and keep it patch-versioned.
