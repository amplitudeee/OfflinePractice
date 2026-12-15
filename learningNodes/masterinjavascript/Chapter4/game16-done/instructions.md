# Game 16 — Stop the Timer

## Player-Controlled Timing

### What You're Building

A game where:

- A timer starts counting up.
- The player must stop it as close to a target time as possible.

This flips control:

- The player controls timing.
- Precision matters.

### Concepts Introduced

- Counting upward with intervals
- Comparing times
- Accuracy scoring

### JavaScript (Core Logic)

```js
let elapsed = 0;

const timer = setInterval(() => {
  elapsed += 0.1;
  display.textContent = elapsed.toFixed(1);
}, 100);

stopBtn.addEventListener('click', () => {
  clearInterval(timer);
});
```

### Why This Is Important

Not all games count down. Many games measure how long something lasts.

This pattern appears in:

- Speed runs
- Endurance challenges
- Survival games

### Exercises — Game 16

- Change the target time.
- Score based on closeness.
- Add multiple rounds.
- Add visual precision indicators.

### AI Vibe Prompts — Game 16

- “How accurate is setInterval really?”
- “What causes timer drift?”
- “How could I improve precision?”

## Chapter 4 Pattern Summary

Across Games 13–16, you learned:

- Time is asynchronous.
- Timers must be controlled explicitly.
- State prevents timing bugs.
- Urgency changes player behavior.

Time is a **mechanic**, not just a number.

## Knowledge Check

### 1) What is the main difference between `setTimeout` and `setInterval`?

- A. One is faster
- B. One repeats, the other runs once
- C. One blocks code
- D. One works only in games

**Correct Answer:** B

**Explanation:** `setTimeout` runs a function once after a delay. `setInterval` runs a function repeatedly at a fixed interval until stopped.

### 2) Why must timers usually be cleared?

- A. For style reasons
- B. To prevent memory leaks and incorrect game state
- C. Because JavaScript requires it
- D. Only for animations

**Correct Answer:** B

**Explanation:** Uncleared timers can continue firing after a game ends or resets, causing unexpected behavior and bugs.

The screenshot ends after question 2, so no additional knowledge-check questions are included.


Today's JavaScript debugging lesson: Never do math with UI-formatted strings. 💡
I spent way too long trying to figure out why my timer game's scoring logic was broken—only to realize I was mixing raw milliseconds, converted seconds, and .toFixed() strings in the same calculations (plus a sneaky variable typo).
Once I standardized everything to raw milliseconds under the hood and saved formatting strictly for .textContent, everything snapped into place.
Clean data in, clean logic out. Satisfying to finally squash that one! ✅
#JavaScript #SoftwareEngineering #WebDev #ProblemSolving #100DaysOfCode