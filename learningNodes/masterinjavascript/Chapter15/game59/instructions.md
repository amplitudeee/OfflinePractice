# Game 59 — Swipe Step Maze

## What You're Building

A mobile-first maze controlled by swipe gestures, not clicks.

## Starter Code

```html
<div id="grid"></div>
```

```css
#grid {
  width: 300px;
  height: 300px;
  border: 2px solid #333;
}
```

## Swipe Detection Logic

```js
let startX = 0;
let startY = 0;

grid.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  startX = t.clientX;
  startY = t.clientY;
});

grid.addEventListener('touchend', (e) => {
  const t = e.changedTouches[0];
  const dx = t.clientX - startX;
  const dy = t.clientY - startY;

  if (Math.abs(dx) > Math.abs(dy)) {
    dx > 30 ? move('right') : dx < -30 && move('left');
  } else {
    dy > 30 ? move('down') : dy < -30 && move('up');
  }
});
```

### What You Learned

- Touch is gesture-based.
- Thresholds prevent accidental input.
- Direction detection is relative, not absolute.

### Exercises

- Add diagonal swipes.
- Adjust swipe strength.
- Add mouse fallback.
- Prevent page scrolling.
