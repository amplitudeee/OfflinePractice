# Chapter 25 — Mastery Challenges: Combining Systems at Scale

At this point, you are no longer learning features.

You are learning how to:

- Combine systems without breaking them
- Reason about complex state
- Make design trade-offs consciously
- Build games that feel intentional from start to finish

This chapter is the bridge between learning and mastery.

## What You'll Build in This Chapter (Games 97–100)

You will build four advanced games that each emphasize integration over novelty:

- Game 97 — Multi-System Survival Game
- Game 98 — Strategy & Resource Manager
- Game 99 — Real-Time Action Puzzle
- Game 100 — Pre-Capstone Synthesis Game

These games are intentionally demanding—not because of complexity, but because of coordination.

## Core Concepts You'll Apply

By the end of this chapter, you will demonstrate mastery of:

- State orchestration
- Multi-input handling
- Real-time loops + UI flow
- Persistence + progression
- Balance, feedback, and polish
- Defensive design

This chapter proves you can hold many ideas at once.

## Learning Setup: You Already Know Enough

The challenge now is not learning syntax.

It's learning to trust your judgment.

### AI Vibe Prompt (Before Coding)

Ask AI: “What skills separate intermediate JavaScript developers from advanced ones?”

Keep those answers in mind as you build.

# Game 97 — Multi-System Survival Game

## Coordinating Independent Mechanics

### What You're Building

A survival-style game where:

- The player moves continuously.
- Enemies spawn over time.
- Difficulty ramps.
- Score and health persist.
- Failure is recoverable.

This game combines:

- Movement
- Collision
- Progression
- Feedback
- Resilience

### Key Design Challenges

- Preventing runaway difficulty
- Keeping state predictable
- Balancing survival time vs. challenge

### JavaScript (Coordination Example)

```js
updatePlayer();
updateEnemies();
checkCollisions();
scaleDifficulty();
render();
```

### Why This Matters

Advanced games are about orchestration, not clever code.

### Exercises — Game 97

- Add soft difficulty caps.
- Introduce recovery mechanics.
- Log survival milestones.
- Tune spawn pacing.

### AI Vibe Prompts — Game 97

- “Which system dominates difficulty?”
- “What causes failure most often?”
- “Where does balance break down?”
