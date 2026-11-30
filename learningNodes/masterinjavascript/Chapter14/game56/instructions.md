# Game 56 — Multi-Round Challenge

## Structuring Repeated Play

### What You're Building

A game that:

- Runs multiple rounds.
- Tracks results per round.
- Ends after a fixed number of rounds.

### Concepts Introduced

- Round counters
- Cumulative scoring
- End conditions

### JavaScript (Core Logic)

```js
if (round >= maxRounds) {
  gameState = 'end';
}
```

### Why This Matters

Many games are not endless. They:

- Define a clear end.
- Reward consistency.
- Encourage replay.

### Exercises — Game 56

- Add sudden-death mode.
- Add round summaries.
- Allow custom round counts.
- Add best-of-N logic.

### AI Vibe Prompts — Game 56

- “What's the difference between rounds and levels?”
- “How do I prevent state bleed between rounds?”
- “How can rounds affect pacing?”

## Chapter 14 Pattern Summary

Across Games 53–56, you learned:

- Games have phases.
- State controls flow.
- Transitions must be explicit.
- Structure improves clarity and polish.

This chapter teaches organization, not mechanics.

## Knowledge Check

### 1) Why use a single `gameState` variable?

**Correct Answer:** To centralize control over what the game is allowed to do.

**Explanation:** Multiple independent flags often conflict. One state variable keeps logic predictable.

### 2) Why shouldn't all state reset between levels?

**Correct Answer:** Because some progress should carry forward.

**Explanation:** Resetting everything removes the sense of progression.

### 3) Why should menus configure games instead of controlling logic directly?

**Correct Answer:** To keep gameplay logic reusable and clean.

**Explanation:** Menus change settings; game logic responds to those settings.

### 4) What is the risk of poor state transitions?

**Correct Answer:** Invalid actions occurring at the wrong time.

**Explanation:** Without clear transitions, users can trigger logic that shouldn't be available.

### 5) Why define clear end conditions?

**Correct Answer:** To give closure and meaning to gameplay.

**Explanation:** End conditions frame success and encourage replay.

## Chapter 14 Takeaways

You can now:

- Design multi-screen games.
- Manage game phases cleanly.
- Structure rounds and levels.
- Prevent invalid transitions.

Your games now feel intentional and complete.
