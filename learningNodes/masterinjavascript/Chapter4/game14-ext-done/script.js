const startBtn = document.querySelector("#start-btn");
const stopBtn = document.querySelector("#stop-btn");
const reactionTimeDisplay = document.querySelector("#reaction-time-display");
const recordP = document.querySelector("#record-P");
const highSingleTimeDisplay = document.querySelector("#high-time");
const highAverageTimeDisplay = document.querySelector("#high-average-time");
const COLORS = {
  background: "#090b0d",
  waiting: "#873e32",
  ready: "#397554",
  warning: "#c65a3d",
  gold: "#eab308",
  text: "#e8e9e7"
};

/* ----------------------------------------------------------
   GAME SETTINGS
   ---------------------------------------------------------- */

const difficulty = {
  easy: { name: "easy", min: 2, max: 4 },
  medium: { name: "medium", min: 1, max: 2 },
  hard: { name: "hard", min: 0.5, max: 1 }
};

const fastThreshold = 250;
const medThreshold = 350;

const totalRounds = 3;

let round = 1;
let roundTimes = [];

let gameAverage = 0;
let startTime;

let timeoutId;

let records = [];

let highSingleTime = 500;
let highAverageTime = 500;

let countTimeMin = 2;
let countTimeMax = 4;

let gameState = "idle";

function updateDifficulty() {
  const selected = document.querySelector(
    'input[name="difficulty"]:checked'
  );

  const settings =
    difficulty[selected?.value] || difficulty.medium;

  countTimeMin = settings.min;
  countTimeMax = settings.max;
}

updateDifficulty();

document
  .querySelectorAll('input[name="difficulty"]')
  .forEach((radio) => {
    radio.addEventListener("change", updateDifficulty);
  });

function setButtonState(state) {
  stopBtn.style.backgroundColor = COLORS.background;
  stopBtn.style.color = COLORS.text;

  if (state === "waiting") {
    stopBtn.style.borderColor = COLORS.waiting;
    stopBtn.style.color = COLORS.waiting;
    stopBtn.textContent = "WAIT";
  }

  if (state === "ready") {
    stopBtn.style.borderColor = COLORS.ready;
    stopBtn.style.color = COLORS.ready;
    stopBtn.textContent = "CLICK!";
  }
}

function getReactionColor(time) {
  if (time < fastThreshold) {
    return COLORS.ready;
  }

  if (time < medThreshold) {
    return COLORS.gold;
  }

  return COLORS.warning;
}

function startNewRound() {
  gameState = "waiting";

  setButtonState("waiting");

  const randomDelay =
    (Math.random() * (countTimeMax - countTimeMin) +
      countTimeMin) *
    1000;

  timeoutId = setTimeout(() => {
    gameState = "ready";

    startTime = performance.now();

    setButtonState("ready");
  }, randomDelay);
}



function endGame() {
  clearTimeout(timeoutId);

  gameState = "idle";

  gameAverage = Math.round(
    roundTimes.reduce((sum, time) => sum + time, 0) /
      totalRounds
  );

  recordP.textContent = "Average Score: ";

  const averageSpan = document.createElement("span");

  averageSpan.id = "game-average-time";
  averageSpan.textContent = `${gameAverage} ms`;
  averageSpan.style.color = getReactionColor(gameAverage);

  recordP.appendChild(averageSpan);

  if (gameAverage < highAverageTime) {
    highAverageTime = gameAverage;
  }

  highAverageTimeDisplay.textContent =
    highAverageTime + " ms";

  document.body.style.backgroundColor = COLORS.background;

  stopBtn.hidden = true;
  startBtn.hidden = false;

  roundTimes = [];
  records = [];
  round = 1;
}

/* ----------------------------------------------------------
   START BUTTON
   ---------------------------------------------------------- */

startBtn.addEventListener("click", () => {
  startBtn.hidden = true;
  stopBtn.hidden = false;

  reactionTimeDisplay.style.color = COLORS.text;
  reactionTimeDisplay.textContent = "Get ready...";

  startNewRound();
});

/* ----------------------------------------------------------
   REACTION BUTTON
   ---------------------------------------------------------- */

stopBtn.addEventListener("click", () => {
  if (gameState === "waiting") {
    reactionTimeDisplay.style.color = COLORS.warning;
    reactionTimeDisplay.textContent = "Too early!";

    return;
  }

  if (gameState !== "ready") {
    return;
  }

  gameState = "processing";

  const reactionTime = Math.round(
    performance.now() - startTime
  );

  roundTimes.push(reactionTime);

  reactionTimeDisplay.style.color =
    getReactionColor(reactionTime);

  reactionTimeDisplay.textContent =
    reactionTime + " ms";

  clearTimeout(timeoutId);

  records.push(reactionTime);

  if (records.length > 3) {
    records.shift();
  }

  recordP.textContent = "Records: ";

  const recordsSpan = document.createElement("span");

  recordsSpan.textContent = records.join(", ");

  recordP.appendChild(recordsSpan);

  if (reactionTime < highSingleTime) {
    highSingleTime = reactionTime;
  }

  highSingleTimeDisplay.textContent =
    highSingleTime + " ms";

  round++;

  if (round > totalRounds) {
    endGame();
  } else {
    startNewRound();
  }
});

/* ----------------------------------------------------------
   KEYBOARD CONTROLS
   ---------------------------------------------------------- */

document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || event.repeat) {
    return;
  }

  // Preserve keyboard operation of focused form controls.
  const target = event.target;

  if (
    target instanceof HTMLElement &&
    target.matches(
      'input, select, textarea, [contenteditable="true"]'
    )
  ) {
    return;
  }

  event.preventDefault();

  if (gameState === "idle") {
    startBtn.click();
  } else if (
    gameState === "waiting" ||
    gameState === "ready"
  ) {
    stopBtn.click();
  }
});

/* ----------------------------------------------------------
   INITIAL APPEARANCE
   ---------------------------------------------------------- */

document.body.style.backgroundColor = COLORS.background;