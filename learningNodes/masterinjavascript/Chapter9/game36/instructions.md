# Game 36 — Full Memory Grid

## Complete Matching System

### What You're Building

A full memory game:

- Shuffled grid
- Multiple pairs
- Win condition
- Reset and replay

This combines everything you've learned so far.

### Concepts Introduced

- Shuffling arrays
- Win detection
- Full game loop

### JavaScript (Core Logic)

```js
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}
```

### Important Note on Shuffling

This shuffle is simple, not perfect. You'll learn better algorithms later—but this is sufficient here.

### Exercises — Game 36

- Add difficulty levels (grid size).
- Track completion.
- Add scoring.
- Persist best results.

### AI Vibe Prompts — Game 36

- “Why isn't this shuffle perfectly random?”
- “How can I detect when all pairs are matched?”
- “What state should reset on replay?”

## Chapter 9 Pattern Summary

Across Games 33–36, you learned:

- Matching requires multiple states.
- Delayed feedback improves UX.
- Locking input prevents bugs.
- Memory games depend on clean state resets.

This chapter tests your discipline, not speed.

## Knowledge Check

### 1) Why must matching games track multiple selections?

**Correct Answer:** Because matches require comparing two or more items.

**Explanation:** A single click doesn't provide enough information. Matching logic depends on storing selections temporarily.

### 2) Why is input locking important in matching games?

**Correct Answer:** To prevent state corruption during transitions.

**Explanation:** Without locking, rapid clicks can trigger logic out of order, breaking the game.

### 3) Why is delayed feedback better than instant feedback for mismatches?

**Correct Answer:** It gives players time to process what they saw.

**Explanation:** Delayed feedback improves learning and reduces confusion.

### 4) What causes most bugs in memory games?

**Correct Answer:** Improper state reset and missing locks.

**Explanation:** Old selections or active timers leaking into new rounds cause unpredictable behavior.

### 5) Why should matched items remain revealed?

**Correct Answer:** To communicate progress and completion.

**Explanation:** Permanent feedback helps players understand game state and success.

## Chapter 9 Takeaways

You can now:

- Build complete memory games.
- Manage complex state transitions.
- Design delayed feedback intentionally.
