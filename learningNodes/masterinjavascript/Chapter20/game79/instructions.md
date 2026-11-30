# Game 79 — State Recovery Game

## Resetting Without Reloading

### What You're Building

A game that:

- Detects broken state.
- Resets itself safely.
- Resumes play without a refresh.

### Concepts Introduced

- State validation
- Recovery paths
- Controlled resets

### JavaScript (Core Logic)

```js
if (state.lives < 0) {
  resetGame();
}
```

### Design Insight

Reloading the page is not recovery. Recovery is intentional state repair.

### Exercises — Game 79

- Detect impossible states.
- Add recovery warnings.
- Log recovery events.
- Test mid-game resets.

### AI Vibe Prompts — Game 79

- “What makes a state invalid?”
- “How do I reset safely?”
- “When should recovery trigger?”
