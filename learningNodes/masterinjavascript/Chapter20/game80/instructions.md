# Game 80 — Self-Healing Mini-Game

## Designing for Failure

### What You're Building

A mini-game that:

- Occasionally breaks itself.
- Detects the problem.
- Repairs itself automatically.
- Continues running.

### Concepts Introduced

- Validation loops
- Self-correction
- Fault tolerance

### JavaScript (Core Idea)

```js
function validateState() {
  if (state.score < 0) {
    state.score = 0;
  }
}
```

### Why This Matters

Perfect systems don't exist. Resilient systems:

- Detect problems
- Limit damage
- Recover quietly

### Exercises — Game 80

- Add multiple validation checks.
- Simulate failures randomly.
- Log healing events.
- Compare with a non-resilient version.

### AI Vibe Prompts — Game 80

- “How do systems recover gracefully?”
- “What bugs should self-heal?”
- “When is failure acceptable?”

## Chapter 20 Pattern Summary

Across Games 77–80, you learned:

- Bugs are diagnostic tools.
- Observation comes before fixes.
- Guards prevent crashes.
- Recovery builds resilience.

This chapter teaches confidence under uncertainty.

## Knowledge Check

### 1) Why observe bugs before fixing them?

**Correct Answer:** To understand root causes instead of masking symptoms.

**Explanation:** Fixing without understanding often creates new bugs.

### 2) Why use guard clauses?

**Correct Answer:** To prevent invalid logic from executing.

**Explanation:** Guards stop errors early and clearly.

### 3) Why is state recovery better than a page reload?

**Correct Answer:** Because it preserves user experience.

**Explanation:** Reloading loses context and breaks immersion.

### 4) What is defensive programming?

**Correct Answer:** Coding as if things will go wrong.

**Explanation:** It anticipates failures instead of reacting to crashes.

### 5) Why should some bugs self-heal?

**Correct Answer:** To prevent small issues from cascading.

**Explanation:** Self-healing systems limit damage and maintain stability.

## Chapter 20 Takeaways

You can now:

- Debug methodically.
- Prevent crashes.
- Recover from bad state.
- Design resilient games.

You're not just building games—you're building robust systems.
