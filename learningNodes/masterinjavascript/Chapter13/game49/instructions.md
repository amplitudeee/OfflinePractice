# Chapter 13 — Persistent State: Saving Progress, Scores, and Settings

Up to this point, every game you've built has shared one limitation: when the page refreshes, everything is lost.

That's fine for experiments—but real games remember.

In this chapter, you'll teach your games how to:

- Save progress
- Remember scores
- Restore settings
- Survive page reloads

This is where your games start to feel real.

## What You'll Build in This Chapter (Games 49–52)

You will build four games that introduce persistence gradually and safely:

- Game 49 — Save the High Score
- Game 50 — Progress Tracker
- Game 51 — Remember My Settings
- Game 52 — Session Challenge

Each game introduces a new persistence concept while reinforcing earlier patterns.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- What `localStorage` is and is not
- How to store and retrieve simple data
- How to serialize and deserialize values
- When to save state and when not to
- Common persistence mistakes and how to avoid them

Persistence is powerful—but misuse creates bugs and confusion.

## Learning Setup: Persistence Is Trust

When a game remembers something, it makes a promise to the player. Breaking that promise breaks trust.

### AI Vibe Prompt (Before Coding)

Ask AI: “What kinds of game data should be saved, and what should not?”

Keep that answer in mind as you design.

# Game 49 — Save the High Score

## Your First Persistent Value

### What You're Building

A game where:

- The player earns a score.
- The best score is saved.
- The score persists across reloads.

### Concepts Introduced

- `localStorage.setItem()`
- `localStorage.getItem()`
- String conversion
- Conditional updates

### JavaScript (Core Logic)

```js
const best = Number(localStorage.getItem('bestScore')) || 0;

if (score > best) {
  localStorage.setItem('bestScore', score);
}
```

### Detailed Explanation

- `localStorage` stores strings only.
- `Number()` converts stored values back.
- `|| 0` handles first-time players.
- Only better scores overwrite old ones.

Persistence should be intentional, not automatic.

### Exercises — Game 49

- Display a “New High Score!” message.
- Add a reset high score button.
- Store the date of the best score.
- Prevent cheating by validating score ranges.

### AI Vibe Prompts — Game 49

- “Why does localStorage store strings?”
- “What happens if I forget Number()?”
- “How can localStorage be misused?”
