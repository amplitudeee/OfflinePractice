const numRange = document.querySelector("#num-range");
const timeLeftDisplay = document.querySelector("#time-left-display");
const timerAdjustDisplay = document.querySelector("#time-adjust-display");
const inputGroup = document.querySelector(".input-group");
const resultTextDisplay = document.querySelector("#result-text-display");

// create secret number
let secretNumber = 0;
let secretNumberMin = 1;
let secretNumberMax = 5;
// create player guess timer
let timeLeft = 0;
let timerMin = 20;
let timerMax = 25;
let secondsChangedCorrect = 4000;
let secondsChangedIncorrect = 2000;
let playing = false;

// create secret number
function randomNumber(highestNum, lowestNum) {
  return Math.floor(Math.random() * (highestNum - lowestNum + 1) + lowestNum);
}

// quick function to update instructions
function updateInstructions() {
  numRange.textContent = `Pick a number between ${secretNumberMin} - ${secretNumberMax}`;
}

// update time left on the display
function updateTimeLeftDisplay() {
  timeLeftDisplay.textContent = (timeLeft / 1000).toFixed(1);
}

// create a secret number, log it and update the display
function createSecretNumber() {
  // create secret number
  secretNumber = randomNumber(secretNumberMax, secretNumberMin);
  console.log(secretNumber);

  // update range display
  updateInstructions();
}

function insertStartCard() {
  inputGroup.innerHTML = `
  <button id="start-btn" type="button" class='button'>START</button>`;
}

function insertGuessCard() {
  inputGroup.innerHTML = `
    <label for="player-input">ENTER YOUR GUESS</label>
    <input
      type="number"
      id="player-input"
      inputmode="numeric"
      autocomplete="off"
    />
    <button id="submit-btn" type="button" class='button'>SUBMIT GUESS</button>`;
}

function insertResetCard() {
  inputGroup.innerHTML = `
    <p>Game Ova!</p>
    <p>Correct Numbers: <span id='c-count'></span> Incorrect Numbers: <span id='inc-count'></span></p>
    <p>Record: <span id='record-display'></span></p>
    <button id='reset-btn' type="button" class='button'>RESET</button>`;
}

insertStartCard();

// Create secret number
createSecretNumber();

// create player guess timer
timeLeft = randomNumber(timerMax, timerMin) * 1000;
updateTimeLeftDisplay();

inputGroup.addEventListener("click", (event) => {
  if (event.target.id === "start-btn") {
    playing = true;
    timerId = setTimeout(() => {
      clearInterval(intervalId);
      clearTimeout(timerId);
      playing = false;
    }, timeLeft);

    // create timer update read interval
    intervalId = setInterval(() => {
      timeLeft -= 100;
      updateTimeLeftDisplay();
    }, 100);
    insertGuessCard();
  }
  const playerInput = document.querySelector("#player-input");
  playerInput.focus()

  if (event.target.id === "submit-btn") {
    // create success/failure condition
    if (playerInput.value != secretNumber) {
      // every wrong guess decreases timer
      timeLeft -= secondsChangedIncorrect;
      timerAdjustDisplay.textContent = "-" + secondsChangedIncorrect / 1000;
      timerIdClear = setTimeout(() => {
        timerAdjustDisplay.textContent = "";
        clearTimeout(timerIdClear);
      }, 2000);
    } else {
      timeLeft += secondsChangedCorrect;
      timerAdjustDisplay.textContent = "+" + secondsChangedCorrect / 1000;
      timerIdClear = setTimeout(() => {
        timerAdjustDisplay.textContent = "";
        clearTimeout(timerIdClear);
      }, 2000);
    }

    playerInput.value = ''
    playerInput.focus()

    if (timeLeft < 1) {
      // game over sequence//////////////////
      // change enter your guess and the textbox to correct guesses/incorrect guesses////////////////
      // change Submit guess button to new game button////////////
      // Update record
      // reset timers and make new game//////////
      insertResetCard();
    }

    createSecretNumber();
  }

  if (event.target.id === "reset-btn") {
    insertStartCard();
  }
});

// prevent time from going below 1 second
// add visual warning as time shrinks
// track best performances
