# Chapter 20 — Debugging, Testing, and Resilient Game Design

By now, your games:

- Have complex state
- Run continuously
- Accept many types of input
- Scale in difficulty
- Persist data

That also means there are many more places for bugs to hide.

This chapter teaches you how to:

- Find bugs faster
- Understand why they happen
- Prevent them from breaking gameplay
- Design games that fail gracefully

## What You'll Build in This Chapter (Games 77–80)

You will build four games that intentionally surface bugs—and then harden them:

- Game 77 — Buggy Game (On Purpose)
- Game 78 — Defensive Input Game
- Game 79 — State Recovery Game
- Game 80 — Self-Healing Mini-Game

Each game teaches a different resilience skill.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- How to debug JavaScript systematically
- How to use logs effectively
- How to validate assumptions
- How to prevent crashes with guards
- How to recover from unexpected states

Resilient games don't avoid bugs—they survive them.

## Learning Setup: Bugs Are Feedback

A bug is the program telling you: “Your assumptions were wrong.”

### AI Vibe Prompt (Before Coding)

Ask AI: “What are the most common JavaScript bugs in interactive applications?”

You'll recognize many of them here.

# Game 77 — Buggy Game (On Purpose)

## Learning to See Bugs Clearly

### What You're Building

A simple game that:

- Contains intentional bugs.
- Behaves unpredictably.
- Breaks under certain conditions.

Your job is to observe, not fix—at first.

### Concepts Introduced

- Observing symptoms
- Reproducing bugs
- Separating cause from effect

### JavaScript (Buggy Example)

```js
if (score = 10) {
  endGame();
}
```

### What's Wrong?

- Assignment (`=`) is used instead of comparison (`===`).
- The condition always evaluates truthy.
- The game ends unexpectedly.

### Exercises — Game 77

- List symptoms before fixing.
- Reproduce the bug consistently.
- Predict what's wrong before checking.
- Fix only after full understanding.

### AI Vibe Prompts — Game 77

- “Why is assignment in conditions dangerous?”
- “How can I detect logic bugs quickly?”
- “What tools help reproduce bugs?”
