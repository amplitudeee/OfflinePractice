# Game 50 — Progress Tracker

## Remembering Where the Player Left Off

### What You're Building

A game that:

- Tracks the player's level.
- Saves it automatically.
- Resumes on reload.

### Concepts Introduced

- Saving structured progress
- Restoring state on load
- Syncing the UI with saved data

### JavaScript (Core Logic)

```js
let level = Number(localStorage.getItem('level')) || 1;

function saveProgress() {
  localStorage.setItem('level', level);
}
```

### Key Insight

Restoring state is not enough. You must also:

- Update the UI.
- Restore rules.
- Reinitialize timers or loops.

### Exercises — Game 50

- Add checkpoints.
- Add a “Start New Game” option.
- Add progress visualization.
- Save additional stats.

### AI Vibe Prompts — Game 50

- “When should progress be saved?”
- “What happens if saved state conflicts with code changes?”
- “How do I version saved data?”
