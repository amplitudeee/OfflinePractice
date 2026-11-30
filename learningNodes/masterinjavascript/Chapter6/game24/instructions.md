# Game 24 — Precision Entry Game

## Exact Input Under Pressure

### What You're Building

A precision game where:

- The player must enter an exact value.
- They are under time pressure.
- Small errors cause failure.

This combines:

- Input
- Timing
- Validation
- Feedback

### Concepts Introduced

- Exact matching
- Tolerance ranges
- Locking state after submission

### JavaScript (Core Logic)

```js
const diff = Math.abs(playerValue - target);

if (diff <= 0.1) {
  win();
} else {
  lose();
}
```

### Why Tolerance Matters

In many real systems:

- “Close enough” is acceptable.
- Perfection is unrealistic.

This teaches practical validation, not rigid rules.

### Exercises — Game 24

- Adjust tolerance dynamically.
- Add difficulty levels.
- Track best precision.
- Add visual guidance indicators.

### AI Vibe Prompts — Game 24

- “How do I choose fair tolerance ranges?”
- “Why is Math.abs useful here?”
- “How could I visualize precision?”

## Chapter 6 Pattern Summary

Across Games 21–24, you learned:

- Input is unreliable by default.
- Validation comes before logic.
- Clear feedback builds trust.
- Precision can be measured fairly.

This chapter prepares you for real-world JavaScript, not just games.

## Knowledge Check

### 1) Why should input always be validated before use?

**Correct Answer:** Because user input is unpredictable and can break logic.

**Explanation:** Browsers treat input as strings by default. Validation prevents invalid data from corrupting game state.

### 2) Why is `Number.isNaN()` preferred over `isNaN()`?

**Correct Answer:** Because it only returns true for actual `NaN`.

**Explanation:** `isNaN()` performs type coercion, which can cause unexpected results. `Number.isNaN()` is safer and more precise.

### 3) What problem do guard clauses solve?

**Correct Answer:** They prevent invalid states early and simplify logic.

**Explanation:** Guard clauses stop execution immediately when input fails.

The screenshot cuts off during question 3's explanation, so any remaining text or questions aren't included.
