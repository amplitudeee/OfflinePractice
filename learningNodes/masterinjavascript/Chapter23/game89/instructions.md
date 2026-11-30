# Chapter 23 — Advanced Polish, UX Patterns, and Presentation

Players judge a game in seconds.

Before they understand mechanics, they notice:

- Clarity
- Layout
- Transitions
- Consistency
- Visual hierarchy

This chapter teaches you how to:

- Reduce friction
- Guide attention
- Make games readable at a glance
- Apply professional UX patterns to DOM games

Polish is not decoration—it's communication.

## What You'll Build in This Chapter (Games 89–92)

You will build four games focused on usability and presentation quality:

- Game 89 — Clear UI Game
- Game 90 — Feedback-First UX
- Game 91 — Guided Onboarding Game
- Game 92 — Professional Mini-Game

Each game demonstrates how polish improves understanding and confidence.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- Visual hierarchy and layout
- Reducing cognitive load
- Guiding player attention
- Onboarding without tutorials
- Consistency in UI and feedback

Good UX makes games effortless to understand.

## Learning Setup: Clarity Beats Complexity

If players are confused, the game has already failed.

### AI Vibe Prompt (Before Coding)

Ask AI: “What makes a game interface feel intuitive without instructions?”

# Game 89 — Clear UI Game

## Visual Hierarchy and Readability

### What You're Building

A game UI where:

- Important information stands out.
- Secondary information recedes.
- Players instantly know where to look.

### Concepts Introduced

- Visual hierarchy
- Spacing and grouping
- Contrast and emphasis

### JavaScript (Supporting Logic)

```js
scoreDisplay.classList.toggle('highlight', scoreChanged);
```

### Why This Matters

Players shouldn't hunt for information.

Hierarchy answers:

- What matters most?
- What matters now?
- What can wait?

### Exercises — Game 89

- Reduce UI clutter.
- Emphasize the current objective.
- De-emphasize inactive elements.
- Test UI at a glance (2-second test).

### AI Vibe Prompts — Game 89

- “What should draw attention first?”
- “How can spacing improve clarity?”
- “What information is unnecessary?”
