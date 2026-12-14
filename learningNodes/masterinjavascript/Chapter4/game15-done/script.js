const startBtn = document.querySelector('#start-btn')
const pointBtn = document.querySelector('#point-btn')
const resetBtn = document.querySelector('#reset-btn')
const timerDisplay = document.querySelector('#timer-display')
const recordDisplay = document.querySelector('#record-display')
const scoreDisplay = document.querySelector('#score-display')
const bonusPointsDisplay = document.querySelector('#bonus-points')

const totalTime = 10;
const fastThreshold = 100
const mediumThreshold = 105
const slowThreshold = 110
const bonusPointsHigh = 3
const bonusPointsMed = 2
const bonusPointsLow = 1
let score = 0;
let totalScore = 0;
let timeLeft = 0
let suddenDeath = false
let playing = false
let timer;
let highScore=0;
let clickTimeNew = 0
let clickTimeOld = 0
let bonusPoints = 0

function endGame() {
  
  score += score + bonusPoints
  // disable point button
  pointBtn.disabled = true

  // unhide reset button
  resetBtn.hidden = false
  
  // update high score
  highScore = highScore < score ? score : highScore

  // display high score
  recordDisplay.textContent = highScore
}

function calcBonusPoints(){
  clickTimeNew = performance.now()
  // If not first click calc bonus points between clicks
  if(clickTimeOld!==0){

    clickTimeDiff = clickTimeNew - clickTimeOld

    bonusPoints += clickTimeDiff < fastThreshold
    ? bonusPointsHigh
    : clickTimeDiff < mediumThreshold
      ? bonusPointsMed
      : bonusPointsLow

    bonusPointsDisplay.textContent = bonusPoints;
  }

  clickTimeOld = clickTimeNew
}

startBtn.addEventListener('click', ()=> {

  playing = true
  // swap buttons
  startBtn.hidden = true
  pointBtn.hidden = false
  resetBtn.hidden = true

  timeLeft = totalTime
  timerDisplay.textContent = timeLeft

  // Set timer for 10 seconds
  timer = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = timeLeft

    // Indicate timeleft warning display
    timerDisplay.style.color = timeLeft < Math.round(0.25 * totalTime)
    ? 'red'
    : timeLeft < Math.round(0.6 * totalTime)
    ? 'yellow'
    : 'white';


    // When timer finishes: 
    if (timeLeft === 0) {
      playing = false
      endGame()
      // clear timer
      clearInterval(timer);
      resetBtn.hidden = false
    }
  }, 1000);
});

pointBtn.addEventListener('click', ()=> {
  score++
  scoreDisplay.textContent = score
  calcBonusPoints()
})

resetBtn.addEventListener('click', ()=>{
  resetBtn.hidden = true
  startBtn.hidden = false
  pointBtn.hidden = true
  pointBtn.disabled = false
  clearTimeout(timer)
  timerDisplay.textContent = ''
  scoreDisplay.textContent = ''
  bonusPointsDisplay = ''
  score = 0
  bonusPoints = 0
})

// User can use spacebar aswell as click for this game
document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || event.repeat) return;

  event.preventDefault();

  if (!startBtn.hidden) {
    startBtn.click();
  } else {
    pointBtn.click();
  }
});