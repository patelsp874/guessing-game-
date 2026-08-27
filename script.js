/* Guess The Number — front end game logic.
 * Mirrors guessing_game.py:
 *   secret number = random 1..9, re-rolled on every restart
 *   3 chances, exact match to win
 * Adds high/low hints + visuals so it is fun to play in the browser.
 */

const LOW = 1;
const HIGH = 9;
const GUESS_LIMIT = 3;

const state = {
  secret: rollSecret(),
  guessesLeft: GUESS_LIMIT,
  over: false,
  streak: 0,
  best: Number(localStorage.getItem("gtn_best") || 0),
  muted: localStorage.getItem("gtn_muted") === "1",
};

/* ---------- element refs ---------- */
const card = document.getElementById("card");
const pad = document.getElementById("pad");
const keys = [...pad.querySelectorAll(".key")];
const orbs = [...document.querySelectorAll("#lives .orb")];
const readout = document.getElementById("readout");
const readoutIcon = document.getElementById("readoutIcon");
const readoutText = document.getElementById("readoutText");
const historyEl = document.getElementById("history");
const streakEl = document.getElementById("streak");
const bestEl = document.getElementById("best");
const restartBtn = document.getElementById("restart");

/* ---------- core ---------- */
function rollSecret() {
  // random integer LOW..HIGH — fresh every game
  return Math.floor(Math.random() * (HIGH - LOW + 1)) + LOW;
}

function setReadout(mode, icon, text) {
  readout.className = "readout" + (mode ? " " + mode : "");
  readout.classList.add("bump");
  setTimeout(() => readout.classList.remove("bump"), 300);
  readoutIcon.textContent = icon;
  readoutText.textContent = text;
}

function addChip(guess, kind, label) {
  const chip = document.createElement("span");
  chip.className = "chip " + kind;
  chip.textContent = `${guess} ${label}`;
  historyEl.appendChild(chip);
}

function updateLives() {
  orbs.forEach((orb, i) => orb.classList.toggle("lost", i >= state.guessesLeft));
}

function updateScore() {
  streakEl.textContent = state.streak;
  bestEl.textContent = state.best;
}

function endGame(won) {
  state.over = true;
  keys.forEach((k) => (k.disabled = true));

  if (won) {
    state.streak += 1;
    if (state.streak > state.best) {
      state.best = state.streak;
      localStorage.setItem("gtn_best", String(state.best));
    }
    setReadout("win", "★", `Correct! The number was ${state.secret}. Streak ${state.streak}!`);
    card.classList.add("flash-green");
    keys[state.secret - 1].classList.add("correct");
    beep("win");
    confettiBurst();
  } else {
    state.streak = 0;
    setReadout("lose", "✕", `Out of guesses. The secret number was ${state.secret}.`);
    card.classList.add("flash-red", "dead");
    keys[state.secret - 1].classList.add("reveal");
    beep("lose");
  }
  updateScore();
}

function handleGuess(guess) {
  if (state.over) return;

  const key = keys[guess - 1];
  if (key.dataset.used) return;
  key.dataset.used = "1";

  state.guessesLeft -= 1;
  updateLives();

  if (guess === state.secret) {
    addChip(guess, "hit", "✓");
    endGame(true);
    return;
  }

  const tooHigh = guess > state.secret;
  key.classList.add(tooHigh ? "guessed-high" : "guessed-low");
  key.disabled = true;
  addChip(guess, tooHigh ? "high" : "low", tooHigh ? "▲" : "▼");

  card.classList.remove("shake");
  void card.offsetWidth; // restart animation
  card.classList.add("shake", "flash-red");
  setTimeout(() => card.classList.remove("flash-red"), 260);
  beep("wrong");

  if (state.guessesLeft <= 0) {
    endGame(false);
  } else {
    const dir = tooHigh ? "Too high" : "Too low";
    const shots = state.guessesLeft === 1 ? "1 shot left" : `${state.guessesLeft} shots left`;
    setReadout(tooHigh ? "high" : "low", tooHigh ? "▲" : "▼", `${dir}. ${shots}.`);
  }
}

function restart() {
  state.secret = rollSecret(); // <-- new secret number on every restart
  state.guessesLeft = GUESS_LIMIT;
  state.over = false;

  keys.forEach((k) => {
    k.disabled = false;
    delete k.dataset.used;
    k.className = "key";
  });
  historyEl.innerHTML = "";
  card.classList.remove("flash-red", "flash-green", "dead", "shake");
  updateLives();
  setReadout("", "?", "Pick a number to begin");
  beep("start");
}

/* ---------- sound (Web Audio, no assets) ---------- */
let audioCtx;
function beep(type) {
  if (state.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const notes =
      type === "win" ? [523, 659, 784, 1047] :
      type === "lose" ? [330, 247, 165] :
      type === "wrong" ? [180] :
      type === "start" ? [440, 660] : [520];
    notes.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type === "wrong" ? "sawtooth" : "triangle";
      osc.frequency.value = f;
      const t = now + i * (type === "win" ? 0.09 : 0.12);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  } catch (_) { /* audio not available */ }
}

/* ---------- confetti ---------- */
const cvs = document.getElementById("confetti");
const ctx = cvs.getContext("2d");
let pieces = [];
function sizeCanvas() { cvs.width = innerWidth; cvs.height = innerHeight; }
sizeCanvas();
addEventListener("resize", sizeCanvas);

function confettiBurst() {
  const colors = ["#35f0e0", "#8b5cff", "#ff4fd8", "#45f08a", "#ffcc4d"];
  for (let i = 0; i < 160; i++) {
    pieces.push({
      x: innerWidth / 2,
      y: innerHeight / 2.4,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -14 - 4,
      g: 0.3 + Math.random() * 0.2,
      size: 5 + Math.random() * 7,
      color: colors[(Math.random() * colors.length) | 0],
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.3,
      life: 120 + Math.random() * 60,
    });
  }
  if (pieces.length) requestAnimationFrame(renderConfetti);
}

function renderConfetti() {
  ctx.clearRect(0, 0, cvs.width, cvs.height);
  pieces.forEach((p) => {
    p.vy += p.g;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life -= 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  });
  pieces = pieces.filter((p) => p.life > 0 && p.y < cvs.height + 40);
  if (pieces.length) requestAnimationFrame(renderConfetti);
  else ctx.clearRect(0, 0, cvs.width, cvs.height);
}

/* ---------- input wiring ---------- */
pad.addEventListener("click", (e) => {
  const btn = e.target.closest(".key");
  if (btn && !btn.disabled) handleGuess(Number(btn.dataset.n));
});

restartBtn.addEventListener("click", restart);

addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "9") handleGuess(Number(e.key));
  else if (e.key === "Enter") restart();
  else if (e.key.toLowerCase() === "m") {
    state.muted = !state.muted;
    localStorage.setItem("gtn_muted", state.muted ? "1" : "0");
    setReadout(readout.className.replace("readout", "").trim(), state.muted ? "🔇" : "🔊", state.muted ? "Sound muted" : "Sound on");
  }
});

/* ---------- boot ---------- */
updateLives();
updateScore();
