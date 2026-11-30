# Game 34 — Two-Card Memory

## Hidden Values and Reveal Logic

### What You're Building

A memory game where:

- Cards start face-down.
- Clicking reveals values.
- Matches stay revealed.
- Mismatches flip back immediately.

### Concepts Introduced

- Hidden vs. revealed state
- Guarding against invalid clicks
- Conditional rendering

### JavaScript (Core Logic)

```js
if (revealed[index] || locked) return;

revealed[index] = true;
```

### Key Insight

You must lock input during critical transitions.

Without locking:

- Players can click too fast.
- State becomes inconsistent.
- Matches break.

### Exercises — Game 34

- Add reveal animations.
- Count attempts.
- Add a restart option.
- Track matched pairs.

### AI Vibe Prompts — Game 34

- “What bugs occur if clicks aren't locked?”
- “How should revealed state be stored?”
- “Why separate revealed and matched state?”
