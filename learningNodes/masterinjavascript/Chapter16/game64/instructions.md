# Game 64 — Controller Pattern Game

## Orchestrating the Game

### What You're Building

A controller that:

- Receives input.
- Decides what should happen.
- Triggers state updates.
- Never touches the DOM directly.

### Concepts Introduced

- Controller pattern
- Command-based updates
- Predictable flow

### JavaScript (Core Structure)

```js
function gameController(action) {
  updateState(action);
}
```

### Design Insight

Controllers don't do the work. They coordinate the work.

This pattern is used in:

- MVC
- Redux
- Modern frameworks

### Exercises — Game 64

- Add new actions without changing existing logic.
- Log every action for debugging.
- Prevent invalid actions based on state.
- Simulate actions for testing.

### AI Vibe Prompts — Game 64

- “What is the controller pattern?”
- “Why separate commands from logic?”
- “How does this scale better?”

## Chapter 16 Pattern Summary

Across Games 61–64, you learned:

- Clean code reduces fear.
- Structure prevents bugs.
- Refactoring is a skill.
- Architecture enables growth.

This chapter isn't flashy—but it's transformational.

## Knowledge Check

### 1) Why refactor working code?

**Correct Answer:** To improve readability, maintainability, and confidence.

**Explanation:** Working code can still be fragile. Refactoring strengthens it without changing behavior.

### 2) What does separation of concerns mean?

**Correct Answer:** Each part of the code has one clear responsibility.

**Explanation:** This reduces complexity and makes debugging easier.

### 3) Why use a single state object?

**Correct Answer:** To have one source of truth.

**Explanation:** Scattered state leads to hidden bugs and unpredictable behavior.

### 4) What is the role of a controller?

**Correct Answer:** To coordinate actions and state updates.

**Explanation:** Controllers decide what happens, not how it's rendered.

### 5) Why does good architecture matter more as games grow?

**Correct Answer:** Because complexity increases faster than features.

**Explanation:** Without structure, adding features becomes risky and slow.

## Chapter 16 Takeaways

You can now:

- Refactor safely.
- Structure game code.
- Reason about state clearly.
- Scale your projects confidently.

You're now thinking like a software engineer, not just a coder.
