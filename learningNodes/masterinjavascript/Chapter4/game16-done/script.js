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
let targetTime = 0 // Now stored in milliseconds!
let timerId = 0
let intervalId = 0
let stoppedTime = 0

// Keep thresholds in milliseconds so all math stays in one unit
let largeDiffThreshold = 50
let mediumDiffThreshold = 25 
let lowDiffThreshold = 1    

function createTarget() {
  // Pick random whole seconds (2, 3, or 4), then immediately turn into milliseconds
  const randomSeconds = Math.floor(Math.random() * ((timerLength / 1000) - 1) + 2)
  targetTime = randomSeconds * 1000 
  
  // Format ONLY for the screen
  targetTimeDisplay.textContent = (targetTime / 1000).toFixed(2) + 's'
}

function calcPoints() {
  // Pure millisecond math—no strings, no decimals, no typos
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
    stopBtn.disabled = true
    clearInterval(intervalId)
    timerDisplay.textContent = (timerLength / 1000).toFixed(2) // Snaps cleanly to 5.00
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
  
  // Format ONLY for the screen
  const formattedStop = (stoppedTime / 1000).toFixed(2)
  stopTimeDisplay.textContent = formattedStop
  timerDisplay.textContent = formattedStop

  const points = calcPoints()
  pointsDisplay.textContent = points
})

resetBtn.addEventListener('click', () => {
  clearTimeout(timerId)
  clearInterval(intervalId)
  createTarget()
  
  startBtn.hidden = false
  stopBtn.hidden = true
  stopBtn.disabled = false
  
  elapsedTime = 0
  startTime = 0
  stoppedTime = 0
  
  // Reset the screen displays too
  timerDisplay.textContent = '0.00'
  stopTimeDisplay.textContent = '0.00'
})
