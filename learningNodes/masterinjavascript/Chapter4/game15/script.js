const startBtn = document.querySelector('#start-btn')
const pointBtn = document.querySelector('#point-btn')
const resetBtn = document.querySelector('#reset-btn')
const timerDisplay = document.querySelector('#timer-display')
const record = document.querySelector('#record-display')


let score = 0;
let totalScore = 0;
let timeLeft = 5;
let suddenDeath = false
let playing = false
let timer;

function swapBtns() {
  startBtn.hidden = !startBtn.hidden;
  pointBtn.hidden = !pointBtn.hidden;
}

function endGame() {
  
  // disable point button
  pointBtn.disabled = true

  // unhide reset button
  resetBtn.hidden = false
  
  // add bonus points
  if (score > 10) {
    score += 10
  }
  if (score > 20) {
    score += 20
  }
  if (score > 30) {
    score += 30
  }

  // Display Results
}

startBtn.addEventListener('click', ()=> {

  playing = true
  // swap buttons
  swapBtns()

  // Set timer for 10 seconds
  timer = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = timeLeft

    // When timer finishes: 
    if (timeLeft === 0) {
      playing = false
      endGame()
      // clear timer
      clearInterval(timer);
    }
  }, 1000);
});

pointBtn.addEventListener('click', ()=> {
  score++

  // add sound or visual feedback
})

resetBtn.addEventListener('click', ()=>{
  resetBtn.hidden = true
  pointBtn.disabled = false
  swapBtns()
})