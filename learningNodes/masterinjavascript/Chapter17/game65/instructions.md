# Chapter 17 — Performance, Optimization, and Smooth Gameplay

As games grow, a new class of problems appears:

- Stuttering animations
- Delayed input
- Inconsistent frame rates
- Logic that runs more often than it should

In this chapter, you learn how to keep games fast without guessing.

Performance is not about micro-optimizations. It's about doing the right work at the right time.

## What You'll Build in This Chapter (Games 65–68)

You will build four games that expose common performance issues and then fix them:

- Game 65 — Too Many Updates
- Game 66 — Efficient Rendering
- Game 67 — Collision Optimization
- Game 68 — Smooth Under Load

Each game teaches a performance principle you'll reuse everywhere.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- Why unnecessary work kills performance
- How to minimize DOM updates
- How to optimize collision checks
- How to measure performance symptoms
- How to think in terms of frame budgets

Performance is about **discipline**, not tricks.

## Learning Setup: Performance Is Invisible Until It Isn't

Players don't say, “This game is poorly optimized.” They say, “This feels bad.”

### AI Vibe Prompt (Before Coding)

Ask AI: “What causes lag in JavaScript games, in plain language?”

# Game 65 — Too Many Updates

## Learning What Not to Do

### What You're Building

A game that:

- Updates the DOM every frame.
- Recalculates values unnecessarily.
- Feels choppy under load.

Then you'll fix it.

### Concepts Introduced

- Redundant calculations
- Unnecessary DOM writes
- Update frequency

### JavaScript (Problematic Pattern)

```js
function loop() {
  element.textContent = score;
  element.style.left = x + 'px';
  requestAnimationFrame(loop);
}
```

### Why This Is Bad

- Text doesn't change every frame.
- DOM writes are expensive.
- Browsers must reflow repeatedly.

### Optimization Fix

```js
if (score !== lastScore) {
  element.textContent = score;
  lastScore = score;
}
```

Only update when something actually changes.

### Exercises — Game 65

- Identify unnecessary updates.
- Add change detection.
- Measure before vs. after.
- Add debug counters.

### AI Vibe Prompts — Game 65

- “Why are DOM updates expensive?”
- “What should update every frame vs. occasionally?”
- “How do I detect unnecessary work?”
