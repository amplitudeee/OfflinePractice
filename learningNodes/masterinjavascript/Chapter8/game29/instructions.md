# Chapter 8 — Grids, Boards, and Visual Game Spaces

Up to now, your games have lived in lists and sequences:

- Scores
- Inventories
- Histories
- Memory sequences

In this chapter, you learn how to build spaces.

Grids allow you to represent:

- Game boards
- Maps
- Tiles
- Positions
- Movement areas

This is the foundation for:

- Tic-tac-toe
- Memory grids
- Match games
- Puzzle boards
- Strategy games

## What You'll Build in This Chapter (Games 29–32)

You will build four grid-based games that gradually increase in complexity:

- Game 29 — Grid Clicker
- Game 30 — Tile Reveal Game
- Game 31 — Pattern Finder
- Game 32 — Board Generator

Each game introduces a new way to think spatially using JavaScript.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- How to represent grids using arrays
- How to map data to DOM elements
- How indexes relate to rows and columns
- How to render and re-render game boards
- How grid-based thinking unlocks many genres

Grids are not complicated—they are **structured repetition**.

## Learning Setup: Thinking in Space

Instead of asking, “What happened?” you now ask: “Where did it happen?”

### AI Vibe Prompt (Before Coding)

Ask AI: “Explain how grids work in games using simple examples like chess or tic-tac-toe.”

# Game 29 — Grid Clicker

## Your First Game Board

### What You're Building

A grid of clickable tiles:

- Each tile can be clicked.
- Clicking changes its state.
- The grid updates visually.

### Concepts Introduced

- Generating elements with loops
- Grid layout (CSS Grid)
- Mapping array indexes to tiles
- Click handling per cell

### JavaScript (Core Logic)

```js
const grid = [];

for (let i = 0; i < 9; i++) {
  grid.push(false);
}
```

### Explanation

- Each array entry represents a tile.
- `false` means unchecked.
- `true` means clicked.
- The DOM reflects the array state.

This is **data-driven rendering**.

### Exercises — Game 29

- Change the grid size (4×4, 5×5).
- Count how many tiles are active.
- Add a reset button.
- Change colors based on state.

### AI Vibe Prompts — Game 29

- “How does an array represent a grid?”
- “What happens if grid size changes?”
- “Why shouldn't I hardcode tiles?”
