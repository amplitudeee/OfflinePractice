# Game 43 — Smooth Slider

## Interpolated Motion

### What You're Building

A slider that:

- Smoothly moves toward a target position.
- Never jumps instantly.
- Feels fluid and responsive.

### Concepts Introduced

- Interpolation
- Easing motion
- Distance-based movement

### JavaScript (Core Logic)

```js
x += (targetX - x) * 0.1;
```

### Why This Works

- The closer you get, the smaller the movement.
- Motion eases naturally.
- Movement feels “alive.”

This technique appears everywhere:

- Camera movement
- UI animations
- Follow behavior

### Exercises — Game 43

- Change easing strength.
- Add vertical easing.
- Add snapping at close distance.
- Use mouse position as a target.

### AI Vibe Prompts — Game 43

- “Why does this never overshoot?”
- “What happens if the multiplier is too high?”
- “How is easing different from velocity?”
