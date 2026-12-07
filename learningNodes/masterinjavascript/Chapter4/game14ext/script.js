const startBtn = document.querySelector("#start-btn");
const stopBtn = document.querySelector("#stop-btn");
const reactionTimeDisplay = document.querySelector("#reaction-time-display");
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

function getReactionColor (time) {
  if (time < fastThreshold) return "green";
  if (time < medThreshold) return "yellow";
  return "red";
}

function playRound () {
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

startBtn.addEventListener("click", () => {
  startBtn.hidden = true;
  stopBtn.hidden = false;
  playRound()
});

stopBtn.addEventListener("click", () => {
  // indicate 2 early and do nothing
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

  // Reset game after alloted rounds
  if (round > totalRounds) {
    // reset background
    document.body.style.backgroundColor = "#2c3e50";

    // display average reaction time
    // roundTimes.forEach((roundTime) => {
    //   roundAverage += roundTime
    // })

    // roundAverage = roundAverage / totalRounds

    // reset game
    clearTimeout(timeoutId);
    startBtn.hidden = false;
    stopBtn.hidden = true;
    document.body.style.backroundColor = "grey";
    round = 1

  } else {
    clearTimeout(timeoutId);
    // display past 3 records only
    records.push(reactionTime.toFixed(0));
    while (records.length > 3) {
      records.shift();
    }
    recordsDisplay.textContent = records.join("\n");

    // update high score if necessary
    highScore = reactionTime < highScore ? reactionTime : highScore;
    highScoreDisplay.textContent = highScore + " ms";
    
    // play new round
    playRound()
  }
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
