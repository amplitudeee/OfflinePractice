const numRange = document.querySelector('#num-range')
const timeLeftDisplay = document.querySelector("#time-left-display");
const timerAdjustDisplay = document.querySelector("#time-adjust-display");
const playerInput = document.querySelector('#player-input')
const submitBtn = document.querySelector("#submit-btn");
const resultTextDisplay = document.querySelector("#result-text-display");

// create secret number
let secretNumber = 0
let secretNumberMin = 1
let secretNumberMax = 5
// create player guess timer
let timeLeft = 0
let timerMin = 20
let timerMax = 25

// create secret number
function randomNumber(highestNum, lowestNum) {
  return Math.floor((Math.random() * (highestNum - lowestNum +1)+1))
}

function updateInstructions() {
  numRange.outerHTML += `<p>Pick a number between ${secretNumberMin} - ${secretNumberMax}</p>`
}

function updateTimeLeftDisplay() {
  timeLeftDisplay.textContent = timeLeft / 1000
}

function createSecretNumber() {
  // create secret number
  secretNumber = randomNumber(secretNumberMax, secretNumberMin)
  console.log(secretNumber)

  // update range display
  updateInstructions()
}

// Create secret number
  createSecretNumber()


// create player guess timer
timeLeft = randomNumber(timerMax, timerMin) * 1000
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
    updateTimeLeftDisplay()
  }, 10)

  // create success/failure condition
  if (playerInput.value != secretNumber) {
    // every wrong guess decreases timer
    timeLeft -= 1000
    timerAdjustDisplay.textContent = "- 1"
    timerIdClear = setTimeout(()=>{
      timerAdjustDisplay.textContent = ""
      clearTimeout(timerIdClear)
    },1000)
  } else {
    timeLeft += 1000
    timerAdjustDisplay.textContent = "+ 1"
    timerIdClear = setTimeout(()=>{
      timerAdjustDisplay.textContent = ""
      clearTimeout(timerIdClear)
    },1000)
  }

  createSecretNumber()
})

// prevent time from going below 1 second
// add visual warning as time shrinks
// track best performances
