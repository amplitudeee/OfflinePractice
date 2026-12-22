const timeLeftDisplay = document.querySelector("#time-left-display");
const timeAdjustDisplay = document.querySelector("#time-adjust-display");
const playerInput = document.querySelector('#')
const submitBtn = document.querySelector("#submit-btn");
const resultTextDisplay = document.querySelector("#result-text-display");

// create secret number
let secretNumber = 0
let secretNumberMax = 5
// create player guess timer
let timeLeft = 0
let timerMax = 5

// create secret number
function randomNumber(highestNum) {
  return Math.floor((Math.random() * highestNum)+1) +1
}

// create secret number
secretNumber = randomNumber(secretNumberMax)
console.log(secretNumber)

// create player guess timer
timeLeft = randomNumber(timerMax) * 1000
timeLeftDisplay.textContent = (timeLeft / 1000).toFixed(2)

// create submit button
submitBtn.addEventListener('click',()=>{
  
  // create game end timer
  timerId = setTimeout(()=>{
    clearInterval(intervalId)
    clearTimeout(timerId)
    // game end results
    
  }, timeLeft)

  // create timer update read interval
  intervalId = setInterval(()=>{
    timeLeft -= 10
    timeLeftDisplay.textContent = timeLeft / 1000
  }, 10)

  // create success/failure condition
  if 


})

// every wrong guess decreases timer
// prevent time from going below 1 second
// add visual warning as time shrinks
// add bonus time for correct guesses
// track best performances
