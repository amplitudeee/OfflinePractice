const timerDisplay = document.querySelector('#timer-display')
const startBtn = document.querySelector('#start-btn')
const stopBtn = document.querySelector('#stop-btn')
const resetBtn = document.querySelector('#reset-btn')
const targetTimeDisplay = document.querySelector('#target-time-display')
const stopTimeDisplay = document.querySelector('#stop-time-display')
const pointsDisplay = document.querySelector('#points-display')
const bonusPointsDisplay = document.querySelector('#bonus-points-display')
const totalPointsDisplay = document.querySelector('#total-points-display')
const recordDisplay = document.querySelector('#record-display')

const timerLength = 5000
let startTime = 0
let elapsedTime = 0
let targetTime = 0 
let timerId = 0
let intervalId = 0
let stoppedTime = 0
let highScore = 0

let largeDiffThreshold = 500
let mediumDiffThreshold = 250 
let lowDiffThreshold = 100    

function createTarget() {
  const randomSeconds = Math.floor(Math.random() * 3) + 2;

  targetTime = randomSeconds * 1000;

  targetTimeDisplay.textContent =
    (targetTime / 1000).toFixed(2) + "s";
}

function calcPoints() {
  const difference = Math.abs(stoppedTime - targetTime)

  if (difference > largeDiffThreshold) return 0
  if (difference > mediumDiffThreshold) return 2
  if (difference > lowDiffThreshold) return 4
  return 6
}

createTarget()

startBtn.addEventListener("click", () => {
  startBtn.hidden = true
  stopBtn.hidden = false

  startTime = performance.now()

  timerId = setTimeout(() => {
    clearInterval(intervalId)
    stoppedTime = timerLength;
    stopBtn.disabled = true
    timerDisplay.textContent = "5.00";
    stopTimeDisplay.textContent = "5.00";

    pointsDisplay.textContent = "0";
  }, timerLength)

  intervalId = setInterval(() => {
    elapsedTime = performance.now() - startTime
    timerDisplay.textContent = (elapsedTime / 1000).toFixed(2)
  }, 10)
})

stopBtn.addEventListener('click', () => {
  stopBtn.disabled = true
  clearTimeout(timerId)
  clearInterval(intervalId)

  stoppedTime = performance.now() - startTime
  
  const formattedStop = (stoppedTime / 1000).toFixed(2)
  stopTimeDisplay.textContent = formattedStop
  timerDisplay.textContent = formattedStop

  const points = calcPoints()
  pointsDisplay.textContent = points

  highScore = Math.max(highScore, points)
  recordDisplay.textContent = highScore

})

resetBtn.addEventListener("click", () => {
  clearTimeout(timerId);
  clearInterval(intervalId);

  createTarget();

  startBtn.hidden = false;
  stopBtn.hidden = true;
  stopBtn.disabled = false;

  elapsedTime = 0;
  startTime = 0;
  stoppedTime = 0;

  timerDisplay.textContent = "0.00";
  stopTimeDisplay.textContent = "0.00";
  pointsDisplay.textContent = "0";

  recordDisplay.textContent = highScore;
});
