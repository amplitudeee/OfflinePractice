# Game 39 — Avoid the Obstacle

## Collision as Failure

### What You're Building

A game where:

- Obstacles move across the screen.
- The player must avoid them.
- Collision ends the round.

### Concepts Introduced

- Bounding boxes
- Collision detection
- Fail states

### JavaScript (Core Logic)

```js
function isColliding(a, b) {
  return !(
    a.right < b.left ||
    a.left > b.right ||
    a.bottom < b.top ||
    a.top > b.bottom
  );
}
```

### Why This Matters

Collision detection is:

- Fundamental to games
- Purely logical
- Reusable everywhere

### Exercises — Game 39

- Add multiple obstacles.
- Increase obstacle speed.
- Add safe zones.
- Add collision sound effects.

### AI Vibe Prompts — Game 39

- “Explain bounding box collision in simple terms.”
- “Why does collision logic not depend on visuals?”
- “How can I optimize collision checks?”
