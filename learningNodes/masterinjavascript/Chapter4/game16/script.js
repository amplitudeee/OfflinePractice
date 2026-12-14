const timerDisplay = document.querySelector('#timer-display')
const startBtn = document.querySelector('#start-btn')
const stopBtn = document.querySelector('#stop-btn')
const resetBtn = document.querySelector('#reset-btn')
const targetTimeDisplay = document.querySelector('#target-time-display')
const stopTimeDisplay = document.querySelector('#stop-time-display')
const scoreDisplay = document.querySelector('#points-display')
const bonusPointsDisplay = document.querySelector('#bonus-points-display')
const totalPointsDisplay = document.querySelector('#total-points-display')
const recordDisplay = document.querySelector('#record-display')

const timerLength = 5000
let startTime = 0;
let displayTime = 0
let elapsedTime = 0
let targetTime = 0
let timerId = 0
let intervalId = 0

function createTarget() {
  targetTime = Math.floor(Math.random()*((timerLength / 1000) - 1) + 2)
  targetTimeDisplay.textContent = targetTime + '.00s'
}

function calculatePoints() {

}

createTarget()

startBtn.addEventListener("click", ()=> {

  // hide start button/unhide stop button
  startBtn.hidden=true
  stopBtn.hidden=false

  // record start time
  startTime = performance.now()

  // start/update timer
  timerId = setTimeout(()=>{
    stopBtn.disabled = true
  }, timerLength)

  intervalId = setInterval(()=>{
    elapsedTime = ((performance.now() - startTime)/1000).toFixed(2)
    timerDisplay.textContent = elapsedTime
  },10)

})

stopBtn.addEventListener('click', ()=>{
  stopBtn.disabled = true
  stoppedTime = ((performance.now() - startTime)/1000).toFixed(2)
  stopTimeDisplay.textContent = stoppedTime
  timerDisplay.textContent = stoppedTime
  clearTimeout(timerId)
  clearInterval(intervalId)
  
})

resetBtn.addEventListener('click', ()=> {
  createTarget()
  startBtn.hidden=false
  stopBtn.hidden=true
  stopBtn.disabled=false
  startTime = 0
  displayTime = 0
})