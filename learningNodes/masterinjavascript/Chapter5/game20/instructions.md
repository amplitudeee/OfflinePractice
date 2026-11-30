# Game 20 — Timed Random Target

## Coordinating Multiple Systems

### What You're Building

A game where:

- Targets appear at random positions.
- Each target has a limited lifetime.
- The player must click before it disappears.

This is your first **multi-system game**:

- Randomness
- Timing
- Interaction
- Scoring

### Concepts Introduced

- Coordinating multiple timers
- Temporary state
- Cleanup and resets

### JavaScript (Core Logic)

```js
function spawnTarget() {
  const x = Math.random() * 300;
  const y = Math.random() * 200;

  target.style.left = `${x}px`;
  target.style.top = `${y}px`;

  setTimeout(removeTarget, 1500);
}
```

### Critical Insight

Any time you create something temporarily:

- You must also clean it up.
- Otherwise, your game will break over time.

### Exercises — Game 20

- Add increasing spawn speed.
- Track missed targets.
- Add combo bonuses.
- Add difficulty modes.

### AI Vibe Prompts — Game 20

- “What bugs happen if I forget to remove old targets?”
- “How do I manage multiple timeouts safely?”
- “How could I refactor this into smaller functions?”

## Chapter 5 Pattern Summary

Across Games 17–20, you learned:

- Difficulty can change dynamically.
- Randomness and time amplify each other.
- Pacing is a design decision.
- Cleanup is part of game logic.

You are now thinking like a game designer, not just a coder.

## Knowledge Check

### 1) Why is it better to randomize setup values rather than mid-round logic?

**Correct Answer:** Because players need consistent rules during a round. Mid-round randomness can feel unfair and unpredictable.

**Explanation:** Good games surprise players between rounds, not during critical actions. Randomizing setup preserves fairness.

### 2) What is dynamic difficulty?

**Correct Answer:** Adjusting challenge based on time, progress, or player performance.

**Explanation:** Instead of fixed rules, dynamic difficulty reacts to the game's state, keeping players engaged.

### 3) Why should timers often have minimum limits?

**Correct Answer:** To prevent impossible or frustrating gameplay.

**Explanation:** A timer that reaches zero or negative values breaks game flow and player trust.

### 4) What problem occurs if temporary elements aren't cleaned up?

**Correct Answer:** State leaks and unpredictable behavior.

**Explanation:** Old timers, DOM elements, or listeners continue to exist and interfere with new rounds.

### 5) Why is combining systems harder than learning new syntax?

**Correct Answer:** Because bugs come from interactions between systems, not individual features.

**Explanation:** Most real-world bugs happen at the boundaries between logic, time, and state.
