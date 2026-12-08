const startBtn = document.querySelector("#start-btn");
const stopBtn = document.querySelector("#stop-btn");
const reactionTimeDisplay = document.querySelector("#reaction-time-display");
const recordP = document.querySelector('#record-P')
const recordsDisplay = document.querySelector("#records-display");
const highSingleTimeDisplay = document.querySelector("#high-time");
const highAverageTimeDisplay = document.querySelector('#high-average-time')

const difficulty = {
  easy:   { name: "easy", min: 2, max: 6},
  medium: { name: "medium", min: 1, max: 4},
  hard:   { name: "hard", min: .5, max: 1}
};
const fastThreshold = 250;
const medThreshold = 350;
const slowThreshold = 450;
let round = 1
let totalRounds = 3
let roundTimes = []
let gameAverage = 0;
let startTime;
let endTime;
let reactionTime;
let timeoutId;
let records = [];
let highSingleTime = 500;
let highAverageTime = 500;
let countTimeMax = 4;
let countTimeMin = 2;

function updateDifficulty() {
  // find all inputs named difficulty that are checked
  const selected = document.querySelector('input[name="difficulty"]:checked');

  // check for a value in the checked element, if undefined then select medium
  const settings = difficulty[selected?.value] || difficulty.medium;

  countTimeMin = settings.min;
  countTimeMax = settings.max;
}

updateDifficulty();

// add event listeners to every radio input and updateDifficulty upon a change
document.querySelectorAll('input[name="difficulty"]').forEach((radio) => {
  radio.addEventListener('change', updateDifficulty);
})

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
  // reset scores
  gameAverage = 0

  // display average reaction time
  for(let i = 1; i <= totalRounds; i++) {
    gameAverage += roundTimes[i]
  }

  // calculation
  gameAverage = Math.round(gameAverage / totalRounds)

  // avg reaction
  recordP.innerHTML = 
      `Average Score: 
        <span 
          style='color: ${getReactionColor(gameAverage)}' 
          id='game-average-time'>${gameAverage}
        </span>`

  // update high score if necessary
  highAverageTime = gameAverage < highAverageTime ? gameAverage : highAverageTime;
  highAverageTimeDisplay.textContent = highAverageTime + " ms";

  // reset game
  document.body.style.backgroundColor = "#2c3e50";
  clearTimeout(timeoutId);
  swapBtns()
  records = []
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
  roundTimes[round] = Math.round(performance.now() - startTime);

  // indicate user reaction time with color
  reactionTimeDisplay.style.color = getReactionColor(roundTimes[round])
  reactionTimeDisplay.style.color = getReactionColor(roundTimes[round])

  // display reaction time
  reactionTimeDisplay.textContent = roundTimes[round] + " ms";

  // clear timer
  clearTimeout(timeoutId);

  // display past 3 records only
  records.push(roundTimes[round]);
  console.log(records)
  while (records.length > 3) {
    records.shift();
  }

  recordP.innerHTML = `Records: <span>${records.join("\n")}</span>`


  // update high score if necessary
  highSingleTime = roundTimes[round] < highSingleTime ? roundTimes[round] : highSingleTime;
  highSingleTimeDisplay.textContent = highSingleTime + " ms";

  // increment round
  round++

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
