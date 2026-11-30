# Game 71 — Visual Feedback System

## Communicating State Changes

### What You're Building

A system where:

- Success flashes green.
- Failure flashes red.
- Transitions are animated.

### Concepts Introduced

- CSS transitions
- State-based styling
- Feedback layering

### JavaScript (Core Logic)

```js
element.classList.add('success');
setTimeout(() => element.classList.remove('success'), 300);
```

### Design Insight

Feedback should be brief and clear. Lingering effects confuse players.

### Exercises — Game 71

- Add a shake animation on error.
- Add score pop-ups.
- Chain multiple feedback effects.
- Add accessibility-friendly indicators.

### AI Vibe Prompts — Game 71

- “Why are short animations more effective?”
- “How can feedback be layered without clutter?”
- “What visual cues help learning?”
