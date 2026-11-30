# Game 54 — Level Transition Game

## Moving Between Challenges

### What You're Building

A game where:

- Completing one level triggers the next.
- Difficulty increases.
- State resets selectively.

### Concepts Introduced

- Level counters
- Partial state reset
- Transition delays

### JavaScript (Core Logic)

```js
function nextLevel() {
  level++;
  resetLevelState();
}
```

### Key Insight

Not all state resets. Some values:

- Carry forward (score, lives)
- Reset per level (timers, enemies)

This separation is essential.

### Exercises — Game 54

- Add transition messages.
- Add a bonus between levels.
- Add level previews.
- Add level-specific rules.

### AI Vibe Prompts — Game 54

- “What state should reset between levels?”
- “How can I animate level transitions?”
- “How do I prevent skipping levels?”
