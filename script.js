"use strict";

const choices = ["rock", "paper", "scissors"];
const choiceDetails = {
  rock: { label: "ROCK", emoji: "✊" },
  paper: { label: "PAPER", emoji: "✋" },
  scissors: { label: "SCISSORS", emoji: "✌️" }
};

const gameShell = document.querySelector(".game-shell");
const choiceButtons = [...document.querySelectorAll(".choice-button")];
const playerChoiceDisplay = document.querySelector("#player-choice");
const computerChoiceDisplay = document.querySelector("#computer-choice");
const playerChoiceName = document.querySelector("#player-choice-name");
const computerChoiceName = document.querySelector("#computer-choice-name");
const countdownDisplay = document.querySelector("#countdown");
const resultMessage = document.querySelector("#result-message");
const funMessage = document.querySelector("#fun-message");
const playerScoreDisplay = document.querySelector("#player-score");
const computerScoreDisplay = document.querySelector("#computer-score");
const drawScoreDisplay = document.querySelector("#draw-score");
const roundCountDisplay = document.querySelector("#round-count");
const resetButton = document.querySelector("#reset-button");

const scores = {
  player: 0,
  computer: 0,
  draws: 0,
  rounds: 0
};

let roundInProgress = false;
let audioContext;

const resultCopy = {
  win: [
    "Brilliant move. The arena is yours!",
    "A flawless play — you outsmarted the machine.",
    "You're on fire. Keep that winning streak alive!"
  ],
  lose: [
    "The machine got this one. Rematch?",
    "A close call — your comeback starts now.",
    "The CPU takes the point. You’ve got the next one."
  ],
  draw: [
    "Great minds think alike. Try to break the tie!",
    "A perfect standoff. The next move is yours.",
    "Neither side backs down. Go again!"
  ]
};

function randomChoice() {
  return choices[Math.floor(Math.random() * choices.length)];
}

function getOutcome(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) {
    return "draw";
  }

  const playerWins =
    (playerChoice === "rock" && computerChoice === "scissors") ||
    (playerChoice === "scissors" && computerChoice === "paper") ||
    (playerChoice === "paper" && computerChoice === "rock");

  return playerWins ? "win" : "lose";
}

function updateChoiceDisplay(display, nameDisplay, choice) {
  const details = choiceDetails[choice];
  display.querySelector(".choice-emoji").textContent = details.emoji;
  display.setAttribute("aria-label", details.label.toLowerCase());
  nameDisplay.textContent = details.label;
}

function updateScoreboard() {
  playerScoreDisplay.textContent = scores.player;
  computerScoreDisplay.textContent = scores.computer;
  drawScoreDisplay.textContent = scores.draws;
  roundCountDisplay.textContent = scores.rounds;
}

function setResultMessage(title, message, outcome = "") {
  resultMessage.className = `result-message${outcome ? ` is-${outcome}` : ""}`;
  resultMessage.textContent = title;
  funMessage.textContent = message;
}

function playTone(frequency, duration, waveform = "sine") {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  try {
    audioContext = audioContext || new AudioContextClass();
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  } catch (error) {
    console.warn("Audio playback is unavailable in this browser.", error);
  }
}

function playOutcomeSound(outcome) {
  if (outcome === "win") {
    playTone(660, 0.16);
    window.setTimeout(() => playTone(880, 0.22), 110);
  } else if (outcome === "lose") {
    playTone(240, 0.3, "triangle");
  } else {
    playTone(440, 0.2, "sine");
  }
}

function setChoiceButtonsDisabled(disabled) {
  choiceButtons.forEach((button) => {
    button.disabled = disabled;
  });
}

function wait(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

async function playRound(playerChoice) {
  if (roundInProgress) {
    return;
  }

  roundInProgress = true;
  setChoiceButtonsDisabled(true);
  gameShell.classList.add("is-counting");
  gameShell.classList.remove("player-win");
  playerChoiceDisplay.classList.remove("is-winner", "is-loser");
  computerChoiceDisplay.classList.remove("is-winner", "is-loser");

  updateChoiceDisplay(playerChoiceDisplay, playerChoiceName, playerChoice);
  computerChoiceDisplay.querySelector(".choice-emoji").textContent = "…";
  computerChoiceName.textContent = "THINKING";
  setResultMessage("Locking in your moves…", "The computer is making its choice.");

  for (let count = 3; count > 0; count -= 1) {
    countdownDisplay.textContent = count;
    await wait(500);
  }

  countdownDisplay.textContent = "GO!";
  const computerChoice = randomChoice();
  updateChoiceDisplay(computerChoiceDisplay, computerChoiceName, computerChoice);

  const outcome = getOutcome(playerChoice, computerChoice);
  scores.rounds += 1;

  if (outcome === "win") {
    scores.player += 1;
    playerChoiceDisplay.classList.add("is-winner");
    computerChoiceDisplay.classList.add("is-loser");
    gameShell.classList.add("player-win");
    setResultMessage("You Win!", resultCopy.win[Math.floor(Math.random() * resultCopy.win.length)], "win");
  } else if (outcome === "lose") {
    scores.computer += 1;
    computerChoiceDisplay.classList.add("is-winner");
    playerChoiceDisplay.classList.add("is-loser");
    setResultMessage("You Lose!", resultCopy.lose[Math.floor(Math.random() * resultCopy.lose.length)], "loss");
  } else {
    scores.draws += 1;
    playerChoiceDisplay.classList.add("is-winner");
    computerChoiceDisplay.classList.add("is-winner");
    setResultMessage("It's a Draw!", resultCopy.draw[Math.floor(Math.random() * resultCopy.draw.length)], "draw");
  }

  updateScoreboard();
  playOutcomeSound(outcome);
  gameShell.classList.remove("is-counting");
  roundInProgress = false;
  setChoiceButtonsDisabled(false);
}

function resetGame() {
  if (roundInProgress) {
    return;
  }

  scores.player = 0;
  scores.computer = 0;
  scores.draws = 0;
  scores.rounds = 0;
  updateScoreboard();

  playerChoiceDisplay.querySelector(".choice-emoji").textContent = "?";
  computerChoiceDisplay.querySelector(".choice-emoji").textContent = "?";
  playerChoiceDisplay.setAttribute("aria-label", "Your choice");
  computerChoiceDisplay.setAttribute("aria-label", "Computer choice");
  playerChoiceName.textContent = "READY?";
  computerChoiceName.textContent = "WAITING";
  countdownDisplay.textContent = "VS";
  playerChoiceDisplay.classList.remove("is-winner", "is-loser");
  computerChoiceDisplay.classList.remove("is-winner", "is-loser");
  gameShell.classList.remove("player-win", "is-counting");
  setResultMessage("The arena is yours.", "Pick a move to start the showdown.");
}

choiceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    playRound(button.dataset.choice);
  });
});

resetButton.addEventListener("click", resetGame);
