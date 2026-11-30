# Game 12 — Lucky Spinner

## Weighted Randomness

### What You're Building

A spinner game:

- Click to spin.
- Land on a reward.
- Some rewards are rarer than others.

### Concepts Introduced

- Weighted probability
- Ranges mapped to outcomes
- Balancing randomness

### JavaScript (Core Logic)

```js
const roll = Math.random();

if (roll < 0.5) {
  result = 'Small Prize';
} else if (roll < 0.8) {
  result = 'Medium Prize';
} else {
  result = 'Jackpot!';
}
```

### Why This Matters

Not all randomness is equal.

Games often use:

- Common rewards
- Rare rewards
- Very rare rewards

Understanding this lets you design fair-feeling systems.

### Exercises — Game 12

- Adjust probabilities.
- Display odds to the player.
- Add animations (visual feedback).
- Track prize history.

### AI Vibe Prompts — Game 12

- “How do weighted probabilities affect player behavior?”
- “What makes randomness feel unfair?”
- “How could I log outcomes to test balance?”

## Chapter 3 Pattern Summary

Across Games 9–12, you learned that:

- Randomness must be controlled.
- Rules still apply to chance.
- Fairness matters more than surprise.
- Replayability comes from uncertainty.

Randomness without rules is chaos.  
Randomness with rules is fun.