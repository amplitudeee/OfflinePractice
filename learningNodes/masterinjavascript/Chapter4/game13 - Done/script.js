const startBtn = document.querySelector('#start-btn')
const resetBtn = document.querySelector('#reset-btn')
const displayP = document.querySelector('#display')
const messageP = document.querySelector('#message')

let isRunning = false
let timeLeft = 10
displayP.textContent = timeLeft

startBtn.addEventListener('click', ()=> {
  // If timer running do not restart, do nothing on click
  if (isRunning) {
    return
  }

  // start running state
  isRunning = true

  // start interval
  const intervalId = setInterval(()=>{

    // at every interval take 1 off timer
    timeLeft -= 0.5
    displayP.textContent = timeLeft

    if (timeLeft < 3) {
      displayP.style.color = 'red'
    }

    if (timeLeft === 0) {
      clearInterval(intervalId)
      isRunning = false
    }
  }, 500)

})

resetBtn.addEventListener('click', ()=> {
  timeLeft = 10
  displayP.textContent = timeLeft
  displayP.style.color = 'black'
})