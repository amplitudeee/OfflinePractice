# Game 68 — Smooth Under Load

## Stress Testing a Game

### What You're Building

A stress test game that:

- Spawns many entities.
- Gradually increases load.
- Reveals performance limits.

Then you optimize it.

### Concepts Introduced

- Stress testing
- Frame budgeting
- Graceful degradation

### JavaScript (Frame Budget Awareness)

```js
if (entities.length > maxEntities) {
  stopSpawning();
}
```

### Design Insight

A smooth game that limits itself feels better than a broken one.

### Exercises — Game 68

- Add an FPS counter.
- Cap entity counts.
- Degrade visuals under load.
- Pause non-essential logic.

### AI Vibe Prompts — Game 68

- “What is a frame budget?”
- “How can I measure performance without tools?”
- “How do games degrade gracefully?”

## Chapter 17 Pattern Summary

Across Games 65–68, you learned:

- Less work means smoother games.
- DOM updates are costly.
- Optimization is about avoiding work.
- Performance must be designed, not patched.

You now know why games feel smooth.

## Knowledge Check

### 1) What is the biggest cause of poor performance in DOM games?

**Correct Answer:** Unnecessary DOM updates.

**Explanation:** DOM operations trigger layout and paint work, which is far more expensive than JavaScript calculations.

### 2) Why batch DOM updates?

**Correct Answer:** To reduce layout recalculations.

**Explanation:** Batching allows the browser to apply changes efficiently.

### 3) Why optimize collision checks?

**Correct Answer:** Because collision logic scales poorly with many objects.

**Explanation:** Checking every object against every other object is computationally expensive.

### 4) What is a frame budget?

**Correct Answer:** The amount of time available per frame to do work.

**Explanation:** At 60 FPS, you have about 16 ms per frame.

### 5) Why limit entities under load?

**Correct Answer:** To preserve smooth gameplay.

**Explanation:** Graceful limits feel better than dropped frames or freezes.

## Chapter 17 Takeaways

You can now:

- Identify performance bottlenecks.
- Optimize rendering and logic.
- Design for smoothness.
- Build scalable DOM games.

Your games don't just work—they perform.
