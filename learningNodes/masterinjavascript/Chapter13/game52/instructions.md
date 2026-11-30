# Game 52 — Session Challenge

## Temporary Persistence

### What You're Building

A session-based game where:

- Progress persists only while the tab is open.
- Refreshing resets everything.
- Quitting the browser clears progress.

### Concepts Introduced

- `sessionStorage`
- Scope of persistence
- Lifecycle thinking

### JavaScript (Core Logic)

```js
const attempts = Number(sessionStorage.getItem('attempts')) || 0;
sessionStorage.setItem('attempts', attempts);
```

### Design Insight

Not all persistence should last forever. Sometimes:

- Short-term memory is better.
- Long-term storage creates pressure.
- Sessions feel fairer.

### Exercises — Game 52

- Compare `sessionStorage` vs. `localStorage`.
- Add a countdown session.
- Visualize session lifetime.
- Combine session and local storage.

### AI Vibe Prompts — Game 52

- “When should sessionStorage be preferred?”
- “What risks exist with persistent storage?”
- “How do I clear storage safely?”

## Chapter 13 Pattern Summary

Across Games 49–52, you learned:

- Persistence builds trust.
- Storage is string-based.
- Restoring state requires reinitialization.
- Not everything should be saved.

Your games now remember the player.

## Knowledge Check

### 1) Why must values from `localStorage` be converted?

**Correct Answer:** Because `localStorage` stores strings only.

**Explanation:** Without conversion, numbers behave like text, causing logic errors.

### 2) Why should only better scores overwrite a high score?

**Correct Answer:** To preserve meaningful achievement.

**Explanation:** Overwriting indiscriminately destroys the purpose of a high score.

### 3) Why separate settings from game state?

**Correct Answer:** Because settings describe preferences, not progress.

**Explanation:** Mixing them complicates logic and resets.

### 4) What is the difference between `localStorage` and `sessionStorage`?

**Correct Answer:** `localStorage` persists across sessions; `sessionStorage` does not.

**Explanation:** Choosing the wrong one can frustrate or confuse players.

### 5) What is a common mistake when restoring state?

**Correct Answer:** Forgetting to update the UI and logic to match restored data.

**Explanation:** State without synchronization causes inconsistencies.

## Chapter 13 Takeaways

You can now:

- Save and restore progress.
- Persist scores and settings.
- Design fair memory systems.
- Think about player trust.

Your games now carry history.
