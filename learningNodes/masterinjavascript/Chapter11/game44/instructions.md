# Game 44 — Chase with Acceleration

## Natural Pursuit

### What You're Building

An enemy that:

- Accelerates toward the player.
- Slows down naturally.
- Feels less robotic.

### Concepts Introduced

- Acceleration
- Friction (damping)
- Layered motion logic

### JavaScript (Core Logic)

```js
vx += (targetX - x) * 0.01;
vy += (targetY - y) * 0.01;

vx *= 0.9;
vy *= 0.9;

x += vx;
y += vy;
```

### Design Insight

Acceleration-based movement:

- Feels organic.
- Avoids sharp turns.
- Is easier to tune.

This is a stepping stone to AI behavior.

### Exercises — Game 44

- Adjust friction values.
- Add max speed.
- Add flee behavior.
- Add multiple enemies.

### AI Vibe Prompts — Game 44

- “What does friction simulate?”
- “Why apply acceleration before movement?”
- “How can I tune this for difficulty?”

## Chapter 11 Pattern Summary

Across Games 41–44, you learned:

- Animation loops drive real-time games.
- Velocity controls movement.
- Acceleration controls feel.
- Smooth motion improves UX dramatically.

This chapter teaches feel, not just mechanics.

## Knowledge Check

### 1) Why is `requestAnimationFrame` preferred for animation?

**Correct Answer:** Because it synchronizes with the browser's repaint cycle.

**Explanation:** This produces smoother motion and better performance than fixed intervals.

### 2) Why separate position from velocity?

**Correct Answer:** To control movement direction and speed independently.

**Explanation:** Velocity lets you change motion without directly manipulating position.

### 3) What does interpolation accomplish?

**Correct Answer:** It smoothly moves values toward a target.

**Explanation:** Interpolation prevents abrupt jumps and creates natural motion.

### 4) Why add friction to movement?

**Correct Answer:** To prevent infinite acceleration and overshooting.

**Explanation:** Friction simulates resistance and stabilizes motion.

### 5) What causes animation loops to “run forever”?

**Correct Answer:** Calling `requestAnimationFrame` recursively without stopping conditions.
