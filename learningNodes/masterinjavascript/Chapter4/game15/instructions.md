# Game 15 — Timed Click Challenge

## Pressure + Repetition

### What You're Building

A game where:

- The player clicks as many times as possible.
- Time runs out.
- The score increases with each click.

### Concepts Introduced

- Combining timers with user input
- Enabling and disabling buttons
- Live score updates

### JavaScript (Core Logic)

```js
let score = 0;
let timeLeft = 5;

button.disabled = false;

const timer = setInterval(() => {
  timeLeft--;

  if (timeLeft === 0) {
    clearInterval(timer);
    button.disabled = true;
  }
}, 1000);
```

### Key Insight

Timers control availability. When time ends:

- Input must stop.
- State must lock.
- The UI must reflect it.

### Exercises — Game 15

- Add bonus points for fast clicking.
- Track high score.
- Add sound or visual feedback.
- Add “sudden death” mode.

### AI Vibe Prompts — Game 15

- “How do I prevent clicking after time ends?”
- “What causes race conditions with timers?”
- “How can I sync UI updates with timer ticks?”
