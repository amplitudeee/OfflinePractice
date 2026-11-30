# Game 51 — Remember My Settings

## Saving Player Preferences

### What You're Building

A game where:

- Players choose settings (difficulty, sound).
- Their choices persist.
- The game loads with preferences applied.

### Concepts Introduced

- Saving preferences
- Applying settings on load
- Separating settings from gameplay state

### JavaScript (Core Logic)

```js
const settings = JSON.parse(localStorage.getItem('settings')) || {
  difficulty: 'normal',
  sound: true
};

localStorage.setItem('settings', JSON.stringify(settings));
```

### Why JSON Matters

You cannot store objects directly. You must:

- Convert to JSON.
- Store as a string.
- Parse on load.

### Exercises — Game 51

- Add more settings.
- Create a settings menu.
- Add defaults for missing values.
- Allow resetting to defaults.

### AI Vibe Prompts — Game 51

- “What happens if JSON.parse fails?”
- “Why separate settings from game state?”
- “How do professional games manage settings?”
