# Game 30 — Tile Reveal Game

## Hidden State and Discovery

### What You're Building

A tile game where:

- Tiles start hidden.
- Clicking reveals content.
- Revealed state is tracked.

### Concepts Introduced

- Hidden vs. visible state
- Conditional rendering
- Preventing double actions

### JavaScript (Core Logic)

```js
if (revealed[index]) return;

revealed[index] = true;
```

### Key Insight

Games often rely on what the player can't see yet. Hidden state is a powerful mechanic.

### Exercises — Game 30

- Add reveal animations.
- Track reveal count.
- Prevent clicking revealed tiles.
- Add reset with reshuffle.

### AI Vibe Prompts — Game 30

- “Why should revealed tiles be locked?”
- “How can I animate state changes?”
- “What bugs happen without guards?”
