const startBtn = document.querySelector('#start-button')
const resetBtn = document.querySelector('#reset-button')
const display = document.querySelector('#display')

let timeLeft = 10;

const timerId = setInterval(() => {
  timeLeft--;
  display.textContent = timeLeft;

  if (timeLeft <3) {
    display.style.color = 'red'
  }

  if (timeLeft === 0) {
    clearInterval(timerId);
    display.style.color = 'black'
  }
}, 1000);

startBtn.addEventListener('click', ()=> {
  timerId()
})

resetBtn.addEventListener('click', ()=> {
  clearInterval(timerId)
  display.style.color = 'black'
})