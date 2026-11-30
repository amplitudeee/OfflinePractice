# Game 28 — Item Collector

## Inventory Systems

### What You're Building

A simple collector game:

- Items appear.
- The player collects them.
- Inventory grows over time.

### Concepts Introduced

- Adding and removing items
- Preventing duplicates
- Inventory rendering

### JavaScript (Core Logic)

```js
if (!inventory.includes(item)) {
  inventory.push(item);
}
```

### Why This Matters

Inventories exist everywhere:

- Power-ups
- Achievements
- Progress tracking

Arrays are the foundation.

### Exercises — Game 28

- Add inventory limits.
- Allow item removal.
- Track rare items.
- Add sorting/filtering.

### AI Vibe Prompts — Game 28

- “How do I prevent duplicates efficiently?”
- “When should I use objects instead of arrays?”
- “How can inventory affect gameplay?”

## Chapter 7 Pattern Summary

Across Games 25–28, you learned:

- Arrays store game history.
- Arrays represent sequences.
- Arrays power scoreboards.
- Arrays enable scaling complexity.

You've crossed an important line. You are now building systems, not isolated interactions.

## Knowledge Check

### 1) Why are arrays ideal for tracking game history?

**Correct Answer:** Because they store ordered collections of values over time.

**Explanation:** Games often care about what happened previously, not just the current value. Arrays preserve order.

### 2) Why does `.sort()` need a comparison function for numbers?

**Correct Answer:** Because JavaScript sorts values as strings by default.

**Explanation:** Without a comparison function, `"10"` would come before `"2"`, which breaks numeric ranking.

### 3) What causes most bugs in sequence-based games?

**Correct Answer:** Index mismatches between player input and sequence state.

**Explanation:** If index tracking player progress desynchronizes, correct input may be marked wrong.

### 4) Why should inventory systems prevent duplicates?

**Correct Answer:** To preserve balance and meaningful progression.

**Explanation:** Unlimited duplicates can break difficulty and scoring systems.

### 5) When should you reset an array completely?

**Correct Answer:** When starting a new round or new game.

**Explanation:** Old state leaking into new rounds causes unpredictable behavior.

## Chapter 7 Takeaways

You can now:

- Model game history
- Track progression
- Build memory-based systems
- Design scalable mechanics

Arrays are where JavaScript games truly level up.
