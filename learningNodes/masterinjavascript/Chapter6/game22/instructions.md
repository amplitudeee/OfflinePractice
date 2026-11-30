# Game 22 — Typing Accuracy Test

## Measuring Correctness, Not Speed

### What You're Building

A typing game where:

- A phrase is shown.
- The player types it exactly.
- Accuracy is measured, not just completion.

### Concepts Introduced

- String comparison
- Trimming whitespace
- Tracking character-by-character accuracy

### JavaScript (Core Logic)

```js
const typed = input.value.trim();
const expected = phrase.trim();

if (typed === expected) {
  result.textContent = '✅ Perfect!';
}
```

### Key Insight

Speed doesn't matter if the input is wrong.

Many applications value:

- Correctness
- Consistency
- Clarity

### Exercises — Game 22

- Highlight incorrect characters.
- Allow partial matches.
- Add a timer after correctness is achieved.
- Add difficulty levels (longer phrases).

### AI Vibe Prompts — Game 22

- “How do I compare strings character by character?”
- “What is whitespace and why does trim matter?”
- “How could I score accuracy as a percentage?”
