# Game 48 — Adaptive Challenge

## Difficulty That Responds to the Player

### What You're Building

A game that:

- Monitors player performance.
- Adjusts difficulty dynamically.
- Helps struggling players.
- Challenges skilled players.

### Concepts Introduced

- Performance tracking
- Adaptive thresholds
- Feedback-driven scaling

### JavaScript (Core Logic)

```js
if (accuracy > 0.8) {
  difficulty++;
} else if (accuracy < 0.4) {
  difficulty--;
}
```

### Design Insight

Adaptive difficulty:

- Keeps players engaged.
- Reduces frustration.
- Feels “smart.”

But it must be subtle.

### Exercises — Game 48

- Add difficulty caps.
- Add a delay before difficulty changes.
- Visualize the difficulty level.
- Allow players to opt out.

### AI Vibe Prompts — Game 48

- “What are the risks of adaptive difficulty?”
- “How can I hide difficulty changes from players?”
- “How do commercial games do this well?”

## Chapter 12 Pattern Summary

Across Games 45–48, you learned:

- Difficulty should evolve.
- Scaling must be gradual.
- Constraints can increase challenge.
- Adaptation improves engagement.
