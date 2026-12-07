const startBtn = document.querySelector('#start-btn')
const pointBtn = document.querySelector('#point-btn')
const timerDisplay = document.querySelector('#timer-display')
const record = document.querySelector('#record-display')


let score = 0;
let timeLeft = 5;
let suddenDeath = false
let timer;

startBtn.addEventListener('click', ()=> {

  startBtn.hidden = true;
  pointBtn.hidden = false;

  // Set timer for 10 seconds
  timer = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = timeLeft

    // When timer finishes: 
    if (timeLeft === 0) {

      // clear timer
      clearInterval(timer);
      
      // hide/unhide buttons
      pointBtn.hidden = true;
      startBtn.hidden = false;
      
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
  }, 1000);
});

pointBtn.addEventListener('click', ()=> {
  score++

  // add sound or visual feedback
})

