# Chapter 12 — Difficulty Scaling, Progression, and Player Growth

So far, your games have:

- Movement
- Timing
- Randomness
- Animation loops

But many of them still feel flat over time.

In this chapter, you teach your games how to change. Difficulty scaling is not about making games unfair. It's about matching the player's growing skill.

## What You'll Build in This Chapter (Games 45–48)

You will build four games that demonstrate different ways difficulty can evolve:

- Game 45 — Speed Ramp
- Game 46 — Shrinking Target
- Game 47 — Multi-Level Clicker
- Game 48 — Adaptive Challenge

Each game introduces a new form of progression.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- How to increase difficulty gradually
- How to scale speed, size, and frequency
- How to design level systems
- How to adapt difficulty based on performance
- How to keep challenge engaging instead of frustrating

Good difficulty curves feel fair, even when they're hard.

## Learning Setup: Difficulty Is a Design Tool

Difficulty is not punishment. It's feedback.

### AI Vibe Prompt (Before Coding)

Ask AI: “What makes difficulty feel fair in games, and what makes it feel frustrating?”

Keep those answers in mind as you build.

# Game 45 — Speed Ramp

## Gradual Escalation

### What You're Building

A game where:

- An object moves.
- Its speed increases over time.
- The increase is gradual and noticeable.

### Concepts Introduced

- Incremental changes
- Time-based scaling
- Clamping values

### JavaScript (Core Logic)

```js
speed += 0.05;
speed = Math.min(speed, maxSpeed);
```

### Why This Matters

Sudden difficulty spikes feel unfair. Gradual ramps feel natural.

### Exercises — Game 45

- Add visual indicators of speed.
- Add a max speed warning.
- Add a difficulty reset.
- Scale speed based on score instead of time.

### AI Vibe Prompts — Game 45

- “Why should difficulty increase slowly?”
- “What happens if speed grows exponentially?”
- “How can I visually communicate difficulty?”
