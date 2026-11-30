# Game 18 — Speed Guess

## Faster Decisions, Smaller Windows

### What You're Building

A number guessing game where:

- The secret number is random.
- The player must guess quickly.
- Time decreases after each wrong guess.

### Concepts Introduced

- Dynamic difficulty
- Shrinking time windows
- Combining conditionals with timers

### JavaScript (Core Logic)

```js
let timeLimit = 5;

function wrongGuess() {
  timeLimit -= 1;
}
```

### Design Insight

Difficulty doesn't always mean “harder rules.” Sometimes it means:

- Less time
- More pressure
- Fewer chances

### Exercises — Game 18

- Prevent time from going below 1 second.
- Add a visual warning as time shrinks.
- Add bonus time for correct guesses.
- Track best performance.

### AI Vibe Prompts — Game 18

- “How do I prevent negative timers?”
- “How can I visually show increasing difficulty?”
- “What makes shrinking time feel stressful?”
