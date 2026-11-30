# Game 66 — Efficient Rendering

## Batch and Minimize DOM Work

### What You're Building

A game that:

- Renders many objects.
- Initially updates the DOM one-by-one.
- Is later optimized using batching.

### Concepts Introduced

- Render batching
- `DocumentFragment`
- Minimizing layout thrashing

### JavaScript (Optimized Rendering)

```js
const fragment = document.createDocumentFragment();

items.forEach((item) => {
  fragment.appendChild(createElement(item));
});

container.appendChild(fragment);
```

### Key Insight

DOM work is expensive. Batch it.

### Exercises — Game 66

- Compare one-by-one vs. batch rendering.
- Add dynamic object counts.
- Remove off-screen elements.
- Profile large renders.

### AI Vibe Prompts — Game 66

- “What is layout thrashing?”
- “Why does batching improve performance?”
- “How do virtual DOMs help?”
