# Game 62 — Modular Game Logic

## Separating Responsibilities

### What You're Building

A game where logic is split into:

- Input handling
- Game state
- Rendering

### Concepts Introduced

- Separation of concerns
- Modular thinking
- File/function responsibility

### JavaScript (Core Structure)

```js
function handleInput(action) {}

function updateState(action) {}

function render() {}
```

### Why This Matters

When everything lives in one place:

- Bugs multiply.
- Changes ripple everywhere.
- Testing becomes painful.

Modularity gives control.

### Exercises — Game 62

- Move all rendering into one function.
- Move input handling into another.
- Prevent logic from touching the DOM directly.
- Add logging for state changes.

### AI Vibe Prompts — Game 62

- “What is separation of concerns in simple terms?”
- “How do I know if a function has too many responsibilities?”
- “What bugs does modularity prevent?”
