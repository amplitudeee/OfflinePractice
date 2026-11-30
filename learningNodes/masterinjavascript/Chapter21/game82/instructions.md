# Game 82 — Chain Reaction Game

## Cascading Effects

### What You're Building

A game where:

- One action triggers multiple reactions.
- Reactions trigger further changes.
- Outcomes are hard to predict.

### Concepts Introduced

- Cascading logic
- Event chaining
- Indirect effects

### JavaScript (Core Logic)

```js
function triggerChain(index) {
  activate(index);
  neighbors(index).forEach(triggerChain);
}
```

### Key Insight

Chain reactions feel powerful—but must be bounded.

### Exercises — Game 82

- Limit chain depth.
- Add visual delay between reactions.
- Track chain length.
- Add scoring bonuses for long chains.

### AI Vibe Prompts — Game 82

- “How do I prevent infinite chains?”
- “Why are delays important?”
- “What makes chain reactions satisfying?”
