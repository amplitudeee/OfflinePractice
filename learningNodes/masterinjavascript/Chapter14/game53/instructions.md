# Chapter 14 — Game Flow, Screens, and Multi-Stage Experiences

Up to now, your games have focused on:

- Mechanics (movement, matching, timing)
- Systems (state, arrays, persistence)
- Difficulty (scaling, progression)

In this chapter, you learn how to organize everything.

Real games aren't just “running” or “stopped.” They have screens, phases, and transitions. This chapter teaches you how to design and manage game flow.

## What You'll Build in This Chapter (Games 53–56)

You will build four games that introduce structured flow and transitions:

- Game 53 — Start / Play / End Screens
- Game 54 — Level Transition Game
- Game 55 — Menu-Driven Game
- Game 56 — Multi-Round Challenge

Each game adds a new layer of structure and control.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- How to model game phases with state
- How to switch screens cleanly
- How to transition between levels
- How to reset and carry state intentionally
- How to prevent invalid actions between phases

Game flow is about **when** things are allowed to happen.

## Learning Setup: Think in Phases

Instead of asking, “What happens next?” you now ask: “What phase of the game are we in?”

### AI Vibe Prompt (Before Coding)

Ask AI: “Explain common game states like menu, playing, paused, and game over.”

# Game 53 — Start / Play / End Screens

## Introducing Game Phases

### What You're Building

A simple game with:

- A start screen
- A gameplay screen
- An end screen

Only one screen is visible at a time.

### Concepts Introduced

- Game phase variables
- Showing and hiding sections
- State-driven rendering

### JavaScript (Core Logic)

```js
let gameState = 'start';

function render() {
  startScreen.hidden = gameState !== 'start';
  playScreen.hidden = gameState !== 'play';
  endScreen.hidden = gameState !== 'end';
}
```

### Detailed Explanation

- `gameState` represents the current phase.
- UI visibility depends entirely on state.
- Rendering is centralized in one function.

This prevents scattered UI logic.

### Exercises — Game 53

- Add a pause screen.
- Animate screen transitions.
- Prevent starting twice.
- Add keyboard shortcuts for navigation.

### AI Vibe Prompts — Game 53

- “Why is a single gameState variable powerful?”
- “What bugs occur if screens are toggled manually?”
- “How can I animate state transitions?”
