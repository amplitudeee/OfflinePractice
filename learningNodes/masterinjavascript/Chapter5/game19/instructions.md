# Game 19 — Shrinking Time Clicker

## Escalating Difficulty

### What You're Building

A clicker game where:

- Each round gives less time.
- The score carries over.
- Difficulty escalates automatically.

### Concepts Introduced

- Round-based game flow
- Progressive difficulty
- Reusing timers safely

### JavaScript (Core Logic)

```js
let round = 1;
let timeLeft = Math.max(5 - round, 1);
```

### Why This Pattern Matters

Many real games use:

- Short early rounds
- Intense late rounds
- Automatic difficulty scaling

This teaches game pacing.

### Exercises — Game 19

- Add a maximum round limit.
- Add round-based rewards.
- Reset difficulty after failure.
- Visualize difficulty progression.

### AI Vibe Prompts — Game 19

- “How can I scale difficulty without making the game impossible?”
- “What patterns help players feel improvement?”
- “How would I refactor this for clarity?”
