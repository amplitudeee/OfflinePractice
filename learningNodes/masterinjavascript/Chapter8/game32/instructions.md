# Game 32 — Board Generator

## Data → UI Mapping

### What You're Building

A board generator that:

- Creates grids dynamically.
- Adapts to different sizes.
- Re-renders cleanly.

### Concepts Introduced

- Dynamic board creation
- Clearing and re-rendering
- Separation of data and UI

### JavaScript (Core Logic)

```js
function renderBoard(size) {
  board.innerHTML = '';
  grid.length = 0;

  for (let i = 0; i < size * size; i++) {
    grid.push(null);
  }
}
```

### Design Insight

Good games:

- Rebuild from data.
- Don't rely on leftover DOM.
- Reset cleanly.

### Exercises — Game 32

- Add a size selector.
- Preserve state on resize.
- Add grid coordinates.
- Highlight rows/columns.

### AI Vibe Prompts — Game 32

- “Why should rendering be separate from logic?”
- “How do I avoid DOM duplication bugs?”
- “What patterns help scale grid games?”

## Chapter 8 Pattern Summary

Across Games 29–32, you learned:

- Grids are arrays with structure.
- The UI reflects data, not the other way around.
- Spatial thinking unlocks many games.
- Rendering is a repeatable process.

You are now ready for classic board games.

## Knowledge Check

### 1) Why are arrays commonly used to represent grids?

**Correct Answer:** Because arrays store ordered data that maps naturally to grid positions.

**Explanation:** Each index represents a cell. With simple math, indexes map to rows and columns.

### 2) Why should revealed tiles be locked?

**Correct Answer:** To prevent invalid or repeated actions.

**Explanation:** Allowing repeated actions on revealed tiles breaks game logic and player expectations.

### 3) What is data-driven rendering?

**Correct Answer:** Updating the UI based on data state rather than manual DOM changes.

**Explanation:** This prevents inconsistencies and makes resets and scaling easier.

### 4) Why is clearing the board before re-rendering important?

**Correct Answer:** To prevent duplicate elements and stale state.

**Explanation:** Leftover DOM causes unpredictable behavior and bugs.

### 5) Why does spatial reasoning matter in games?

**Correct Answer:** Because many game rules depend on position and relationships.

**Explanation:** Movement, patterns, collisions, and win conditions are all spatial problems.

## Chapter 8 Takeaways

You can now:

- Build grid-based games.
- Map arrays to boards.
- Reason spatially.
- Scale game boards dynamically.

You've unlocked an entire class of games.
