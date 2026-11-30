# Chapter 19 — Accessibility, Inclusive Design, and Player Respect

Accessibility is not a “nice to have.” It's part of good engineering.

In this chapter, you'll learn how to design DOM games that:

- Work with keyboards, not just mice
- Communicate clearly to screen readers
- Don't rely on color alone
- Respect player differences
- Remain playable under varied conditions

Accessibility improves everyone's experience, not just a subset of players.

## What You'll Build in This Chapter (Games 73–76)

You will build four games that highlight inclusive design principles:

- Game 73 — Keyboard-Only Game
- Game 74 — Screen Reader Friendly Game
- Game 75 — Color-Safe Feedback Game
- Game 76 — Accessible Mini-Game

Each game exposes a common accessibility issue—and fixes it.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- Why keyboard access matters
- How ARIA roles support screen readers
- How to design without relying on color alone
- How focus management affects gameplay
- How accessibility improves usability for everyone

Accessibility is not about limitations—it's about **clarity**.

## Learning Setup: Accessibility Is Empathy

Designing for accessibility means asking: “What if I couldn't see, hear, click precisely, or react quickly?”

### AI Vibe Prompt (Before Coding)

Ask AI: “What are the most common accessibility issues in browser games?”

# Game 73 — Keyboard-Only Game

## Play Without a Mouse

### What You're Building

A game that:

- Is fully playable using the keyboard.
- Supports focus navigation.
- Avoids mouse-only interactions.

### Concepts Introduced

- Keyboard event handling
- Focus management
- Logical tab order

### JavaScript (Core Logic)

```js
element.tabIndex = 0;

element.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    activate();
  }
});
```

### Why This Matters

Not everyone:

- Uses a mouse
- Can click precisely
- Plays on a desktop

Keyboard access is essential.

### Exercises — Game 73

- Add visual focus indicators.
- Support arrow key navigation.
- Prevent focus traps.
- Test the game without a mouse.

### AI Vibe Prompts — Game 73

- “Why is tab order important?”
- “What makes keyboard navigation frustrating?”
- “How do I test keyboard accessibility?”
