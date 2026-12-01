const startBtn = document.querySelector('#start-btn')
const resetBtn = document.querySelector('#reset-btn')
const display = document.querySelector('#display')

let timeLeft = 10;
let timerId = null;

startBtn.addEventListener('click', ()=> {
  if (!timerId === null) {
    return
  }
  
  timerId = setInterval(() => {
    timeLeft--;
    display.textContent = timeLeft;

    if (timeLeft <3) {
      display.style.color = 'red'
    }

    if (timeLeft === 0) {
      clearInterval(timerId);
      timerId = null;
      display.style.color = 'black'
    }
  }, 1000);
})

resetBtn.addEventListener('click', ()=> {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
  timeLeft = 10
  display.textContent = timeLeft;
  display.style.color = 'black'
})