# Chapter 22 — Game Balance, Tuning, and Playtesting

A game can be:

- Fully functional
- Bug-free
- Performant

...and still not be fun.

That's where balance and tuning come in.

This chapter teaches you how to:

- Identify what feels “off”
- Adjust systems without breaking them
- Test assumptions with real play
- Tune difficulty, pacing, and rewards

Great games are iterated, not invented.

## What You'll Build in This Chapter (Games 85–88)

You will build four games focused on balance and iteration:

- Game 85 — Unbalanced Game
- Game 86 — Tuned Challenge
- Game 87 — Playtest Feedback Loop
- Game 88 — Balanced Mini-Game

Each game takes a rough experience and refines it.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- What “balance” actually means
- How to tune variables safely
- How to isolate what feels wrong
- How to gather useful playtest feedback
- How to avoid over-tuning

Balance is about feel, supported by data.

## Learning Setup: Balance Is Iteration

Your first version is not wrong. It's just unfinished.

### AI Vibe Prompt (Before Coding)

Ask AI: “What makes a game feel unfair, even when the rules are clear?”

# Game 85 — Unbalanced Game

## Learning by Breaking Things

### What You're Building

A deliberately unbalanced game where:

- Difficulty spikes too fast.
- Rewards feel random.
- Players fail without learning why.

You observe, not fix—at first.

### Concepts Introduced

- Identifying frustration points
- Observing player behavior
- Separating difficulty from unfairness

### JavaScript (Problem Example)

```js
speed *= 1.5;
spawnRate *= 0.5;
```

### What's Wrong?

- Exponential difficulty growth
- No time to adapt
- Failure feels sudden and confusing

### Exercises — Game 85

- Identify moments of frustration.
- Track where players quit.
- Predict what needs tuning.
- Fix nothing yet.

### AI Vibe Prompts — Game 85

- “Why does exponential scaling feel unfair?”
- “What feedback is missing here?”
- “What signals does the game fail to give?”
