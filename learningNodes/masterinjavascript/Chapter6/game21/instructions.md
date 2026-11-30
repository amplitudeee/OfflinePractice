# Chapter 6 — User Input, Accuracy, and Validation

So far, your games have relied mostly on:

- Clicks
- Timing
- Randomness

In real applications, however, users type things—and typed input is messy.

In this chapter, your games learn how to:

- Read user input safely
- Validate it before acting on it
- Respond to mistakes clearly
- Reward accuracy instead of speed

This is a major transition from toy interactions to real-world JavaScript behavior.

## What You'll Build in This Chapter (Games 21–24)

You will build four games that focus on input correctness and validation:

- Game 21 — Number Guess Pro
- Game 22 — Typing Accuracy Test
- Game 23 — Input Validation Challenge
- Game 24 — Precision Entry Game

Each game introduces a new way input can fail—and how to handle it cleanly.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- How to read input values reliably
- How to convert strings to numbers safely
- How to validate input before applying game rules
- How to prevent invalid states
- How to give clear, helpful feedback

This chapter is about **trusting user input without trusting the user**.

## Learning Setup: Why Input Is Hard

Input seems simple until it isn't:

- Empty values
- Whitespace
- Wrong types
- Partial matches
- Repeated submissions

### AI Vibe Prompt (Before Coding)

Ask AI: “What are common input validation mistakes beginners make in JavaScript?”

You'll encounter many of them—safely—in this chapter.

# Game 21 — Number Guess Pro

## Validation Before Logic

### What You're Building

An upgraded guessing game where:

- The secret number is random.
- The player types a guess.
- Invalid input is rejected before comparison.

### Concepts Introduced

- `.value`
- `Number()`
- `Number.isNaN()`
- Guard clauses

### JavaScript (Core Logic)

```js
const guess = Number(input.value);

if (Number.isNaN(guess)) {
  message.textContent = '⚠ Please enter a valid number.';
  return;
}
```

### Why This Matters

Without validation:

- Empty input becomes 0.
- Letters become `NaN`.
- Your game logic lies to the player.

Validation protects game integrity.

### Exercises — Game 21

- Restrict guesses to 1–100.
- Add guess count limits.
- Display remaining attempts.
- Highlight invalid input visually.

### AI Vibe Prompts — Game 21

- “Why does Number() return 0?”
- “What’s the difference between isNaN and Number.isNaN?”
- “How can I prevent copy-paste cheating?”
