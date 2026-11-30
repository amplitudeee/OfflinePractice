# Chapter 16 — Game Architecture, Refactoring, and Clean Code

Up to this point, your focus has been on making games work. In this chapter, you focus on making them maintainable.

As games grow, problems appear:

- Duplicated logic
- Tangled state
- Hard-to-find bugs
- Fear of changing code

This chapter teaches you how to structure JavaScript games so they scale.

## What You'll Build in This Chapter (Games 61–64)

You will build four games that are less about new mechanics and more about how code is organized:

- Game 61 — Refactor a Working Game
- Game 62 — Modular Game Logic
- Game 63 — Central State Manager
- Game 64 — Controller Pattern Game

These games deliberately reuse mechanics you already know, but with cleaner architecture.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- Why working code can still be bad code
- How to refactor without breaking behavior
- How to separate concerns (input, state, rendering)
- How to centralize state
- How architecture reduces bugs

This chapter is where you start thinking like a professional developer.

## Learning Setup: Refactoring Is a Skill

Refactoring is not about perfection. It's about clarity and confidence.

### AI Vibe Prompt (Before Coding)

Ask AI: “What are signs that JavaScript code needs refactoring?”

You will see many of them here.

# Game 61 — Refactor a Working Game

## Improving Without Changing Behavior

### What You're Building

You take a previously built game and:

- Identify duplicated code
- Extract functions
- Improve naming
- Keep behavior identical

### Concepts Introduced

- Refactoring safely
- Naming clarity
- Extracting reusable functions

### JavaScript (Core Idea)

```js
// Before
button.addEventListener('click', () => {
  score++;
  scoreDisplay.textContent = score;
});

// After
function incrementScore() {
  score++;
  scoreDisplay.textContent = score;
}

button.addEventListener('click', incrementScore);
```

### Key Insight

If behavior changes, it's not refactoring—it's rewriting.

### Exercises — Game 61

- Extract repeated DOM updates into functions.
- Rename variables for clarity.
- Group related logic together.
- Add comments explaining intent, not mechanics.

### AI Vibe Prompts — Game 61

- “How can I refactor this without changing output?”
- “Which parts of this code are doing too much?”
- “What names better describe these variables?”
