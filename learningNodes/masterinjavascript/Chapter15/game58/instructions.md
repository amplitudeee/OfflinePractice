# Game 58 — Mouse Glide Trainer

## What You're Building

A target that follows the mouse smoothly, not instantly—like professional aiming tools.

## Starter Code

```html
<div id="zone">
  <div id="dot"></div>
</div>
```

```css
#zone {
  width: 500px;
  height: 300px;
  border: 2px solid #333;
  position: relative;
}

#dot {
  width: 20px;
  height: 20px;
  background: crimson;
  border-radius: 50%;
  position: absolute;
}
```

## Core JavaScript

### Step 1: Track Mouse Position

```js
let targetX = 0;
let targetY = 0;

zone.addEventListener('mousemove', (e) => {
  const rect = zone.getBoundingClientRect();
  targetX = e.clientX - rect.left;
  targetY = e.clientY - rect.top;
});
```

### Step 2: Smooth Movement (Lerp)

```js
let x = 250;
let y = 150;

function animate() {
  x += (targetX - x) * 0.1;
  y += (targetY - y) * 0.1;

  dot.style.transform = `translate(${x}px, ${y}px)`;
  requestAnimationFrame(animate);
}

animate();
```

### What You Learned

- Mouse movement is noisy.
- Smoothing improves feel.
- Interpolation is a core game technique.

### Exercises

- Adjust smoothing strength.
- Add a trail effect.
- Add “snap” mode.
- Turn it into an aim trainer.
