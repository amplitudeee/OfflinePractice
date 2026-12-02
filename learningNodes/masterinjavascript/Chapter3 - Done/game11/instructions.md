# Game 11 — Random Color Match

## Random Choice from Arrays

### What You're Building

- JavaScript randomly selects a color.
- The player tries to match it.
- Feedback shows success or failure.

### Concepts Introduced

- Random array indexing
- Separating data from logic
- Controlled randomness with constraints

### JavaScript (Core Logic)

```js
const colors = ['red', 'blue', 'green', 'yellow'];
const choice = colors[Math.floor(Math.random() * colors.length)];
```

### Why This Pattern Matters

This pattern is used everywhere:

- Enemy selection
- Loot drops
- Random events
- Shuffled decks

### Exercises — Game 11

- Add more colors.
- Prevent the same color from repeating twice.
- Add difficulty levels (more options).
- Track accuracy percentage.

### AI Vibe Prompts — Game 11

- “How do I avoid repeating the last random choice?”
- “Why is array length used instead of a fixed number?”
- “How could I weight certain colors?”