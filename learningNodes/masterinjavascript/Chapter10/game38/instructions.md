# Game 38 — Catch the Target

## Moving + Random Positioning

### What You're Building

A target that:

- Appears in random positions.
- Must be caught by the player.
- Moves after each successful catch.

### Concepts Introduced

- Random positioning within bounds
- Combining movement and randomness
- Simple scoring

### JavaScript (Core Logic)

```js
function moveTarget() {
  const x = Math.random() * 300;
  const y = Math.random() * 200;

  target.style.transform = `translate(${x}px, ${y}px)`;
}
```

### Key Insight

Movement doesn't have to be continuous. It can also be event-driven.

### Exercises — Game 38

- Increase target size with difficulty.
- Add a timer per catch.
- Add score streaks.
- Prevent unreachable positions.

### AI Vibe Prompts — Game 38

- “How do I keep targets within bounds?”
- “Why should random positioning respect element size?”
- “How can I add visual feedback on catch?”
