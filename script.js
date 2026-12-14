const cardsData = [
  // --- BOTS & TEAMS ---
  { id: 1, category: "bots", difficulty: 1, type: "flip", question: "Pro tip: How many jobs per bot?", answer: "One specific job. Each bot builds sharp memory around that work. Avoid multi-purpose bots." },
  { id: 2, category: "bots", difficulty: 1, type: "mc", question: "Best way to brief a new bot?", options: ["Vague 'do marketing'", "Like a new teammate: Name, Job, Description + Never line for boundaries", "Long prompt every time", "Let it invent its role"], answer: 1, explanation: "Official + user consensus: clear role + hard boundaries prevent scope creep." },
  { id: 3, category: "bots", difficulty: 2, type: "flip", question: "Start your bot roster with what?", answer: "Small: one Chief of Staff + one specialist. Add more only when an existing bot can't own the new job." },
  { id: 4, category: "bots", difficulty: 2, type: "mc", question: "Marketing team example (from X power users)?", options: ["One bot does everything", "Content Radar + Writer + Visual + Analytics + Outreach + Chief of Staff", "Only image bots", "No bots for marketing"], answer: 1, explanation: "Specialists share company context, hand off work, human approves publish/send/spend." },
  { id: 5, category: "bots", difficulty: 3, type: "flip", question: "Weekly bot audit habit?", answer: "Ask your Chief of Staff bot to audit all bots and routines, flag anything to pause, tighten, or improve." },
  { id: 6, category: "bots", difficulty: 3, type: "mc", question: "When correcting the same mistake twice?", options: ["Ignore it", "Tell the bot to make it a lasting rule in memory", "Restart the bot", "Add more bots"], answer: 1, explanation: "Store as a rule so it never repeats. Voice memos are fastest for coaching." },

  // --- RESEARCH ---
  { id: 7, category: "research", difficulty: 1, type: "mc", question: "How to force live X data?", options: ["Ask normally", "Explicitly say 'search X and the web now' + time window + name accounts if known", "Only in Fun mode", "Impossible"], answer: 1, explanation: "Default can pull training data. Explicit trigger + time window + citations for pro research." },
  { id: 8, category: "research", difficulty: 2, type: "flip", question: "What is an outlier post for content research?", answer: "A post that massively outperforms that account's normal baseline (e.g. 50x views). Study the pattern, don't copy the wording." },
  { id: 9, category: "research", difficulty: 2, type: "mc", question: "Best mode for cited research?", options: ["Fast", "DeepSearch / Expert", "Fun mode", "Voice only"], answer: 1, explanation: "DeepSearch synthesizes X + web with citations. Use for anything accuracy-critical." },
  { id: 10, category: "research", difficulty: 3, type: "flip", question: "Pro research prompt structure?", answer: "Search X and the web now for [topic] in last 24h/7d. Facts multiple sources agree on. Main viewpoints with linked posts. Separate unconfirmed claims." },

  // --- CONTENT GENERATION ---
  { id: 11, category: "content", difficulty: 1, type: "flip", question: "Voice matching tip?", answer: "Give the bot 20-200 of your past posts + a style doc (sentence length, phrases you use/never use, opinions). Then generate in your voice." },
  { id: 12, category: "content", difficulty: 2, type: "mc", question: "GROK-IT framework for X posts?", options: ["Just write", "Goal + Role + Outcome + Knowledge + Instruction + Tone", "Copy competitors", "Only images"], answer: 1, explanation: "State exact outcome, who is writing, constraints. Punchy, no AI tells." },
  { id: 13, category: "content", difficulty: 2, type: "flip", question: "Avoid AI tells in posts?", answer: "No 'It's not just X, it's Y', reflexive em-dashes, rhetorical question closes, corporate buzzwords. Edit or have a humanizer bot strip them." },
  { id: 14, category: "content", difficulty: 3, type: "mc", question: "Content team bots example?", options: ["Single writer", "Research (outliers) \u2192 Strategy (angles) \u2192 Writer (voice files) \u2192 Visual \u2192 Analytics feedback loop", "Only ChatGPT", "Manual only"], answer: 1, explanation: "Feedback loop from analytics improves future angles and hooks." },

  // --- OUTREACH & MARKETING ---
  { id: 15, category: "outreach", difficulty: 1, type: "flip", question: "Real estate agent bot use case?", answer: "Bots generate listing posts/captions, monitor mentions/sentiment, create daily report routines. Always ask approval before posting or messaging." },
  { id: 16, category: "outreach", difficulty: 2, type: "mc", question: "Outreach bot best practice?", options: ["Auto-send all", "Research accounts + draft next move. Human approves every send.", "Spam DMs", "Ignore replies"], answer: 1, explanation: "Draft, recommend, require approval for any external action." },
  { id: 17, category: "outreach", difficulty: 3, type: "flip", question: "Marketing team structure from power users?", answer: "Content Radar, Repurposing, Revenue Signal, Analyst, Outreach, Creative (ads), SEO/GEO. One ops bot coordinates. Shared memory + eval loop." },

  // --- CREATIVE: IMAGE / VIDEO / MUSIC / ART ---
  { id: 18, category: "creative", difficulty: 1, type: "mc", question: "Best workflow for Grok Imagine video?", options: ["Text-to-video only", "Generate strong still first \u2192 animate it with short motion + camera prompt", "Long single prompt", "No camera moves"], answer: 1, explanation: "Image locks composition/lighting/style. Prompt only describes what changes (motion, camera, sound)." },
  { id: 19, category: "creative", difficulty: 2, type: "flip", question: "Image prompt formula?", answer: "Subject \u2192 style/medium \u2192 environment \u2192 lighting \u2192 mood \u2192 technical (camera/framing). Front-load the subject. Natural language, not keyword dumps." },
  { id: 20, category: "creative", difficulty: 2, type: "mc", question: "Video clip length tip?", options: ["Always 15s", "Prefer 5s clips (higher keep rate), stitch in CapCut/etc.", "1s only", "No limit"], answer: 1, explanation: "Shorter clips succeed more. One action per shot. Name camera: slow push-in, orbit, static, etc." },
  { id: 21, category: "creative", difficulty: 3, type: "flip", question: "Sound and style for video?", answer: "Include explicit Sound: block (ambience, music style or 'no music'). Use style buttons when available. Reference moods (Blade Runner, Studio Ghibli) over vague adjectives." },
  { id: 22, category: "creative", difficulty: 3, type: "mc", question: "Consistency across shots?", options: ["Hope for the best", "Same character description + reference image as first frame or <IMAGE_N>", "Different styles", "Ignore it"], answer: 1, explanation: "Generate character still once, reuse as reference. Wider/slower for people." },

  // --- SKILLS, ROUTINES & AUTOMATION ---
  { id: 23, category: "automation", difficulty: 1, type: "flip", question: "After two good results in chat?", answer: "Save the exact steps as a skill. Test on a second input, then schedule as a routine." },
  { id: 24, category: "automation", difficulty: 2, type: "mc", question: "Quiet routines?", options: ["Never notify", "Stay silent unless something changed or source fails. Keeps usage down.", "Ping every 5 min", "Only on weekends"], answer: 1, explanation: "Add missing-source rule. Watch 3 runs before trusting. Test button is your friend." },
  { id: 25, category: "automation", difficulty: 2, type: "flip", question: "Approvals rule?", answer: "Always require approval for send, post, buy, delete, or change production systems. Bots draft/recommend first." },
  { id: 26, category: "automation", difficulty: 3, type: "mc", question: "Event-triggered routines?", options: ["Only schedules", "Start when something happens (Slack message, email, GitHub, etc.)", "Impossible", "Only manual"], answer: 1, explanation: "Name the event and response. Narrow filters. Never auto-reply without approval." },
  { id: 27, category: "automation", difficulty: 3, type: "flip", question: "Teach a task by demo?", answer: "Use 'Teach a task': describe result, perform workflow on screen, review draft skill, add failure handling and approval rules." },

  // --- PROMPTING & POWER USER ---
  { id: 28, category: "prompting", difficulty: 1, type: "flip", question: "Ask for directness?", answer: "'Give me your honest take. Don't sugarcoat. Tell me what you actually think based on evidence.' Grok responds to this better than softer models." },
  { id: 29, category: "prompting", difficulty: 2, type: "mc", question: "Self-improvement prompt?", options: ["Just accept first output", "'Rate this 1-10 for [goal], explain, then give the 10/10 version.' Or critique + rewrite.", "Ignore quality", "Only use once"], answer: 1, explanation: "Make Grok interview you, list assumptions, or rewrite your prompt first." },
  { id: 30, category: "prompting", difficulty: 2, type: "flip", question: "Context is the bigger lever?", answer: "What you put in front of the model (samples, rules, files, past posts) matters more than wording one sentence. Rich context beats thin context." },
  { id: 31, category: "prompting", difficulty: 3, type: "mc", question: "Multi-model workflow?", options: ["Grok only", "Grok for real-time X/sentiment \u2192 Claude/GPT for deep analysis \u2192 Grok to validate against current conversation", "Never mix", "Only images"], answer: 1, explanation: "Play to each model's strength. Grok owns live X." },
  { id: 32, category: "prompting", difficulty: 3, type: "flip", question: "Voice memos for bots?", answer: "Talk to bots with voice memos \u2014 fastest briefing and coaching method on the go." },

  // Extra pro scenarios
  { id: 33, category: "bots", difficulty: 4, type: "flip", question: "Full content team flow?", answer: "Research bot finds outliers \u2192 Strategy develops 5 angles using your analytics \u2192 Writer uses style-specific markdown files \u2192 Visual creates matching assets \u2192 Analytics tracks 1h/24h/7d performance and feeds back." },
  { id: 34, category: "creative", difficulty: 4, type: "mc", question: "Storyboard for longer videos?", options: ["One long prompt", "One prompt per shot: framing, camera, action, dialogue in quotes, Sound:. Stitch clips.", "Ignore consistency", "Only text"], answer: 1, explanation: "Vary framing (wide \u2192 medium \u2192 close). Keep character refs consistent." },
  { id: 35, category: "research", difficulty: 4, type: "flip", question: "Split facts from opinions?", answer: "Ask Grok to separate verified facts, main viewpoints with sources, and unconfirmed claims. Always check primary sources before sharing." },
  { id: 36, category: "automation", difficulty: 4, type: "flip", question: "Usage control for routines?", answer: "Frequent runs cost more. Pause when away. Export usage CSV and have a bot analyze it. Prefer quiet + event triggers over constant schedules." }
];

let stack = [];
let mastered = JSON.parse(localStorage.getItem("grokMastered") || "[]");
let currentLevel = 1;
let selectedCategory = "all";
let correct = parseInt(localStorage.getItem("grokCorrect") || "0");
let incorrect = parseInt(localStorage.getItem("grokIncorrect") || "0");
let streak = parseInt(localStorage.getItem("grokStreak") || "0");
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
const catButtons = document.querySelectorAll(".cat-btn");

function loadProgress() {
  updateUI();
}

function saveProgress() {
  localStorage.setItem("grokCorrect", correct);
  localStorage.setItem("grokIncorrect", incorrect);
  localStorage.setItem("grokStreak", streak);
  localStorage.setItem("grokMastered", JSON.stringify(mastered));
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
  levelEl.textContent = currentLevel === 1 ? "Easy" : currentLevel === 2 ? "Medium" : currentLevel === 3 ? "Hard" : "Pro";
  const filtered = cardsData.filter(c => selectedCategory === "all" || c.category === selectedCategory);
  const total = filtered.length;
  const done = mastered.filter(id => filtered.some(c => c.id === id)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  progressEl.style.width = pct + "%";
}

function buildStack() {
  stack = cardsData.filter(c => 
    (selectedCategory === "all" || c.category === selectedCategory) &&
    c.difficulty <= currentLevel &&
    !mastered.includes(c.id)
  );
  stack.sort(() => Math.random() - 0.5);
  updateUI();
}

function showCard() {
  if (stack.length === 0) {
    if (currentLevel < 4) {
      currentLevel++;
      buildStack();
      if (stack.length > 0) {
        showCard();
        return;
      }
    }
    completionEl.classList.remove("hidden");
    victoryAudio.play().catch(() => {});
    contentEl.textContent = "All cards mastered in this set. You absolute unit. Pro level unlocked.";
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
  if (!isCorrect && currentCard.explanation) {
    contentEl.textContent += "\n\n" + currentCard.explanation;
  }
  setTimeout(() => handleResult(isCorrect), isCorrect ? 300 : 1500);
}

function handleResult(isCorrect) {
  if (isCorrect) {
    correct++;
    streak++;
    if (!mastered.includes(currentCard.id)) mastered.push(currentCard.id);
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
  if (confirm("Reset all progress?")) {
    localStorage.clear();
    correct = 0;
    incorrect = 0;
    streak = 0;
    mastered = [];
    currentLevel = 1;
    updateUI();
    contentEl.textContent = "Progress reset. Hit START SESSION.";
    optionsEl.innerHTML = "";
    actionsEl.innerHTML = "";
    completionEl.classList.add("hidden");
  }
};

catButtons.forEach(btn => {
  btn.onclick = () => {
    catButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedCategory = btn.dataset.cat;
    currentLevel = 1;
    buildStack();
    completionEl.classList.add("hidden");
    contentEl.textContent = `Category: ${btn.textContent}. Hit START SESSION.`;
    optionsEl.innerHTML = "";
    actionsEl.innerHTML = "";
    updateUI();
  };
});

loadProgress();
contentEl.textContent = "Hit START SESSION or pick a category. Incorrect cards go to the back. Easy \u2192 Pro.";
