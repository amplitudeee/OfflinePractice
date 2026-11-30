# Game 23 — Input Validation Challenge

## Layered Validation

### What You're Building

A challenge game where:

- The player must enter a value.
- Multiple rules apply.
- Each rule gives specific feedback.

### Concepts Introduced

- Multiple guard clauses
- Rule ordering
- Layered feedback

### JavaScript (Core Logic)

```js
if (value === '') {
  msg.textContent = 'Input required.';
  return;
}

if (value.length < 5) {
  msg.textContent = 'Too short.';
  return;
}

if (!value.includes('@')) {
  msg.textContent = 'Must include an @ symbol.';
  return;
}
```

### Why Order Matters

Only the first failing rule should trigger. This prevents:

- Confusing messages
- Conflicting feedback
- User frustration

### Exercises — Game 23

- Add regex validation.
- Add a success animation.
- Show all failed rules at once.
- Convert this into a form-based game.

### AI Vibe Prompts — Game 23

- “How do I design validation rules in the right order?”
- “What’s the UX difference between single vs multiple error messages?”
- “How could I reuse validation logic?”
