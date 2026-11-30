# Game 46 — Shrinking Target

## Difficulty Through Precision

### What You're Building

A target-click game where:

- The target gets smaller over time.
- The player must become more precise.
- Mistakes feel fair, not random.

### Concepts Introduced

- Scaling dimensions
- Hitbox management
- Difficulty through constraint

### JavaScript (Core Logic)

```js
size -= 2;
size = Math.max(size, minSize);
```

### Key Insight

Smaller targets increase challenge without changing the rules.

### Exercises — Game 46

- Shrink only after successful clicks.
- Add difficulty levels.
- Add target movement.
- Visualize hitbox boundaries.

### AI Vibe Prompts — Game 46

- “Why does precision feel harder than speed?”
- “How can I prevent targets from becoming impossible?”
- “What makes shrinking feel satisfying?”
