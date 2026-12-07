const startBtn = document.querySelector("#start-btn");
const stopBtn = document.querySelector("#stop-btn");
const reactionTimeDisplay = document.querySelector("#reaction-time-display");
const recordP = document.querySelector('#record-p')
const highScoreDisplay = document.querySelector("#high-score");

let round = 0
let totalRounds = 3
let roundTimes = []
let averagedTime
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

function swapBtns() {
  stopBtn.hidden = !stopBtn.hidden
  startBtn.hidden = !startBtn.hidden
}

function getReactionColor (time) {
  if (time < fastThreshold) return "green";
  if (time < medThreshold) return "yellow";
  return "red";
}

function startNewRound () {
  reactionTimeDisplay.style.color = "black";
  document.body.style.backgroundColor = "red";
  randomNumber =
    (Math.floor(Math.random() * countTimeMax) + countTimeMin) * 1000;
    // set timer for time set above
  timeoutId = setTimeout(() => {
    startTime = performance.now();
    document.body.style.backgroundColor = "green";
  }, randomNumber);
}

function endGame () {

  for (let i = 0; i < roundTimes.length; i++) {
    totalTime += roundTimes[i]
  }

  averagedTime = totalTime / roundTimes.length

  // avg reaction
  recordP.textContent = `Average Score: <span>${averagedTime}</span>`

  // update high score if necessary
  highScore = averagedTime < highScore ? averagedTime : highScore;
  highScoreDisplay.textContent = highScore + " ms";

  // reset game
  document.body.style.backgroundColor = "#2c3e50";
  clearTimeout(timeoutId);
  swapBtns()
  round = 1
}

startBtn.addEventListener("click", () => {
  startBtn.hidden = true;
  stopBtn.hidden = false;
  startNewRound()
});

stopBtn.addEventListener("click", () => {
  // indicate for early click and do nothing
  if (document.body.style.backgroundColor != "green") {
    reactionTimeDisplay.style.color = "#D8B4FE";
    reactionTimeDisplay.textContent = "Too early!";
    return;
  }

  // record reaction time
  roundTimes[round] = performance.now() - startTime;

  // indicate user reaction time with color
  reactionTimeDisplay.style.color = getReactionColor(roundTimes[round])

  // display reaction time
  reactionTimeDisplay.textContent = roundTimes[round] + " ms";

  // display past 3 records only
  records.push(roundTimes[round].toFixed(0));
  while (records.length > 3) {
    records.shift();
  }
  recordP.textContent = `Records: <span>${records.join("\n")}</span>`

  // increment round
  round++

  startNewRound()

  // // Reset game after alloted rounds
  // round > (totalRounds - 1) ? endGame() : startNewRound()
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
