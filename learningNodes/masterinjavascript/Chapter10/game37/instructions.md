# Chapter 10 — Movement, Position, and Basic Collision

Up to now, most interactions in your games have been:

- Clicking
- Revealing
- Matching
- Waiting

In this chapter, you introduce motion.

Movement changes everything:

- Games become physical.
- Space matters continuously, not discretely.
- Timing and position interact.
- Mistakes feel more intense.

You'll learn how to move elements on the screen, track their position, and detect when things collide.

## What You'll Build in This Chapter (Games 37–40)

You will build four movement-based games, each adding a new layer of complexity:

- Game 37 — Keyboard Mover
- Game 38 — Catch the Target
- Game 39 — Avoid the Obstacle
- Game 40 — Simple Chase Game

These games introduce the foundations of real-time gameplay.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- How to track position using variables
- How to move elements using CSS and JavaScript
- How to listen for keyboard input
- How to update position over time
- How to detect basic collisions

Movement-based games are about **continuous state**, not one-off actions.

## Learning Setup: Thinking in Coordinates

Instead of asking, “What was clicked?” you now ask: “Where is it, and where is it going?”

### AI Vibe Prompt (Before Coding)

Ask AI: “Explain how movement in 2D games works using x and y coordinates.”

# Game 37 — Keyboard Mover

## Your First Moving Character

### What You're Building

A square on the screen that:

- Moves with arrow keys.
- Updates position smoothly.
- Stays within boundaries.

### Concepts Introduced

- `keydown` events
- X/Y position variables
- Updating CSS with `transform` or `left`/`top`
- Boundary checks

### JavaScript (Core Logic)

```js
let x = 100;
let y = 100;
const speed = 10;

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp') y -= speed;
  if (e.key === 'ArrowDown') y += speed;
  if (e.key === 'ArrowLeft') x -= speed;
  if (e.key === 'ArrowRight') x += speed;

  player.style.transform = `translate(${x}px, ${y}px)`;
});
```

### Detailed Explanation

- `x` and `y` store position.
- Key presses adjust position.
- CSS `transform` moves the element visually.
- JavaScript controls motion.

This is the core of countless games.

### Exercises — Game 37

- Add movement boundaries.
- Change speed dynamically.
- Add diagonal movement.
- Add a reset position button.

### AI Vibe Prompts — Game 37

- “Why is transform often better than left/top?”
- “How do I prevent the player from leaving the screen?”
- “How could I support WASD keys?”
