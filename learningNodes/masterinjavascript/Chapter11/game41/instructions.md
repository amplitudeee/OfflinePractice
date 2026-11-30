# Chapter 11 — Animation Loops and Smooth Motion

In Chapter 10, your games learned how to move. In this chapter, they learn how to flow.

Event-driven movement (clicks, key presses) is useful, but most real games rely on:

- Continuous updates
- Smooth animation
- Predictable frame timing

This chapter introduces the idea of a **game loop**—the heartbeat of interactive games.

## What You'll Build in This Chapter (Games 41–44)

You will build four games that rely on continuous animation loops:

- Game 41 — Moving Target
- Game 42 — Bouncing Ball
- Game 43 — Smooth Slider
- Game 44 — Chase with Acceleration

Each game builds on the previous one, adding realism and control.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- What a game loop is
- How `requestAnimationFrame` works
- How velocity differs from position
- How acceleration affects movement
- How to stop and reset animation loops safely

This is where games stop “jumping” and start animating.

## Learning Setup: Thinking in Frames

Instead of asking, “What happens when I click?” you now ask: “What should happen every frame?”

### AI Vibe Prompt (Before Coding)

Ask AI: “Explain the idea of a game loop in plain English, without code.”

# Game 41 — Moving Target

## Your First Animation Loop

### What You're Building

A target that:

- Moves continuously across the screen.
- Updates its position every frame.
- Wraps or resets when it leaves the screen.

### Concepts Introduced

- `requestAnimationFrame`
- Continuous position updates
- Frame-based thinking

### JavaScript (Core Logic)

```js
let x = 0;
const speed = 2;

function loop() {
  x += speed;
  target.style.transform = `translateX(${x}px)`;

  if (x < window.innerWidth) {
    requestAnimationFrame(loop);
  }
}

requestAnimationFrame(loop);
```

### Detailed Explanation

- `requestAnimationFrame` runs once per screen repaint.
- Position is updated every frame.
- Animation feels smooth and natural.
- The browser optimizes rendering automatically.

This is better than `setInterval` for animation.

### Exercises — Game 41

- Reverse direction at screen edges.
- Add vertical movement.
- Change speed dynamically.
- Pause and resume the animation.

### AI Vibe Prompts — Game 41

- “Why is requestAnimationFrame better than setInterval for animation?”
- “What controls how often the loop runs?”
- “How can I pause an animation loop?”
