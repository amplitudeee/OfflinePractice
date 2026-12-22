const totalRoundTime = document.querySelector("#total-round-time");
const startTimeDisplay = document.querySelector("#start-time-display");
const startBtn = document.querySelector("#start-btn");
const stopBtn = document.querySelector("#stop-btn");
const resetBtn = document.querySelector("#reset-btn");
const msgDisplay = document.querySelector("#message-display");

// starting time is random
let endTime = 0;
let timeLeft = 0;
let timerId = 0;
let intervalId = 0;
let elapsedTime = 0;
let startTime = 0;

function setTimeLeft() {
  endTime = (Math.floor(Math.random() * 6) + 5) * 1000;
  timeLeft = endTime;
  startTimeDisplay.textContent = timeLeft / 1000;
  totalRoundTime.textContent = endTime / 1000;
}

setTimeLeft();

startBtn.addEventListener("click", () => {
  // set startTime
  startTime = performance.now();

  // hide start button
  startBtn.hidden = true;

  // show stop button
  stopBtn.hidden = false;

  // start interval to update time
  intervalId = setInterval(() => {
    elapsedTime = performance.now() - startTime;
    startTimeDisplay.textContent = (elapsedTime / 1000).toFixed(2);
  }, 10);

  // start timer
  timerId = setTimeout(() => {
    // cancel interval when timer runs out
    clearInterval(intervalId);

    // disable stop buttton
    stopBtn.disabled = true;

    // display failure message
    msgDisplay.textContent = "You fucking suck bro";
  }, timeLeft);
});

stopBtn.addEventListener("click", () => {
  // what to do when stop
  // buttons
  stopBtn.disabled = true;

  // timers
  clearInterval(intervalId);
  clearTimeout(timerId);

  // state

  // display
  msgDisplay.textContent = "results?";
});

resetBtn.addEventListener("click", () => {
  // what to do when reset
  // buttons
  stopBtn.disabled = false;
  stopBtn.hidden = true;
  startBtn.hidden = false;
  // timers
  clearTimeout(timerId);
  clearInterval(intervalId);
  // state
  elapsedTime = 0;
  // display
  msgDisplay.textContent = "Goodluck Soyboy!";
  setTimeLeft();
});
