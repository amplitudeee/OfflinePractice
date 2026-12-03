const startBtn = document.querySelector('#start-btn')
const stopBtn = document.querySelector('#stop-btn')
const reactionTimeDisplay = document.querySelector('#reaction-time-display')
const recordsDisplay = document.querySelector('#records-display')

const countTimeMax = 6
const countTimeMin = 2
let startTime
let endTime
let reactionTime
let timeoutId
let records = []
const fastThreshold = 200
const medThreshold = 300
const slowThreshold = 400

startBtn.addEventListener('click', ()=>{
  reactionTimeDisplay.style.color = 'black'
  document.body.style.backgroundColor = 'red';
  // set random time
  randomNumber = (Math.floor(Math.random()*countTimeMax) + countTimeMin) * 1000
  console.log(randomNumber)
  startBtn.hidden = true
  stopBtn.hidden = false

  // set timer for time set above
  timeoutId = setTimeout(() => {
    startTime = performance.now()
    document.body.style.backgroundColor = 'green'
  }, randomNumber)
})

stopBtn.addEventListener('click', ()=>{
  // stop timer
  if (document.body.style.backgroundColor != 'green') {
    return
  }
  endTime = performance.now()

  // reset background
  document.body.style.backgroundColor = '#2c3e50'
  // display reaction time
  reactionTime = endTime - startTime
  reactionTimeDisplay.textContent = reactionTime

  // reset game
  clearTimeout(timeoutId)
  startBtn.hidden = false
  stopBtn.hidden = true
  document.body.style.backroundColor = 'grey'

  if (reactionTime < fastThreshold) {
    reactionTimeDisplay.style.color = 'green'
  } else if (reactionTime < medThreshold){
    reactionTimeDisplay.style.color = 'yellow'
  } else if (reactionTime < slowThreshold) {
    reactionTimeDisplay.style.color = 'red'
  }

  records.push(reactionTime.toFixed(2))
  recordsDisplay.textContent = records
})