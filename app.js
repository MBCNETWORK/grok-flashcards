/* Grok Deck: study session, spaced repetition, ranks, and the lobby. */

const STORAGE_KEY = "grok-deck-v1";
const DAY = 24 * 60 * 60 * 1000;
const RANK_ORDER = ["intern", "operator", "director", "expert"];
const RANK_LABEL = {
  intern: "Intern",
  operator: "Operator",
  director: "Director",
  expert: "Grok Expert"
};
const LEVELS = [
  null,
  { name: "Rookie" },
  { name: "Operator" },
  { name: "Expert" }
];
const RANK_REVEAL = {
  operator: {
    title: "OPERATOR",
    line: "Rookie cards stayed with you. Operator cards are on the table."
  },
  director: {
    title: "DIRECTOR",
    line: "You can run the tier, not just name it. Expert cards are open."
  },
  expert: {
    title: "GROK EXPERT",
    line: "This deck is yours. Keep grading honestly. A person still approves the send."
  }
};
const DECKS = [
  { id: "marketing", name: "Marketing Team", kicker: "MARKETING" },
  { id: "outreach", name: "Outreach", kicker: "OUTREACH" },
  { id: "research", name: "Research", kicker: "RESEARCH" },
  { id: "content", name: "Content Generation", kicker: "CONTENT" },
  { id: "bots", name: "Bots", kicker: "BOTS" },
  { id: "creative", name: "Music / Arts / Videos", kicker: "MUSIC / ARTS" }
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let state = null;
let session = null;
let modal = null;
let afterRank = null;
let focusSel = null;
let pointer = null;
let suppressClick = false;
let audioCtx = null;
let bound = false;

function el(tag, props) {
  const node = document.createElement(tag);
  const kids = Array.prototype.slice.call(arguments, 2);
  if (props) {
    Object.keys(props).forEach(function (key) {
      const value = props[key];
      if (value == null || value === false) return;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = String(value);
      else node.setAttribute(key, value === true ? "" : String(value));
    });
  }
  kids.forEach(function (kid) {
    if (kid == null || kid === false) return;
    node.appendChild(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  });
  return node;
}

function deckById(id) {
  return DECKS.filter(function (deck) { return deck.id === id; })[0];
}

function cardsIn(category, level) {
  return CARDS.filter(function (card) {
    return card.category === category && (level == null || card.level === level);
  });
}

function freshState() {
  const unlocked = {};
  const ranks = {};
  DECKS.forEach(function (deck) {
    unlocked[deck.id] = 1;
    ranks[deck.id] = "intern";
  });
  return {
    v: 1,
    cards: {},
    unlocked: unlocked,
    ranks: ranks,
    streak: { count: 0, lastDay: null },
    mute: true
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const data = JSON.parse(raw);
    if (!data || data.v !== 1 || typeof data !== "object") return freshState();
    const next = freshState();
    next.cards = data.cards && typeof data.cards === "object" ? data.cards : {};
    next.mute = data.mute === false ? false : true;
    next.streak = data.streak && typeof data.streak === "object"
      ? { count: Number(data.streak.count) || 0, lastDay: data.streak.lastDay || null }
      : next.streak;
    DECKS.forEach(function (deck) {
      const level = data.unlocked && Number(data.unlocked[deck.id]);
      if (level >= 1 && level <= 3) next.unlocked[deck.id] = level;
      if (data.ranks && RANK_ORDER.indexOf(data.ranks[deck.id]) !== -1) {
        next.ranks[deck.id] = data.ranks[deck.id];
      }
    });
    return next;
  } catch (err) {
    return freshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    /* Private mode can refuse storage. The hand still plays. */
  }
}

function dayKey(ts) {
  const date = new Date(ts == null ? Date.now() : ts);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function shiftDay(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dayKey(date.getTime());
}

function streakCount() {
  const last = state.streak.lastDay;
  if (!last) return 0;
  if (last === dayKey() || last === shiftDay(-1)) return state.streak.count || 0;
  return 0;
}

function markStreak() {
  const today = dayKey();
  if (state.streak.lastDay === today) return false;
  if (state.streak.lastDay === shiftDay(-1)) state.streak.count = (state.streak.count || 0) + 1;
  else state.streak.count = 1;
  state.streak.lastDay = today;
  return true;
}

function higherRank(a, b) {
  return RANK_ORDER.indexOf(a) >= RANK_ORDER.indexOf(b) ? a : b;
}

function mastery(category, level) {
  const all = cardsIn(category, level);
  if (!all.length) return 0;
  const got = all.filter(function (card) {
    const prog = state.cards[card.id];
    return prog && prog.lastGrade === "got";
  }).length;
  return got / all.length;
}

function gotCount(category, level) {
  const all = cardsIn(category, level);
  const got = all.filter(function (card) {
    const prog = state.cards[card.id];
    return prog && prog.lastGrade === "got";
  }).length;
  return { got: got, total: all.length };
}

function deckProgress(category) {
  return gotCount(category, null);
}

function syncProgress(category) {
  const prev = state.ranks[category] || "intern";
  let level = state.unlocked[category] || 1;
  let rank = prev;
  if (mastery(category, 1) >= 0.8) {
    level = Math.max(level, 2);
    rank = higherRank(rank, "operator");
  }
  if (level >= 2 && mastery(category, 2) >= 0.8) {
    level = Math.max(level, 3);
    rank = higherRank(rank, "director");
  }
  if (level >= 3 && mastery(category, 3) >= 0.8) {
    rank = higherRank(rank, "expert");
  }
  if (level >= 2) rank = higherRank(rank, "operator");
  if (level >= 3) rank = higherRank(rank, "director");
  state.unlocked[category] = level;
  state.ranks[category] = rank;
  if (RANK_ORDER.indexOf(rank) > RANK_ORDER.indexOf(prev)) return rank;
  return null;
}

function suggestedLevel(category) {
  const unlocked = state.unlocked[category] || 1;
  for (let level = 1; level <= unlocked; level += 1) {
    if (mastery(category, level) < 0.8) return level;
  }
  return unlocked;
}

function progressedCategories() {
  const seen = new Set();
  CARDS.forEach(function (card) {
    if (state.cards[card.id] && state.cards[card.id].lastGrade) seen.add(card.category);
  });
  return seen.size;
}

function unlockedPool() {
  return CARDS.filter(function (card) {
    return card.level <= (state.unlocked[card.category] || 1);
  });
}

function isDue(card, now) {
  const prog = state.cards[card.id];
  return !!(prog && prog.lastGrade && prog.due <= now);
}

function sprinkle(list) {
  const now = Date.now();
  const dueRest = [];
  const dueTips = [];
  const freshRest = [];
  const freshTips = [];
  list.forEach(function (card) {
    const due = isDue(card, now);
    if (card.tip && due) dueTips.push(card);
    else if (card.tip) freshTips.push(card);
    else if (due) dueRest.push(card);
    else freshRest.push(card);
  });
  const out = dueRest.concat(dueTips);
  let tipIndex = 0;
  freshRest.forEach(function (card, index) {
    out.push(card);
    if ((index + 1) % 9 === 0 && tipIndex < freshTips.length) {
      out.push(freshTips[tipIndex]);
      tipIndex += 1;
    }
  });
  while (tipIndex < freshTips.length) {
    out.push(freshTips[tipIndex]);
    tipIndex += 1;
  }
  return out;
}

function sortStudy(list) {
  const now = Date.now();
  const due = [];
  const fresh = [];
  list.forEach(function (card) {
    const prog = state.cards[card.id];
    if (prog && prog.lastGrade) {
      if (prog.due <= now) due.push(card);
    } else {
      fresh.push(card);
    }
  });
  due.sort(function (a, b) {
    return (state.cards[a.id].due || 0) - (state.cards[b.id].due || 0);
  });
  return sprinkle(due.concat(fresh));
}

function shuffled(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const hold = copy[i];
    copy[i] = copy[j];
    copy[j] = hold;
  }
  return copy;
}

function takeMixed(limit) {
  const now = Date.now();
  const pool = unlockedPool();
  const due = [];
  const fresh = [];
  const rest = [];
  pool.forEach(function (card) {
    const prog = state.cards[card.id];
    if (prog && prog.lastGrade && prog.due <= now) due.push(card);
    else if (!prog || !prog.lastGrade) fresh.push(card);
    else rest.push(card);
  });
  let picked = shuffled(due).concat(shuffled(fresh));
  if (picked.length < Math.min(12, limit)) {
    rest.sort(function (a, b) {
      return (state.cards[a.id].lastSeen || 0) - (state.cards[b.id].lastSeen || 0);
    });
    picked = picked.concat(rest);
  }
  return sprinkle(picked.slice(0, limit));
}

function shuffleHandSize() {
  const now = Date.now();
  const pool = unlockedPool();
  let hot = 0;
  pool.forEach(function (card) {
    const prog = state.cards[card.id];
    if (!prog || !prog.lastGrade || prog.due <= now) hot += 1;
  });
  if (hot >= 12) return Math.min(20, hot);
  return Math.min(20, pool.length);
}

function applyGrade(id, result) {
  const prev = state.cards[id] || {
    lastGrade: null,
    due: 0,
    intervalDays: 0,
    seen: 0,
    got: 0,
    shaky: 0,
    missed: 0,
    lastSeen: 0
  };
  const prog = {
    lastGrade: result,
    due: prev.due || 0,
    intervalDays: prev.intervalDays || 0,
    seen: (prev.seen || 0) + 1,
    got: prev.got || 0,
    shaky: prev.shaky || 0,
    missed: prev.missed || 0,
    lastSeen: Date.now()
  };
  prog[result] += 1;
  if (result === "missed") {
    prog.intervalDays = 0;
    prog.due = Date.now();
  } else if (result === "shaky") {
    prog.intervalDays = 1;
    prog.due = Date.now() + DAY;
  } else {
    prog.intervalDays = prog.intervalDays <= 0 ? 3 : Math.min(60, Math.round(prog.intervalDays * 2.2));
    prog.due = Date.now() + prog.intervalDays * DAY;
  }
  state.cards[id] = prog;
}

function randomTilt() {
  if (reduceMotion) return "0deg";
  return ((Math.random() * 4) - 2).toFixed(2) + "deg";
}

function playFlip() {
  if (!state || state.mute) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const ctx = audioCtx;
    const duration = 0.08;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.4);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 700;
    const gain = ctx.createGain();
    gain.gain.value = 0.12;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(160, ctx.currentTime);
    thump.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.06);
    thumpGain.gain.setValueAtTime(0.06, ctx.currentTime);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start();
    thump.stop(ctx.currentTime + 0.08);
  } catch (err) {
    /* Sound is optional. */
  }
}

function textBlocks(value) {
  const text = String(value);
  const body = el("div", { class: "body" + (text.length > 240 ? " compact" : "") });
  text.split(/\n\n+/).forEach(function (para) {
    const p = document.createElement("p");
    para.split("\n").forEach(function (line, index) {
      if (index) p.appendChild(document.createElement("br"));
      p.appendChild(document.createTextNode(line));
    });
    body.appendChild(p);
  });
  return body;
}

function pips(level) {
  const wrap = el("span", { class: "pips", "aria-hidden": "true" });
  for (let i = 1; i <= 3; i += 1) {
    wrap.appendChild(el("i", { class: i <= level ? "on" : "" }));
  }
  return wrap;
}

function grain() {
  return el("span", { class: "grain", "aria-hidden": "true" });
}

function currentCard() {
  if (!session || session.phase !== "play") return null;
  return session.queue[session.index] || null;
}

function cardLabel(card) {
  const kind = card.tip ? "Pro tip. " : "";
  const level = LEVELS[card.level].name;
  if (!session.flipped) return kind + level + ". " + card.front + ". Activate to flip.";
  return kind + level + ". Answer. " + card.back;
}

function sessionTitle() {
  if (!session) return "Grok Deck";
  if (session.kind === "daily") return "Daily Hand";
  if (session.kind === "shuffle") return "Shuffle All";
  const deck = deckById(session.category);
  return deck ? deck.name : "Grok Deck";
}

function setTitle(text) {
  document.title = text && text !== "Grok Deck" ? text + " — Grok Deck" : "Grok Deck";
}

function say(text) {
  const live = document.getElementById("live");
  if (live) live.textContent = text;
}

function startSession(opts) {
  const cards = opts.cards || [];
  session = {
    kind: opts.kind,
    category: opts.category || null,
    level: opts.level || null,
    queue: cards,
    originalIds: cards.map(function (card) { return card.id; }).filter(function (id, index, all) {
      return all.indexOf(id) === index;
    }),
    index: 0,
    flipped: false,
    repeats: {},
    gradedIds: new Set(),
    stats: { got: 0, shaky: 0, missed: 0 },
    phase: cards.length ? "play" : "rested",
    deal: true,
    tilt: randomTilt(),
    reveal: null,
    lockedLevel: null,
    dailyComplete: false,
    streakNote: ""
  };
  afterRank = null;
  focusSel = cards.length ? ".tilt" : "[data-act='practice']";
  setTitle(sessionTitle());
  render();
}

function openDeck(category) {
  const level = suggestedLevel(category);
  startSession({
    kind: "deck",
    category: category,
    level: level,
    cards: sortStudy(cardsIn(category, level))
  });
}

function openDaily() {
  startSession({ kind: "daily", cards: takeMixed(10) });
}

function openShuffle() {
  if (progressedCategories() < 2) return;
  startSession({ kind: "shuffle", cards: takeMixed(20) });
}

function leave() {
  session = null;
  afterRank = null;
  modal = null;
  focusSel = "#title";
  setTitle("Grok Deck");
  render();
}

function selectTier(level) {
  if (!session || !session.category) return;
  const unlocked = state.unlocked[session.category] || 1;
  if (level > unlocked) {
    session.lockedLevel = level;
    session.phase = "locked";
    focusSel = "[data-act='tier'][data-level='" + level + "']";
    render();
    return;
  }
  const cards = sortStudy(cardsIn(session.category, level));
  session.lockedLevel = null;
  session.level = level;
  session.kind = "deck";
  session.queue = cards;
  session.originalIds = cards.map(function (card) { return card.id; });
  session.index = 0;
  session.flipped = false;
  session.repeats = {};
  session.gradedIds = new Set();
  session.stats = { got: 0, shaky: 0, missed: 0 };
  session.phase = cards.length ? "play" : "rested";
  session.deal = true;
  session.tilt = randomTilt();
  focusSel = cards.length ? ".tilt" : "[data-act='practice']";
  render();
}

function practiceTier() {
  if (!session || !session.category || !session.level) return;
  const cards = sprinkle(cardsIn(session.category, session.level));
  session.queue = cards;
  session.originalIds = cards.map(function (card) { return card.id; });
  session.index = 0;
  session.flipped = false;
  session.repeats = {};
  session.gradedIds = new Set();
  session.stats = { got: 0, shaky: 0, missed: 0 };
  session.kind = "practice";
  session.phase = "play";
  session.deal = true;
  session.tilt = randomTilt();
  session.lockedLevel = null;
  focusSel = ".tilt";
  render();
}

function requeue(card, result) {
  const cap = result === "missed" ? 2 : result === "shaky" ? 1 : 0;
  if (!cap) return;
  const used = session.repeats[card.id] || 0;
  if (used >= cap) return;
  const later = session.queue.slice(session.index + 1).some(function (item) {
    return item.id === card.id;
  });
  if (later) return;
  session.repeats[card.id] = used + 1;
  const gap = result === "missed"
    ? 2 + Math.floor(Math.random() * 3)
    : 6 + Math.floor(Math.random() * 5);
  let at = session.index + gap;
  if (at > session.queue.length) at = session.queue.length;
  session.queue.splice(at, 0, card);
}

function finishSession() {
  session.phase = "done";
  session.flipped = false;
  session.reveal = null;
  if (session.kind === "daily") {
    const complete = session.originalIds.length > 0 && session.originalIds.every(function (id) {
      return session.gradedIds.has(id);
    });
    session.dailyComplete = complete;
    if (complete) {
      markStreak();
      saveState();
      session.streakNote = "Streak is " + streakCount() + ".";
    } else {
      session.streakNote = "The streak counts when every card in the hand is graded.";
    }
  }
  focusSel = "[data-act='leave']";
  render();
}

function advance() {
  session.busy = false;
  session.flipped = false;
  session.deal = true;
  session.tilt = randomTilt();
  if (!session.queue.length || session.index >= session.queue.length) finishSession();
  else {
    focusSel = ".tilt";
    render();
  }
}

function grade(result) {
  if (!session || session.phase !== "play" || !session.flipped || session.busy || session.reveal) return;
  if (result !== "got" && result !== "shaky" && result !== "missed") return;
  const card = currentCard();
  if (!card) return;
  session.busy = true;
  applyGrade(card.id, result);
  session.stats[result] += 1;
  session.gradedIds.add(card.id);
  requeue(card, result);
  session.index += 1;
  const promo = syncProgress(card.category);
  saveState();
  if (promo) {
    session.reveal = { rank: promo, category: card.category };
    session.busy = false;
    afterRank = advance;
    focusSel = "[data-act='continue']";
    say(RANK_LABEL[promo] + ". " + RANK_REVEAL[promo].line);
    render();
    return;
  }
  const spoken = result === "got" ? "Got it." : result === "shaky" ? "Shaky." : "Missed.";
  say(spoken);
  advance();
}

function go(delta) {
  if (!session || session.phase !== "play" || session.reveal) return;
  const next = session.index + delta;
  if (next < 0) return;
  if (next >= session.queue.length) {
    finishSession();
    return;
  }
  session.index = next;
  session.flipped = false;
  session.deal = true;
  session.tilt = randomTilt();
  focusSel = ".tilt";
  render();
}

function flip() {
  if (!session || session.phase !== "play" || session.reveal || session.busy) return;
  const card = currentCard();
  if (!card) return;
  session.flipped = !session.flipped;
  const inner = document.querySelector(".inner");
  if (!inner) {
    render();
    return;
  }
  inner.classList.toggle("show-back", session.flipped);
  const tilt = document.querySelector(".tilt");
  if (tilt) {
    tilt.setAttribute("aria-pressed", session.flipped ? "true" : "false");
    tilt.setAttribute("aria-label", cardLabel(card));
  }
  const front = document.querySelector(".front");
  const back = document.querySelector(".back");
  if (front) front.setAttribute("aria-hidden", session.flipped ? "true" : "false");
  if (back) back.setAttribute("aria-hidden", session.flipped ? "false" : "true");
  const dock = document.querySelector(".dock");
  if (dock) dock.replaceWith(buildDock());
  if (session.flipped) {
    playFlip();
    say("Answer. " + card.back);
  } else {
    say("Question. " + card.front);
  }
}

function copyPrompt() {
  const card = currentCard();
  if (!card || !card.copyable) return;
  const text = String(card.copyable);
  const done = function (ok) {
    const button = document.querySelector("[data-act='copy']");
    if (button) {
      button.textContent = ok ? "COPIED" : "COPY FAILED";
      button.focus();
    }
    say(ok ? "Prompt copied." : "Could not copy the prompt.");
  };
  const fallback = function () {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "0";
      area.style.top = "0";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.focus();
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      done(!!ok);
    } catch (err) {
      done(false);
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { done(true); }).catch(fallback);
  } else {
    fallback();
  }
}

function toggleMute() {
  state.mute = !state.mute;
  saveState();
  if (!state.mute) playFlip();
  focusSel = ".sound";
  render();
}

function resetProgress() {
  const mute = state.mute;
  state = freshState();
  state.mute = mute;
  session = null;
  modal = null;
  saveState();
  focusSel = "#title";
  setTitle("Grok Deck");
  say("Progress reset.");
  render();
}

function closeRank() {
  if (!session) return;
  session.reveal = null;
  const next = afterRank;
  afterRank = null;
  if (next) next();
  else render();
}

function fan() {
  return el("span", { class: "fan", "aria-hidden": "true" },
    el("span"), el("span"), el("span"));
}

function progressBar(pct) {
  const bar = el("span", { class: "bar", "aria-hidden": "true" });
  const fill = el("span", { class: "bar-fill" });
  fill.style.width = Math.max(0, Math.min(100, Math.round(pct * 100))) + "%";
  bar.appendChild(fill);
  return bar;
}

function chrome() {
  return el("div", { class: "chrome" },
    el("p", { class: "streak", text: "STREAK " + streakCount() }),
    el("button", {
      class: "sound",
      type: "button",
      "data-act": "mute",
      "aria-pressed": state.mute ? "true" : "false",
      "aria-label": state.mute ? "Sound is off. Activate to turn the card sound on." : "Sound is on. Activate to mute.",
      text: state.mute ? "SOUND OFF" : "SOUND ON"
    })
  );
}

function renderLobby() {
  setTitle("Grok Deck");
  const grid = el("div", { class: "grid" });
  DECKS.forEach(function (deck) {
    const total = cardsIn(deck.id).length;
    const progress = deckProgress(deck.id);
    const rank = RANK_LABEL[state.ranks[deck.id] || "intern"];
    const pct = progress.total ? progress.got / progress.total : 0;
    const face = el("span", { class: "deck-face" },
      grain(),
      el("span", { class: "deck-kicker", text: deck.kicker + " / " + total + " CARDS" }),
      el("span", { class: "deck-name", text: deck.name }),
      el("span", { class: "deck-rank", text: rank })
    );
    face.appendChild(progressBar(pct));
    const button = el("button", {
      class: "deck",
      type: "button",
      "data-act": "deck",
      "data-cat": deck.id,
      "aria-label": deck.name + ". " + total + " cards. Rank " + rank + ". " + progress.got + " of " + total + " marked got it."
    }, fan(), face);
    grid.appendChild(button);
  });

  const kids = [
    el("h1", { id: "title", tabindex: "-1", text: "GROK DECK" }),
    el("p", { class: "lede", text: "Black card asks. White card answers. You still approve the send." }),
    el("p", { class: "rules", text: "Flip, then grade. Missed comes back within a few cards. Shaky waits a day. Got it waits longer. Eighty percent Got it on a tier opens the next. Ranks run Intern, Operator, Director, Grok Expert." }),
    el("button", { class: "daily", type: "button", "data-act": "daily" },
      grain(),
      el("span", { class: "daily-title", text: "DAILY HAND" }),
      el("small", { text: "Ten mixed cards that are due, then new ones. Finish the hand to keep the streak." })
    ),
    grid
  ];

  if (progressedCategories() >= 2) {
    const size = shuffleHandSize();
    const face = el("span", { class: "deck-face" },
      grain(),
      el("span", { class: "deck-kicker", text: "ALL DECKS / " + size + " CARDS" }),
      el("span", { class: "deck-name", text: "Shuffle All" }),
      el("span", { class: "deck-rank", text: "Unlocked tiers, mixed" })
    );
    const pool = unlockedPool();
    const poolGot = pool.filter(function (card) {
      return state.cards[card.id] && state.cards[card.id].lastGrade === "got";
    }).length;
    face.appendChild(progressBar(pool.length ? poolGot / pool.length : 0));
    kids.push(el("button", {
      class: "deck wide",
      type: "button",
      "data-act": "shuffle",
      "aria-label": "Shuffle All. A mixed hand of " + size + " cards from decks you have started."
    }, fan(), face));
  } else {
    kids.push(el("p", { class: "note", text: "Shuffle All opens after any two decks have a mark." }));
  }

  kids.push(el("div", { class: "foot" },
    el("button", { class: "reset", type: "button", "data-act": "reset", text: "RESET PROGRESS" }),
    el("span", { text: "Progress stays in this browser." })
  ));

  return el("main", { class: "lobby", "data-screen": "lobby" }, kids[0], kids[1], kids[2], kids[3], kids[4], kids[5], kids[6]);
}

function backLink() {
  return el("button", { class: "back-link", type: "button", "data-act": "leave", text: "DECKS" });
}

function tierRow() {
  if (!session || !session.category) return null;
  if (session.kind === "daily" || session.kind === "shuffle") return null;
  const unlocked = state.unlocked[session.category] || 1;
  const viewing = session.phase === "locked" ? session.lockedLevel : session.level;
  const row = el("div", { class: "tiers" });
  for (let level = 1; level <= 3; level += 1) {
    const counts = gotCount(session.category, level);
    if (level > unlocked) {
      const prev = level === 2 ? "Rookie" : "Operator";
      row.appendChild(el("button", {
        class: "tier locked" + (viewing === level ? " current" : ""),
        type: "button",
        "data-act": "tier",
        "data-level": String(level),
        "aria-disabled": "true",
        "aria-label": LEVELS[level].name + " is locked. Eighty percent Got it on " + prev + " opens it."
      },
        el("span", { class: "mini", "aria-hidden": "true" }),
        el("span", { class: "mini", "aria-hidden": "true" }),
        el("span", { class: "lock-label", text: "LOCKED " + LEVELS[level].name.toUpperCase() })
      ));
    } else {
      row.appendChild(el("button", {
        class: "tier" + (viewing === level ? " current" : ""),
        type: "button",
        "data-act": "tier",
        "data-level": String(level),
        "aria-label": LEVELS[level].name + ". " + counts.got + " of " + counts.total + " got it."
      },
        el("span", { class: "t-name", text: LEVELS[level].name.toUpperCase() }),
        el("span", { class: "t-sub", text: counts.got + " / " + counts.total })
      ));
    }
  }
  return row;
}

function playHeader() {
  const bits = [backLink()];
  let kicker = "";
  let title = sessionTitle();
  if (session.category && session.kind !== "daily" && session.kind !== "shuffle") {
    const rank = RANK_LABEL[state.ranks[session.category] || "intern"];
    const level = session.level;
    const counts = level ? gotCount(session.category, level) : { got: 0, total: 0 };
    kicker = deckById(session.category).kicker;
    const nextName = level === 1 ? "OPERATOR" : level === 2 ? "EXPERT" : "";
    const unlocked = state.unlocked[session.category] || 1;
    let line = rank + " · " + counts.got + "/" + counts.total + " " + LEVELS[level].name.toUpperCase();
    if (session.phase === "locked") {
      line = LEVELS[session.lockedLevel].name + " is locked. " + line;
    } else if (nextName && unlocked <= level) {
      line += " · 80% OPENS " + nextName;
    }
    bits.push(el("p", { class: "play-kicker", text: kicker }));
    bits.push(el("h2", { text: title }));
    bits.push(el("p", { class: "meta", text: line }));
  } else {
    bits.push(el("p", { class: "play-kicker", text: session.kind === "daily" ? "MIXED DUE CARDS" : "UNLOCKED TIERS" }));
    bits.push(el("h2", { text: title }));
    bits.push(el("p", { class: "meta", text: session.kind === "daily"
      ? "Finish every card to count the day."
      : "A mixed hand from decks you have marked." }));
  }
  return bits;
}

function lockMessage(level) {
  const prevLevel = level === 2 ? 1 : 2;
  const counts = gotCount(session.category, prevLevel);
  return LEVELS[level].name + " is locked. " + counts.got + " of " + counts.total + " " + LEVELS[prevLevel].name + " cards are marked Got it. Eighty percent opens this stack.";
}

function lockedStack(level) {
  return el("div", { class: "stack-wrap" },
    el("div", { class: "stack", "aria-hidden": "true" },
      el("div", { class: "sheet" }),
      el("div", { class: "sheet" }),
      el("div", { class: "sheet" }),
      el("div", { class: "stamp", text: "LOCKED" })
    ),
    el("p", { class: "lock-copy", text: lockMessage(level) })
  );
}

function face(side, card) {
  const node = el("div", {
    class: "face " + side,
    "aria-hidden": side === "back" ? "true" : "false"
  }, grain());
  if (card.tip) node.appendChild(el("div", { class: "strip", text: "PRO TIP" }));
  const pad = el("div", { class: "face-pad" },
    el("div", { class: "top" },
      el("span", { class: "kicker", text: LEVELS[card.level].name.toUpperCase() }),
      pips(card.level)
    ),
    textBlocks(side === "front" ? card.front : card.back),
    el("div", { class: "mark", text: "GROK DECK" })
  );
  node.appendChild(pad);
  return node;
}

function buildCard() {
  const card = currentCard();
  const scene = el("div", { class: "scene" });
  if (!card) return scene;
  const klass = "inner card" + (card.tip ? " tip" : "") + (card.level === 3 ? " expert" : "") + (session.flipped ? " show-back" : "");
  const inner = el("div", { class: klass },
    face("front", card),
    face("back", card)
  );
  const tilt = el("div", {
    class: "tilt" + (session.deal ? " deal" : ""),
    tabindex: "0",
    role: "button",
    "data-act": "flip",
    "data-id": card.id,
    "aria-pressed": session.flipped ? "true" : "false",
    "aria-label": cardLabel(card)
  }, inner);
  tilt.style.setProperty("--tilt", session.tilt);
  scene.appendChild(tilt);
  return scene;
}

function buildDock() {
  const card = currentCard();
  const dock = el("div", { class: "dock" });
  if (!card || !session.flipped) {
    dock.appendChild(el("p", { class: "hint-flip", text: "TAP OR SPACE TO FLIP" }));
    return dock;
  }
  if (card.copyable) {
    dock.appendChild(el("button", {
      class: "copy",
      type: "button",
      "data-act": "copy",
      text: "COPY THIS PROMPT"
    }));
  }
  const grades = el("div", { class: "grades" });
  [
    ["got", "GOT IT", "1"],
    ["shaky", "SHAKY", "2"],
    ["missed", "MISSED", "3"]
  ].forEach(function (item) {
    grades.appendChild(el("button", {
      class: "grade" + (item[0] === "got" ? " got" : ""),
      type: "button",
      "data-act": "grade",
      "data-grade": item[0],
      "aria-keyshortcuts": item[2],
      text: item[1]
    }));
  });
  dock.appendChild(grades);
  return dock;
}

function renderPlay() {
  const header = playHeader();
  const main = el("main", { class: "play", "data-screen": session.phase });
  header.forEach(function (node) { main.appendChild(node); });
  const tiers = tierRow();
  if (tiers) main.appendChild(tiers);

  if (session.phase === "locked") {
    main.appendChild(lockedStack(session.lockedLevel));
    return main;
  }

  if (session.phase === "rested") {
    const next = session.level < 3 && (state.unlocked[session.category] || 1) > session.level
      ? session.level + 1
      : null;
    const block = el("div", { class: "rested" },
      el("h2", { text: "NOTHING DUE" }),
      el("p", { text: "Every card in this tier is scheduled out. Missed cards would be waiting here. Shaky ones come back tomorrow. Got it waits longer each time you keep it." })
    );
    const row = el("div", { class: "row" },
      el("button", { class: "solid", type: "button", "data-act": "practice", text: "PRACTICE ANYWAY" }),
      el("button", { class: "ghost", type: "button", "data-act": "leave", text: "DECKS" })
    );
    if (next) {
      row.appendChild(el("button", {
        class: "ghost",
        type: "button",
        "data-act": "tier",
        "data-level": String(next),
        text: "OPEN " + LEVELS[next].name.toUpperCase()
      }));
    }
    block.appendChild(row);
    main.appendChild(block);
    if (session.level < 3 && (state.unlocked[session.category] || 1) <= session.level) {
      main.appendChild(lockedStack(session.level + 1));
    }
    return main;
  }

  if (session.phase === "done") {
    const skipped = session.originalIds.filter(function (id) {
      return !session.gradedIds.has(id);
    }).length;
    const block = el("div", { class: "result" },
      el("h2", { text: skipped ? "HAND CLOSED" : "HAND CLEAR" }),
      el("div", { class: "stats" },
        el("span", { text: "GOT IT " + session.stats.got }),
        el("span", { text: "SHAKY " + session.stats.shaky }),
        el("span", { text: "MISSED " + session.stats.missed })
      ),
      el("p", { text: skipped
        ? "You moved past " + skipped + " ungraded card" + (skipped === 1 ? "" : "s") + ". They stay where the schedule left them."
        : "Missed cards sit near the front next time. Shaky waits a day. Got it waits a few days, then longer if it keeps." })
    );
    if (session.streakNote) block.appendChild(el("p", { text: session.streakNote }));
    const row = el("div", { class: "row" },
      el("button", { class: "solid", type: "button", "data-act": "leave", text: "DECKS" })
    );
    if (session.category && session.level && session.level < 3 && (state.unlocked[session.category] || 1) > session.level) {
      const next = session.level + 1;
      row.appendChild(el("button", {
        class: "ghost",
        type: "button",
        "data-act": "tier",
        "data-level": String(next),
        text: "OPEN " + LEVELS[next].name.toUpperCase()
      }));
    }
    block.appendChild(row);
    main.appendChild(block);
    return main;
  }

  main.appendChild(buildCard());
  main.appendChild(el("div", { class: "nav" },
    el("button", {
      type: "button",
      "data-act": "prev",
      text: "PREV",
      disabled: session.index === 0 ? true : null,
      "aria-label": "Previous card"
    }),
    el("span", { class: "count", text: (session.index + 1) + " / " + session.queue.length }),
    el("button", {
      type: "button",
      "data-act": "next",
      text: session.index === session.queue.length - 1 ? "END" : "NEXT",
      "aria-label": session.index === session.queue.length - 1 ? "End this hand" : "Next card"
    })
  ));
  main.appendChild(buildDock());
  main.appendChild(el("p", { class: "legend", text: "SPACE FLIPS · ARROWS MOVE · 1 GOT IT · 2 SHAKY · 3 MISSED · SWIPE RIGHT GOT IT, LEFT MISSED" }));
  return main;
}

function renderRank() {
  const reveal = session.reveal;
  const copy = RANK_REVEAL[reveal.rank];
  const deck = deckById(reveal.category);
  return el("main", {
    class: "rank-screen" + (reveal.rank === "expert" ? " expert" : ""),
    "data-screen": "rank",
    "aria-label": copy.title
  },
    el("p", { class: "rank-kicker", text: "RANK UP" }),
    el("p", { class: "rank-cat", text: deck ? deck.name.toUpperCase() : "" }),
    el("h2", { text: copy.title }),
    el("p", { class: "rank-line", text: copy.line }),
    el("button", { class: "continue", type: "button", "data-act": "continue", text: "CONTINUE" })
  );
}

function renderReset() {
  return el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "reset-title" },
    el("div", { class: "modal-card" },
      grain(),
      el("h2", { id: "reset-title", text: "RESET THE DECK?" }),
      el("p", { text: "This clears grades, ranks, unlocks, and the streak on this browser. The cards stay." }),
      el("div", { class: "modal-actions" },
        el("button", { class: "ghost", type: "button", "data-act": "cancel-reset", text: "CANCEL" }),
        el("button", { class: "solid", type: "button", "data-act": "confirm-reset", text: "RESET" })
      )
    )
  );
}

function render() {
  const app = document.getElementById("app");
  if (!app) return;
  app.replaceChildren();
  app.appendChild(chrome());
  let screen;
  if (session && session.reveal) screen = renderRank();
  else if (session) screen = renderPlay();
  else screen = renderLobby();
  app.appendChild(screen);
  if (modal === "reset") app.appendChild(renderReset());
  if (focusSel) {
    const target = document.querySelector(focusSel);
    focusSel = null;
    if (target && target.focus) {
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    }
  }
}

function onClick(event) {
  if (suppressClick) {
    suppressClick = false;
    event.preventDefault();
    return;
  }
  const target = event.target.closest("[data-act]");
  if (!target) return;
  const act = target.getAttribute("data-act");
  if (act === "flip") {
    flip();
  } else if (act === "grade") {
    grade(target.getAttribute("data-grade"));
  } else if (act === "copy") {
    copyPrompt();
  } else if (act === "deck") {
    openDeck(target.getAttribute("data-cat"));
  } else if (act === "daily") {
    openDaily();
  } else if (act === "shuffle") {
    openShuffle();
  } else if (act === "leave") {
    leave();
  } else if (act === "mute") {
    toggleMute();
  } else if (act === "reset") {
    modal = "reset";
    focusSel = "[data-act='cancel-reset']";
    render();
  } else if (act === "cancel-reset") {
    modal = null;
    focusSel = "[data-act='reset']";
    render();
  } else if (act === "confirm-reset") {
    resetProgress();
  } else if (act === "tier") {
    selectTier(Number(target.getAttribute("data-level")));
  } else if (act === "practice") {
    practiceTier();
  } else if (act === "next") {
    go(1);
  } else if (act === "prev") {
    go(-1);
  } else if (act === "continue") {
    closeRank();
  }
}

function onKey(event) {
  const tag = event.target && event.target.tagName;
  if (tag === "TEXTAREA" || tag === "INPUT") return;

  if (modal === "reset") {
    if (event.key === "Escape") {
      event.preventDefault();
      modal = null;
      focusSel = "[data-act='reset']";
      render();
      return;
    }
    if (event.key === "Tab") {
      const nodes = Array.prototype.slice.call(document.querySelectorAll(".modal button"));
      if (nodes.length) {
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    return;
  }

  if (session && session.reveal) {
    if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      closeRank();
    }
    return;
  }

  if (!session) return;

  if (event.key === "Escape") {
    event.preventDefault();
    leave();
    return;
  }

  if (session.phase !== "play") return;

  if (event.key === " " || event.key === "Enter") {
    if (event.target.closest && event.target.closest("button")) return;
    event.preventDefault();
    flip();
    return;
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    go(1);
    return;
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    go(-1);
    return;
  }
  if (!session.flipped) return;
  if (event.key === "1") {
    event.preventDefault();
    grade("got");
  } else if (event.key === "2") {
    event.preventDefault();
    grade("shaky");
  } else if (event.key === "3") {
    event.preventDefault();
    grade("missed");
  }
}

function onPointerDown(event) {
  if (!event.target.closest || !event.target.closest(".tilt")) return;
  if (event.target.closest("button")) return;
  if (event.button != null && event.button !== 0) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
}

function onPointerUp(event) {
  if (!pointer || event.pointerId !== pointer.id) return;
  const dx = event.clientX - pointer.x;
  const dy = event.clientY - pointer.y;
  pointer = null;
  if (Math.abs(dx) < 72 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
  if (!session || session.phase !== "play" || !session.flipped || session.reveal) return;
  suppressClick = true;
  window.setTimeout(function () { suppressClick = false; }, 400);
  grade(dx > 0 ? "got" : "missed");
}

function catalogProblems() {
  const problems = [];
  const ids = new Set();
  const known = {};
  DECKS.forEach(function (deck) { known[deck.id] = true; });
  if (typeof CARDS === "undefined" || !CARDS.length) return ["The card catalog did not load."];
  CARDS.forEach(function (card) {
    if (!card.id || ids.has(card.id)) problems.push(card.id || "missing id");
    if (card.id) ids.add(card.id);
    if (!known[card.category]) problems.push((card.id || "?") + " category");
    if (card.level !== 1 && card.level !== 2 && card.level !== 3) problems.push((card.id || "?") + " level");
    if (!card.front || !card.back) problems.push((card.id || "?") + " text");
  });
  return problems;
}

function bind() {
  if (bound) return;
  bound = true;
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  const app = document.getElementById("app");
  app.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", function () { pointer = null; });
}

function boot() {
  const problems = catalogProblems();
  const app = document.getElementById("app");
  if (problems.length) {
    app.textContent = "Grok Deck could not open the catalog.";
    return;
  }
  state = loadState();
  let changed = false;
  DECKS.forEach(function (deck) {
    const before = (state.ranks[deck.id] || "") + String(state.unlocked[deck.id] || "");
    syncProgress(deck.id);
    const after = state.ranks[deck.id] + String(state.unlocked[deck.id]);
    if (before !== after) changed = true;
  });
  if (changed) saveState();
  bind();
  render();
}

boot();
