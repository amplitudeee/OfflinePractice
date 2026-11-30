# Chapter 15 — Mastering Keyboard, Mouse, and Touch Input

## Games 57–60

In this chapter, you move beyond simple clicks and buttons and begin building responsive, real-feeling games. Input is no longer “press a button → do a thing.” Instead, you'll work with continuous control, gesture detection, and multi-input systems that feel natural across devices.

This chapter is a major transition point in the book.

You will learn how to:

- Track input state over time
- Handle keyboard, mouse, and touch correctly
- Normalize different input types into shared logic
- Build games that work on desktop and mobile

### Games in This Chapter

| Game | Title | Primary Skill |
|---|---|---|
| 57 | Key Dash Arena | Keyboard state + movement loop |
| 58 | Mouse Glide Trainer | Mouse tracking + smoothing |
| 59 | Swipe Step Maze | Touch gestures + swipe logic |
| 60 | Hybrid Input Rhythm | Unified input abstraction |

# Game 57 — Key Dash Arena

## What You're Building

A simple arena where a player square moves smoothly using keyboard input. Holding keys moves continuously—tapping does not.

This teaches real game movement, not form input.

## Starter Code (HTML + CSS)

```html
<div id="arena">
  <div id="player"></div>
</div>
```

```css
#arena {
  width: 500px;
  height: 300px;
  border: 2px solid #333;
  position: relative;
}

#player {
  width: 30px;
  height: 30px;
  background: dodgerblue;
  position: absolute;
  top: 135px;
  left: 235px;
}
```

## Core JavaScript Concepts

### Step 1: Track Key State

```js
const keys = {};

window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});
```

Instead of reacting once, we remember what is currently pressed.

### Step 2: Game Loop Movement

```js
const player = document.getElementById('player');
let x = 235;
let y = 135;

function loop() {
  if (keys['ArrowUp']) y -= 3;
  if (keys['ArrowDown']) y += 3;
  if (keys['ArrowLeft']) x -= 3;
  if (keys['ArrowRight']) x += 3;

  player.style.transform = `translate(${x}px, ${y}px)`;
  requestAnimationFrame(loop);
}

loop();
```

### What You Learned

- Why `keydown` alone is not enough
- How continuous movement works
- How game loops differ from UI events

### Exercises — Game 57

- Add WASD support.
- Prevent leaving the arena.
- Add sprint with Shift.
- Add friction (movement slows when released).
