const cardsData = [
  {
    id: 1,
    difficulty: 1,
    type: "mc",
    question: "Where is the official Grok University?",
    options: ["grokuniversity.com", "learn.grok.com", "grok.com/uni", "x.com/grokuni"],
    answer: 1,
    explanation: "Official SpaceXAI site is learn.grok.com. The .com one is an unofficial fan project with 30k lessons."
  },
  {
    id: 2,
    difficulty: 1,
    type: "flip",
    question: "Best starting tip for Grok Bot from users and official?",
    answer: "Give each bot one specific job so it builds sharp, focused memory around that work and you stop repeating yourself."
  },
  {
    id: 3,
    difficulty: 1,
    type: "mc",
    question: "How should you brief a new Grok Bot?",
    options: [
      "Just say 'do marketing'",
      "Like a new teammate: Name, Job, Description, and a Never line for boundaries",
      "Copy-paste a long prompt every time",
      "Let it figure it out"
    ],
    answer: 1,
    explanation: "Official and user tips: brief it like onboarding a colleague with clear role and Never boundaries."
  },
  {
    id: 4,
    difficulty: 1,
    type: "flip",
    question: "What does Grok Bot Best Practices recommend for approvals?",
    answer: "Set Always Ask rules for irreversible actions like send, post, buy, or delete. Bots pause for your approval."
  },
  {
    id: 5,
    difficulty: 1,
    type: "mc",
    question: "Real estate agent wants bots for X. What can Grok do?",
    options: [
      "Only chat responses",
      "Generate listing posts, monitor mentions, analyze sentiment, create routines for scheduling",
      "Nothing related to social",
      "Only image generation"
    ],
    answer: 1,
    explanation: "Yes — multiple choice capable. Bots handle content gen, X research/sentiment, routines, and more for real workflows."
  },
  {
    id: 6,
    difficulty: 2,
    type: "flip",
    question: "Tip from X users: when you correct the same mistake twice?",
    answer: "Tell your bot to make it a lasting rule (store in memory or file) so it doesn't repeat."
  },
  {
    id: 7,
    difficulty: 2,
    type: "mc",
    question: "How to get real-time X data from Grok?",
    options: [
      "Just ask normally",
      "Explicitly say 'search X' or 'what are people on X saying' or use DeepSearch",
      "Only works in fun mode",
      "Impossible"
    ],
    answer: 1,
    explanation: "Trigger the live feed explicitly. Default can pull training data. DeepSearch for cited research."
  },
  {
    id: 8,
    difficulty: 2,
    type: "flip",
    question: "Official tip: after two good results in chat?",
    answer: "Save the steps as a skill so you can ask for it by name next time. Then schedule as a routine."
  },
  {
    id: 9,
    difficulty: 2,
    type: "mc",
    question: "What are quiet routines?",
    options: [
      "Bots that never message you",
      "Routines that stay quiet unless something changed (keeps usage down)",
      "Silent mode only",
      "Not a thing"
    ],
    answer: 1,
    explanation: "Set routines to only notify on changes. Great for monitoring listings or mentions without spam."
  },
  {
    id: 10,
    difficulty: 2,
    type: "flip",
    question: "Real scenario: real estate agent daily X workflow with bots.",
    answer: "One bot for content (listing posts, captions), one for monitoring (mentions, competitor sentiment), routines for daily reports. Always ask before posting."
  },
  {
    id: 11,
    difficulty: 3,
    type: "mc",
    question: "AI Adoption Maturity Model levels?",
    options: [
      "1 to 3",
      "5 levels: from inline suggestions to orchestrating a team of agents",
      "Only 2",
      "Unlimited"
    ],
    answer: 1,
    explanation: "From official Grok University article: 5 levels from assisting to full orchestration."
  },
  {
    id: 12,
    difficulty: 3,
    type: "flip",
    question: "Weekly habit recommended by Grok Bot team?",
    answer: "Ask your Chief of Staff bot to audit all bots and routines and flag anything worth pausing or improving."
  },
  {
    id: 13,
    difficulty: 3,
    type: "mc",
    question: "Can Grok do multiple choice questions well?",
    options: [
      "No, only free text",
      "Yes — it handles MC, reasoning, explanations, and even generates them",
      "Only true/false",
      "Unreliable"
    ],
    answer: 1,
    explanation: "Grok excels at MC, logic, and generating practice questions with explanations. This app proves it."
  },
  {
    id: 14,
    difficulty: 3,
    type: "flip",
    question: "Voice memo tip for briefing bots?",
    answer: "Talk to your bots with voice memos — fastest way to brief them and coach them on the go."
  },
  {
    id: 15,
    difficulty: 1,
    type: "mc",
    question: "Start with how many bots?",
    options: [
      "As many as possible",
      "Small roster: Chief of Staff + one specialist",
      "Zero",
      "Ten"
    ],
    answer: 1,
    explanation: "Avoid overlap. Add only when an existing bot can't handle the new job."
  }
];

let stack = [];
let mastered = [];
let currentLevel = 1;
let correct = 0;
let incorrect = 0;
let streak = 0;
let bestStreak = parseInt(localStorage.getItem("grokBestStreak") || "0");
let showingAnswer = false;
let currentCard = null;

const cardEl = document.getElementById("card");
const contentEl = document.getElementById("card-content");
const optionsEl = document.getElementById("options");
const actionsEl = document.getElementById("actions");
const correctEl = document.getElementById("correct");
const incorrectEl = document.getElementById("incorrect");
const streakEl = document.getElementById("streak");
const remainingEl = document.getElementById("remaining");
const levelEl = document.getElementById("level");
const progressEl = document.getElementById("progress");
const startBtn = document.getElementById("start-btn");
const musicBtn = document.getElementById("music-btn");
const resetBtn = document.getElementById("reset-btn");
const completionEl = document.getElementById("completion");
const victoryAudio = document.getElementById("victory-audio");

function loadProgress() {
  correct = parseInt(localStorage.getItem("grokCorrect") || "0");
  incorrect = parseInt(localStorage.getItem("grokIncorrect") || "0");
  streak = parseInt(localStorage.getItem("grokStreak") || "0");
  updateUI();
}

function saveProgress() {
  localStorage.setItem("grokCorrect", correct);
  localStorage.setItem("grokIncorrect", incorrect);
  localStorage.setItem("grokStreak", streak);
  if (streak > bestStreak) {
    bestStreak = streak;
    localStorage.setItem("grokBestStreak", bestStreak);
  }
}

function updateUI() {
  correctEl.textContent = correct;
  incorrectEl.textContent = incorrect;
  streakEl.textContent = streak;
  remainingEl.textContent = stack.length;
  levelEl.textContent = currentLevel === 1 ? "Easy" : currentLevel === 2 ? "Medium" : "Hard";
  const total = cardsData.length;
  const done = mastered.length;
  const pct = Math.round((done / total) * 100);
  progressEl.style.width = pct + "%";
}

function buildStack() {
  stack = cardsData.filter(c => c.difficulty <= currentLevel && !mastered.includes(c.id));
  stack.sort(() => Math.random() - 0.5);
  updateUI();
}

function showCard() {
  if (stack.length === 0) {
    if (currentLevel < 3) {
      currentLevel++;
      buildStack();
      if (stack.length > 0) {
        showCard();
        return;
      }
    }
    completionEl.classList.remove("hidden");
    victoryAudio.play().catch(() => {});
    contentEl.textContent = "All cards mastered. You absolute unit.";
    optionsEl.innerHTML = "";
    actionsEl.innerHTML = "";
    return;
  }

  currentCard = stack[0];
  showingAnswer = false;
  contentEl.textContent = currentCard.question;
  optionsEl.innerHTML = "";
  actionsEl.innerHTML = "";

  if (currentCard.type === "mc") {
    currentCard.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = opt;
      btn.onclick = () => handleMC(idx);
      optionsEl.appendChild(btn);
    });
  } else {
    const flipBtn = document.createElement("button");
    flipBtn.className = "action-btn";
    flipBtn.textContent = "FLIP CARD";
    flipBtn.onclick = flipCard;
    actionsEl.appendChild(flipBtn);
  }
}

function flipCard() {
  if (showingAnswer) return;
  showingAnswer = true;
  contentEl.textContent = currentCard.answer;
  actionsEl.innerHTML = "";
  const correctBtn = document.createElement("button");
  correctBtn.className = "action-btn";
  correctBtn.textContent = "CORRECT";
  correctBtn.onclick = () => handleResult(true);
  const wrongBtn = document.createElement("button");
  wrongBtn.className = "action-btn";
  wrongBtn.textContent = "INCORRECT";
  wrongBtn.onclick = () => handleResult(false);
  actionsEl.appendChild(correctBtn);
  actionsEl.appendChild(wrongBtn);
}

function handleMC(selected) {
  const isCorrect = selected === currentCard.answer;
  if (!isCorrect) {
    contentEl.textContent += "\n\n" + currentCard.explanation;
  }
  setTimeout(() => handleResult(isCorrect), isCorrect ? 300 : 1200);
}

function handleResult(isCorrect) {
  if (isCorrect) {
    correct++;
    streak++;
    mastered.push(currentCard.id);
    stack.shift();
  } else {
    incorrect++;
    streak = 0;
    const card = stack.shift();
    stack.push(card);
  }
  saveProgress();
  updateUI();
  showCard();
}

startBtn.onclick = () => {
  currentLevel = 1;
  mastered = [];
  buildStack();
  completionEl.classList.add("hidden");
  showCard();
};

musicBtn.onclick = () => {
  if (victoryAudio.paused) {
    victoryAudio.play().catch(() => {});
    musicBtn.textContent = "PAUSE EDM";
  } else {
    victoryAudio.pause();
    musicBtn.textContent = "PLAY EDM FOCUS";
  }
};

resetBtn.onclick = () => {
  localStorage.clear();
  correct = 0;
  incorrect = 0;
  streak = 0;
  mastered = [];
  currentLevel = 1;
  updateUI();
  contentEl.textContent = "Progress reset. Hit START.";
  optionsEl.innerHTML = "";
  actionsEl.innerHTML = "";
};

loadProgress();
contentEl.textContent = "Hit START SESSION to begin. Incorrect cards go to the back of the stack. Starts easy, gets harder.";
