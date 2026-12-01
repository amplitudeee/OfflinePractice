const spinBtn = document.querySelector("#spin-btn");
const reward = document.querySelector("#reward");
const smallPrizeChance = document.querySelector("#small-prize-chance");
const mediumPrizeChance = document.querySelector("#medium-prize-chance");
const jackpotPrizeChance = document.querySelector("#jackpot-prize-chance");
const winHistoryDisplay = document.querySelector("#win-history");

const roll = Math.random();
let smallThreshold = 0.5;
let mediumThreshold = 0.8;
let winHistory = [];

smallPrizeChance.textContent = `${Math.round(smallThreshold * 100)}%`;
mediumPrizeChance.textContent = `${Math.round((mediumThreshold - smallThreshold) * 100)}%`;
jackpotPrizeChance.textContent = `${Math.round((1 - mediumThreshold) * 100)}%`;

let result = 0;
spinBtn.addEventListener("click", () => {
  const roll = Math.random();
  let result = "";

  if (roll < smallThreshold) {
    result = "Small Prize";
    reward.style.color = "red";
  } else if (roll < mediumThreshold) {
    result = "Medium Prize";
    reward.style.color = "gold"; // 'gold' is much easier to read than 'yellow'
  } else {
    result = "Jackpot!";
    reward.style.color = "green";
  }

  reward.textContent = result;
  winHistory.append(result);
  winHistoryDisplay.textContent = winHistory.join(', ');
});
