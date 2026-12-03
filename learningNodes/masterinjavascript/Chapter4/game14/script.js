const startBtn = document.querySelector('#stop-btn')
const stopBtn = document.querySelector('#stop-btn')
const timeDisplay = document.querySelector('#time-display')

let countTimeMax = 6
let startTime
let endTime
let reactionTime

startBtn.addEventListener('click', ()=>{
  // set random time from 1-5 seconds
  randomNumber = (Math.random()*startTime) + 2

  document.body.style.backgroundColor = 'red';

  // set timer for time set above
  setTimeout(() => {
    startTime = performance.now()
    // remove start button
    startBtn.hidden = true

    // add stop button
    stopBtn.hidden = false

  }, randomNumber)
})

stopBtn.addEventListener('click', ()=>{
  // stop timer
  endTime = performance.now()

  // display reaction time
  reactionTime = endTime - startTime
  timeDisplay.textContent = reactionTime

  // hide/unhide
  startBtn.hidden = false
  stopBtn.hidden = true
})