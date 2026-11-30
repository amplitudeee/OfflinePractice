# Game 55 — Menu-Driven Game

## Player Choice and Navigation

### What You're Building

A game with:

- A menu
- Selectable modes
- Different rule sets per mode

### Concepts Introduced

- Menu systems
- Branching game logic
- Configuration-driven gameplay

### JavaScript (Core Logic)

```js
function startGame(mode) {
  settings.mode = mode;
  gameState = 'play';
}
```

### Design Insight

Menus don't change logic directly. They change configuration, which the game logic reads.

### Exercises — Game 55

- Add difficulty selection.
- Add locked modes.
- Add descriptions for each mode.
- Remember the last chosen mode.

### AI Vibe Prompts — Game 55

- “Why separate configuration from logic?”
- “How do menus influence replayability?”
- “What makes menus intuitive?”
