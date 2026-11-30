# Game 67 — Collision Optimization

## Checking Less, Not Faster

### What You're Building

A collision-heavy game where:

- Many objects exist.
- Naive collision checks slow things down.
- Smarter checks improve performance.

### Concepts Introduced

- Reducing collision checks
- Early exits
- Spatial filtering (basic)

### JavaScript (Optimized Collision)

```js
for (let i = 0; i < enemies.length; i++) {
  if (isNear(player, enemies[i])) {
    if (isColliding(player, enemies[i])) {
      handleCollision();
      break;
    }
  }
}
```

### Why This Works

You avoid:

- Checking distant objects
- Unnecessary math
- Wasted loops

### Exercises — Game 67

- Add distance thresholds.
- Limit checks per frame.
- Group objects spatially.
- Measure collision cost.

### AI Vibe Prompts — Game 67

- “Why is collision checking expensive?”
- “What is spatial partitioning?”
- “How do professional games optimize collisions?”
