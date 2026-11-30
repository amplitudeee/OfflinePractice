# Chapter 7 — Arrays as Game State: Scores, Sequences, and Memory

Up to now, most of your games have relied on single values:

- One timer
- One score
- One answer
- One input

Real games don't work that way. They track:

- Multiple scores
- Sequences of actions
- Histories
- Collections of things

That's what arrays are for. In this chapter, you'll learn how arrays become the backbone of game state.

## What You'll Build in This Chapter (Games 25–28)

You will build four games that each use arrays in a different, increasingly powerful way:

- Game 25 — Score Tracker
- Game 26 — High Score List
- Game 27 — Sequence Memory Game
- Game 28 — Item Collector

Each game builds directly on the previous one.

## Core Concepts You'll Learn

By the end of this chapter, you will understand:

- What arrays really represent
- How to add, remove, and reset values
- How arrays model game history
- How arrays drive rendering
- Why arrays are essential for scaling games

Arrays are not just storage—they are **game memory**.

## Learning Setup: Thinking in Collections

Instead of asking, “What is the current value?” you now ask: “What has happened so far?”

### AI Vibe Prompt (Before Coding)

Ask AI: “Explain arrays using a game example instead of a definition.”

Keep that explanation in mind as you build.

# Game 25 — Score Tracker

## Tracking Progress Over Time

### What You're Building

A game that:

- Records scores from each round
- Stores them in an array
- Displays the history

### Concepts Introduced

- Array creation
- `.push()`
- Indexing
- Rendering lists

### JavaScript (Core Logic)

```js
const scores = [];

function addScore(value) {
  scores.push(value);
  renderScores();
}
```

### Detailed Explanation

- `scores` holds all past results.
- `.push()` adds to the end.
- Rendering uses the array as a data source.

This pattern is reused constantly.

### Exercises — Game 25

- Add timestamps to scores.
- Limit the list to the last 5 entries.
- Clear score history.
- Highlight the highest score.

### AI Vibe Prompts — Game 25

- “Why is an array better than multiple variables?”
- “How would I remove the oldest score?”
- “How do I loop through an array safely?”
