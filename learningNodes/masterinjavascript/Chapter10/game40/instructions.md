# Game 40 — Simple Chase Game

## Movement with Intent

### What You're Building

A chase game where:

- One object follows another.
- Distance determines win or lose.
- Movement feels intentional.

### Concepts Introduced

- Vector thinking (direction)
- Following behavior
- Distance calculation

### JavaScript (Core Logic)

```js
const dx = playerX - enemyX;
const dy = playerY - enemyY;

enemyX += dx * 0.02;
enemyY += dy * 0.02;
```

### Key Insight

This is the beginning of AI behavior:

- Enemies don't teleport.
- They react to player position.

### Exercises — Game 40

- Add multiple chasers.
- Change chase speed.
- Add escape zones.
- Add a win timer.

### AI Vibe Prompts — Game 40

- “How does vector movement work intuitively?”
- “Why is multiplying by a small number important?”
- “How can I make chasing feel fair?”

## Chapter 10 Pattern Summary

Across Games 37–40, you learned:

- Movement is continuous state.
- Position is just data.
- Collision is math, not magic.
- Motion adds intensity and challenge.

This chapter unlocks action games.

## Knowledge Check

### 1) Why store position in variables instead of reading from the DOM?

**Correct Answer:** Because logic should control the UI, not depend on it.

**Explanation:** DOM reads are slower and can cause inconsistencies. State should live in JavaScript.

### 2) Why is `transform` often preferred for movement?

**Correct Answer:** Because it's smoother and more performant.

**Explanation:** Transforms avoid layout recalculations, making animations smoother.

### 3) What is collision detection fundamentally?

**Correct Answer:** Comparing positions and sizes mathematically.

**Explanation:** Visual overlap doesn't matter—only numeric boundaries do.

### 4) Why should movement respect boundaries?

**Correct Answer:** To keep gameplay fair and predictable.

**Explanation:** Allowing movement outside the intended space breaks game logic and UX.

### 5) Why is following behavior considered early AI?

**Correct Answer:** Because it reacts to player state using rules.

**Explanation:** Even simple reactive movement is rule-based decision-making.
