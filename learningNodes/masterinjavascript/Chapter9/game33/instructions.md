# Chapter 9 — Matching, Pairing, and Delayed Feedback

Up to now, your games have focused on:

- Immediate clicks
- Instant feedback
- Visible state changes

In this chapter, you introduce something new: **delayed confirmation**.

Matching games require the player to:

- Remember previous actions
- Compare hidden information
- Wait for feedback
- Handle mistakes gracefully

This is where memory, timing, and state management truly intersect.

## What You'll Build in This Chapter (Games 33–36)

You will build four matching-style games that increase in complexity:

- Game 33 — Simple Match
- Game 34 — Two-Card Memory
- Game 35 — Match with Delay
- Game 36 — Full Memory Grid

These games build directly on arrays, grids, timing, and validation from previous chapters.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- How to track multiple selections
- How to compare hidden values
- How to delay game logic intentionally
- How to lock input during evaluation
- How to manage temporary state safely

Matching games are about **control, not speed**.

## Learning Setup: Thinking in States, Not Clicks

Matching games break if you think only in clicks. Instead, you must think in states:

- No cards selected
- One card selected
- Two cards selected
- Evaluating
- Locked / resolved

### AI Vibe Prompt (Before Coding)

Ask AI: “Explain the states involved in a memory matching game, without writing code.”

This mental model matters more than syntax.

# Game 33 — Simple Match

## Comparing Two Values

### What You're Building

A basic matching game where:

- The player selects two items.
- The game checks if they match.
- Feedback is immediate.

### Concepts Introduced

- Tracking multiple selections
- Array comparison
- Resetting state

### JavaScript (Core Logic)

```js
const selected = [];

selected.push(index);

if (selected.length === 2) {
  checkMatch();
}
```

### Explanation

- `selected` stores current guesses.
- Once two items are chosen, comparison happens.
- State resets afterward.

This is the foundation of all matching games.

### Exercises — Game 33

- Prevent selecting the same item twice.
- Add a match counter.
- Add a reset button.
- Highlight matched items permanently.

### AI Vibe Prompts — Game 33

- “Why is an array better than two variables here?”
- “How do I prevent duplicate selection?”
- “What should reset after checking a match?”
