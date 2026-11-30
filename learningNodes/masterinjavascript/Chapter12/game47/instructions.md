# Game 47 — Multi-Level Clicker

## Structured Progression

### What You're Building

A clicker game where:

- Levels increase after goals are met.
- Each level changes rules slightly.
- Progress is clearly communicated.

### Concepts Introduced

- Level counters
- Thresholds
- Resetting state per level

### JavaScript (Core Logic)

```js
if (score >= targetScore) {
  level++;
  score = 0;
}
```

### Why Levels Matter

Levels:

- Give players milestones.
- Structure learning.
- Create a sense of growth.

### Exercises — Game 47

- Add unique rules per level.
- Add a level preview screen.
- Add failure penalties.
- Persist the highest level reached.

### AI Vibe Prompts — Game 47

- “What makes level progression satisfying?”
- “How can levels teach mechanics?”
- “When should a game reset difficulty?”
