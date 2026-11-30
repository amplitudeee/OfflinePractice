# Game 35 — Match with Delay

## Intentional Waiting

### What You're Building

A memory game where:

- Mismatched cards stay visible briefly.
- The player must wait.
- Cards flip back after a delay.

This improves usability and fairness.

### Concepts Introduced

- `setTimeout` for delayed logic
- Temporary locking
- Clean reset after delay

### JavaScript (Core Logic)

```js
locked = true;

setTimeout(() => {
  hideCards();
  locked = false;
}, 800);
```

### Why Delay Matters

Immediate flips:

- Feel abrupt
- Confuse players

Delayed feedback:

- Gives time to process
- Improves learning
- Feels polished

### Exercises — Game 35

- Adjust delay length.
- Add a visual countdown.
- Prevent reset during delay.
- Animate card flips.

### AI Vibe Prompts — Game 35

- “How do I prevent clicks during delay?”
- “Why should delay logic be centralized?”
- “What happens if multiple timeouts overlap?”
