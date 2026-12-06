const startBtn = document.querySelector("#start-btn");
const stopBtn = document.querySelector("#stop-btn");
const reactionTimeDisplay = document.querySelector("#reaction-time-display");
const recordsDisplay = document.querySelector("#records-display");
const highScoreDisplay = document.querySelector("#high-score");

const countTimeMax = 5;
const countTimeMin = 2;
let startTime;
let endTime;
let reactionTime;
let timeoutId;
let records = [];
let highScore = 500;
const fastThreshold = 250;
const medThreshold = 350;
const slowThreshold = 450;

startBtn.addEventListener("click", () => {
  reactionTimeDisplay.style.color = "black";
  document.body.style.backgroundColor = "red";
  // set random time
  randomNumber =
    (Math.floor(Math.random() * countTimeMax) + countTimeMin) * 1000;
  console.log(randomNumber);
  startBtn.hidden = true;
  stopBtn.hidden = false;

  // set timer for time set above
  timeoutId = setTimeout(() => {
    startTime = performance.now();
    document.body.style.backgroundColor = "green";
  }, randomNumber);
});

stopBtn.addEventListener("click", () => {
  // stop timer if button hit too early
  if (document.body.style.backgroundColor != "green") {
    clearTimeout(timeoutId);
    document.body.style.backgroundColor = "#2c3e50";
    reactionTimeDisplay.style.color = "#D8B4FE";
    reactionTimeDisplay.textContent = "Too early!";
    startBtn.hidden = false;
    stopBtn.hidden = true;
    return;
  }

  endTime = performance.now();

  // reset background
  document.body.style.backgroundColor = "#2c3e50";
  // display reaction time
  reactionTime = endTime - startTime;
  reactionTimeDisplay.textContent = reactionTime + " ms";

  // reset game
  clearTimeout(timeoutId);
  startBtn.hidden = false;
  stopBtn.hidden = true;
  document.body.style.backroundColor = "grey";

  // indicate user reaction time with color
  if (reactionTime < fastThreshold) {
    reactionTimeDisplay.style.color = "green";
  } else if (reactionTime < medThreshold) {
    reactionTimeDisplay.style.color = "yellow";
  } else if (reactionTime < slowThreshold) {
    reactionTimeDisplay.style.color = "red";
  }

  // display past 3 records only
  records.push(reactionTime.toFixed(0));
  while (records.length > 3) {
    records.shift();
  }
  recordsDisplay.textContent = records.join("\n");

  // update high score if necessary
  highScore = reactionTime < highScore ? reactionTime : highScore;
  highScoreDisplay.textContent = highScore + " ms";
});

// User can use spacebar aswell as click for this game
document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || event.repeat) return;

  event.preventDefault();

  if (!startBtn.hidden) {
    startBtn.click();
  } else {
    stopBtn.click();
  }
});
