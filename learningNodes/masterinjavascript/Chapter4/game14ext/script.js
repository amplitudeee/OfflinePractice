const startBtn = document.querySelector("#start-btn");
const stopBtn = document.querySelector("#stop-btn");
const reactionTimeDisplay = document.querySelector("#reaction-time-display");
const recordP = document.querySelector('#record-p')
const recordsDisplay = document.querySelector("#records-display");
const highScoreDisplay = document.querySelector("#high-score");

let round = 1
let totalRounds = 3
let roundTimes = []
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
  // display average reaction time
  roundTimes.forEach((roundTime) => {
    roundAverage += roundTime
  })

  roundAverage = roundAverage / totalRounds

  // avg reaction
  recordP.textContent = `Average Score: <span id="${average}"></span>`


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
    document.body.style.backgroundColor = "#2c3e50";
    reactionTimeDisplay.style.color = "#D8B4FE";
    reactionTimeDisplay.textContent = "Too early!";
    return;
  }

  // record reaction time
  roundTimes[round] = performance.now() - startTime;

  // indicate user reaction time with color
  getReactionColor(roundTimes[round])

  // display reaction time
  reactionTimeDisplay.textContent = roundTimes[round] + " ms";

  // increment round
  round++

  // clear timer
  clearTimeout(timeoutId);

  // display past 3 records only
  records.push(reactionTime.toFixed(0));
  while (records.length > 3) {
    records.shift();
  }

  recordP.textContent = `Records: <span id="${records.join("\n")}"></span>`


  // update high score if necessary
  highScore = reactionTime < highScore ? reactionTime : highScore;
  highScoreDisplay.textContent = highScore + " ms";

  // Reset game after alloted rounds
  round > totalRounds ? endGame() : startNewRound()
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
