# Game 42 — Bouncing Ball

## Velocity and Reflection

### What You're Building

A ball that:

- Moves diagonally.
- Bounces off screen edges.

### Concepts Introduced

- Velocity (`vx`, `vy`)
- Boundary collision
- Direction reversal

### JavaScript (Core Logic)

```js
let x = 50;
let y = 50;
let vx = 3;
let vy = 2;

function loop() {
  x += vx;
  y += vy;

  if (x <= 0 || x >= maxX) vx *= -1;
  if (y <= 0 || y >= maxY) vy *= -1;

  ball.style.transform = `translate(${x}px, ${y}px)`;
  requestAnimationFrame(loop);
}
```

### Key Insight

Movement becomes realistic when you separate:

- Position (where something is)
- Velocity (how fast it's moving)

This separation is fundamental.

### Exercises — Game 42

- Add gravity (constant downward velocity).
- Add a speed increase after each bounce.
- Add multiple balls.
- Add a color change on bounce.

### AI Vibe Prompts — Game 42

- “Why is velocity separate from position?”
- “What causes the bounce effect?”
- “How would gravity change this logic?”
