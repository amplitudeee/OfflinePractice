# Game 63 — Central State Manager

## One Source of Truth

### What You're Building

A game that:

- Stores all state in one object.
- Updates state through controlled functions.
- Renders from state only.

### Concepts Introduced

- Single source of truth
- Controlled state mutations
- Predictable updates

### JavaScript (Core Idea)

```js
const state = {
  score: 0,
  level: 1,
  playing: false
};

function setState(updates) {
  Object.assign(state, updates);
  render();
}
```

### Key Insight

If state lives everywhere, bugs hide everywhere.

Centralizing state:

- Simplifies reasoning.
- Improves debugging.
- Enables scaling.

### Exercises — Game 63

- Move all variables into `state`.
- Prevent direct state mutation.
- Log state changes.
- Add a `resetState()` function.

### AI Vibe Prompts — Game 63

- “Why is global state dangerous?”
- “How does centralized state reduce bugs?”
- “What's the difference between state and UI?”
