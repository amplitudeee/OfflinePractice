# Chapter 4 — Time, Pressure, and Game Loops

In Chapter 3, your games became unpredictable through randomness. In this chapter, they become urgent.

Time introduces:

- Pressure
- Pacing
- Challenge
- Excitement

A game with time forces decisions:

- Act now or lose
- Wait or rush
- React or fail

You'll learn how JavaScript handles time—and how to use it safely without breaking your game logic.

## What You'll Build in This Chapter (Games 13–16)

- Game 13 — Countdown Timer
- Game 14 — Reaction Time Test
- Game 15 — Timed Click Challenge
- Game 16 — Stop the Timer

Each game adds a new timing concept and reinforces proper state control.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- How `setTimeout` and `setInterval` work
- The difference between one-time delays and repeated loops
- How to stop timers safely
- Why timers must be tied to game state
- How timing bugs happen—and how to prevent them

## Learning Setup: Thinking in Time

Time in JavaScript is asynchronous. That means your code does not “wait”—it schedules work for later.

### AI Vibe Prompt (Before Coding)

Ask AI: “Explain setTimeout and setInterval in simple terms, and when I should use each.”

Keep that answer nearby as you build.

# Game 13 — Countdown Timer

## Introducing Time-Based State

### What You're Building

A simple countdown:

- Starts at a number
- Decreases every second
- Ends at zero

This game introduces **time as state**.

### Concepts Introduced

- `setInterval`
- Updating state over time
- Stopping a loop
- Rendering on each tick

### JavaScript (Core Logic)

```js
let timeLeft = 10;

const timerId = setInterval(() => {
  timeLeft--;
  display.textContent = timeLeft;

  if (timeLeft === 0) {
    clearInterval(timerId);
  }
}, 1000);
```

### Detailed Explanation

- `setInterval` runs repeatedly.
- 1000 milliseconds equals 1 second.
- Each tick updates state.
- `clearInterval` stops the loop.

Timers do not stop themselves. You must stop them intentionally.

### Exercises — Game 13

- Add a Start button.
- Add a Reset button.
- Change the speed to half-seconds.
- Add a visual warning when time is less than 3.

### AI Vibe Prompts — Game 13

- “What happens if I forget to clearInterval?”
- “Why does this timer keep running in the background?”
- “How can I prevent multiple intervals from stacking?”
