# Game 14 — Reaction Time Test

## Measuring Human Response

### What You're Building

A reaction game:

- The screen waits a random amount of time.
- The user clicks as fast as possible.
- The game measures reaction time in milliseconds.

### Concepts Introduced

- `setTimeout`
- `performance.now()`
- Random delay
- Precise timing

### JavaScript (Core Logic)

```js
let startTime;

setTimeout(() => {
  startTime = performance.now();
  message.textContent = 'CLICK!';
}, delay);

button.addEventListener('click', () => {
  const reaction = performance.now() - startTime;
});
```

### Why `performance.now()` Matters

- More precise than `Date.now()`
- Designed for measuring short durations
- Ideal for games

### Exercises — Game 14

- Track best reaction time.
- Prevent early clicks.
- Add multiple rounds.
- Add difficulty levels (shorter delays).

### AI Vibe Prompts — Game 14

- “Why is performance.now better than Date.now?”
- “How do I block early clicks safely?”
- “How could I average multiple reaction times?”
