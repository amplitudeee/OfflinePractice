const startBtn = document.querySelector('#start-btn')
const stopBtn = document.querySelector('#stop-btn')
const reactionTimeDisplay = document.querySelector('#reaction-time-display')

const countTimeMax = 7
const countTimeMin = 3
let startTime
let endTime
let reactionTime
let timeoutId

startBtn.addEventListener('click', ()=>{
  
  document.body.style.backgroundColor = 'red';
  // set random time
  randomNumber = Math.floor(Math.random()*countTimeMax) + countTimeMin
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
  endTime = performance.now()

  // display reaction time
  reactionTime = endTime - startTime
  reactionTimeDisplay.textContent = reactionTime

  // reset game
  clearTimeout(timeoutId)
  startBtn.hidden = false
  stopBtn.hidden = true
  document.body.style.backroundColor = 'grey'
})