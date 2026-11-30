# Game 87 — Playtest Feedback Loop

## Listening to Players

### What You're Building

A game that:

- Collects player feedback.
- Tracks failure points.
- Logs performance metrics.

### Concepts Introduced

- Playtest logging
- Qualitative vs. quantitative feedback
- Feedback loops

### JavaScript (Core Idea)

```js
logEvent('failedAtLevel', level);
```

### Design Insight

Players tell you:

- Where they're frustrated
- Not always why

Your job is interpretation.

### Exercises — Game 87

- Log retries per level.
- Track time to failure.
- Add an optional feedback form.
- Identify patterns.

### AI Vibe Prompts — Game 87

- “What feedback should I ignore?”
- “How do I interpret conflicting feedback?”
- “What patterns signal balance issues?”
