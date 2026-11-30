# Game 60 — Hybrid Input Rhythm

## What You're Building

A rhythm game that accepts keyboard, mouse, and touch—all mapped to the same action.

## Input Abstraction Layer

```js
function registerHit() {
  console.log('HIT!');
}

window.addEventListener('keydown', (e) => {
  if (e.key === ' ') registerHit();
});

window.addEventListener('click', registerHit);
window.addEventListener('touchstart', registerHit);
```

All input routes into one meaning.

### What You Learned

- Input normalization
- Accessibility-aware design
- Multi-device compatibility

### Exercises

- Add timing windows.
- Track accuracy.
- Disable specific inputs.
- Add visual feedback.

## Knowledge Check — Chapter 15

### 1) Why track key state instead of reacting to `keydown`?

**Answer:** Because movement must continue while keys are held, not just fire once.

### 2) Why smooth mouse movement?

**Answer:** Raw mouse input is jittery and feels unnatural in games.

### 3) Why use swipe thresholds?

**Answer:** To avoid accidental gestures from small movements.

### 4) Why normalize input?

**Answer:** To keep game logic independent of device type.

### 5) What makes input feel “good”?

**Answer:** Consistency, feedback, and predictability.

## Learning — Learn With AI

### Practice Prompts

- Explain why keyboard movement feels different than clicking buttons.
- Help me refactor this mouse movement code to feel more natural.
- How do professional games handle touch input?
- Design an input abstraction system for a browser game.

## Chapter 15 Takeaway

Input is the language players use to communicate with your game. Master it—and everything you build afterward becomes better.
