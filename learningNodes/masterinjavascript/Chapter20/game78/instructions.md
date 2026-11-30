# Game 78 — Defensive Input Game

## Guarding Against the Unexpected

### What You're Building

A game that:

- Receives invalid input.
- Survives bad data.
- Never crashes.

### Concepts Introduced

- Defensive programming
- Guard clauses
- Fail-safe defaults

### JavaScript (Core Logic)

```js
if (!Number.isFinite(value)) {
  return;
}
```

### Key Insight

Never assume input is valid—prove it before using it.

### Exercises — Game 78

- Add guards to every input.
- Log rejected input.
- Display friendly error messages.
- Test with extreme values.

### AI Vibe Prompts — Game 78

- “What assumptions should never be trusted?”
- “How do guard clauses prevent crashes?”
- “What is defensive programming?”
