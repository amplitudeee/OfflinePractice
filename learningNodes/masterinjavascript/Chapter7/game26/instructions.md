# Game 26 — High Score List

## Ordering and Ranking Data

### What You're Building

A high-score board that:

- Stores scores
- Sorts them
- Displays the top results

### Concepts Introduced

- `.sort()`
- Numeric comparison
- Slicing arrays
- Derived state

### JavaScript (Core Logic)

```js
scores.sort((a, b) => b - a);
const topScores = scores.slice(0, 5);
```

### Why Sorting Is Tricky

By default, JavaScript sorts strings, not numbers. A custom comparison is required.

### Exercises — Game 26

- Persist scores with `localStorage`.
- Highlight new high scores.
- Add player names.
- Prevent duplicate entries.

### AI Vibe Prompts — Game 26

- “Why does array.sort behave unexpectedly with numbers?”
- “How can I avoid mutating the original array?”
- “What is derived state?”
