# Game 74 — Screen Reader Friendly Game

## Communicating Without Visuals

### What You're Building

A game where:

- Screen readers announce state changes.
- Important elements are labeled clearly.
- Non-essential visuals are ignored.

### Concepts Introduced

- ARIA labels
- Live regions
- Semantic HTML

### JavaScript (Core Logic)

```html
<div aria-live="polite" id="status"></div>
```

```js
status.textContent = 'Level completed';
```

### Key Insight

Screen readers don't “see” visuals. They read meaning.

### Exercises — Game 74

- Add descriptive labels to buttons.
- Announce score changes.
- Hide decorative elements from screen readers.
- Test with a screen reader simulator.

### AI Vibe Prompts — Game 74

- “What is aria-live used for?”
- “Why is semantic HTML important?”
- “How much should a screen reader announce?”
