const home = document.getElementById("home");
const game = document.getElementById("game");
const survey = document.getElementById("survey");
const playBtn = document.getElementById("playBtn");
const surveyBtn = document.getElementById("surveyBtn");
const backToHome = document.getElementById("backToHome");
const backFromSurvey = document.getElementById("backFromSurvey");
const cards = document.querySelectorAll(".card");
const scoreEl = document.getElementById("score");
const roundEl = document.getElementById("round");
const peekBtn = document.getElementById("peekBtn");
const cashOutBtn = document.getElementById("cashOutBtn");
const scoreModal = document.getElementById("scoreModal");
const scoreTitle = document.getElementById("scoreTitle");
const finalScore = document.getElementById("finalScore");
const saveScoreArea = document.getElementById("saveScoreArea");
const closeScoreBtn = document.getElementById("closeScoreBtn");

let score = 0;
let round = 1;
let peekLeft = 2;
let active = false;
let currentCards = [];
let mode = "normal"; 
let sessionPlayerName = null;

const good = [
  { type: "good", value: 50, img: "assets/ga1.png" },
  { type: "good", value: 150, img: "assets/ga2.png" },
  { type: "good", value: 300, img: "assets/ga3.png" },
  { type: "good", value: 500, img: "assets/ga4.png" },
  { type: "good", value: 100, img: "assets/ga5.png" },
  { type: "good", value: 100, img: "assets/gb1.png" },
  { type: "good", value: 200, img: "assets/gb2.png" },
  { type: "good", value: 100, img: "assets/gb3.png" },
  { type: "good", value: 250, img: "assets/gb4.png" },
  { type: "good", value: 50, img: "assets/gb5.png" },
  { type: "good", value: 150, img: "assets/gc1.png" },
  { type: "good", value: 350, img: "assets/gc2.png" },
  { type: "good", value: 50, img: "assets/gc3.png" },
  { type: "good", value: 400, img: "assets/gc4.png" },
  { type: "good", value: 500, img: "assets/gc5.png" },
  { type: "good", value: 200, img: "assets/gd1.png" },
  { type: "good", value: 150, img: "assets/gd2.png" },
  { type: "good", value: 350, img: "assets//gd3.png" },
  { type: "good", value: 500, img: "assets/gd4.png" },
  { type: "good", value: 100, img: "assets/gd5.png" }
];

const bad = [
  { type: "bad", value: -150, img: "assets/ba1.png" },
  { type: "bad", value: -250, img: "assets/ba2.png" },
  { type: "bad", value: -50, img: "assets/ba3.png" },
  { type: "bad", value: -400, img: "assets/ba4.png" },
  { type: "bad", value: -500, img: "assets/ba5.png" },
  { type: "bad", value: -100, img: "assets/bb1.png" },
  { type: "bad", value: -50, img: "assets/bb2.png" },
  { type: "bad", value: -150, img: "assets/bb3.png" },
  { type: "bad", value: -250, img: "assets/bb4.png" },
  { type: "bad", value: -500, img: "assets/bb5.png" },
  { type: "bad", value: -50, img: "assets/bc1.png" },
  { type: "bad", value: -450, img: "assets/bc2.png" },
  { type: "bad", value: -100, img: "assets/bc3.png" },
  { type: "bad", value: -300, img: "assets/bc4.png" },
  { type: "bad", value: -500, img: "assets/bc5.png" }
];

const end = [
  { type: "end", img: "assets/e1.png" },
  { type: "end", img: "assets/e2.png" },
  { type: "end", img: "assets/e3.png" },
  { type: "end", img: "assets/e4.png" }
];

const mix = [
  {
    id: "mix_1",
    type: "mix",
    img: "assets/m1.png",
    safe: 0,
    risky: { win: 500, lose: -500 }
  },
  {
    id: "mix_2",
    type: "mix",
    img: "assets/m2.png",
    safe: 0,
    risky: { win: 400, lose: -400 }
  },
  {
    id: "mix_3",
    type: "mix",
    img: "assets/m3.png",
    safe: 0,
    risky: { win: 300, lose: -300 }
  },
  {
    id: "mix_4",
    type: "mix",
    img: "assets/m4.png",
    safe: 0,
    risky: { win: 250, lose: -250 }
  }
];

loadAllScores();

playBtn.onclick = () => {
  home.classList.add("hidden");
  game.classList.remove("hidden");
  startGame();
};

surveyBtn.onclick = () => {
  home.classList.add("hidden");
  survey.classList.remove("hidden");
};

backToHome.onclick = resetToHome;
backFromSurvey.onclick = resetToHome;

const surveyForm = document.querySelector("#surveyForm");

surveyForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(surveyForm);
  const data = Object.fromEntries(formData.entries());

  console.log("SURVEY SEND:", data);

  const res = await fetch("/survey", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await res.json();
  console.log("SURVEY RESULT:", result);

  if (result.success) {
    alert("Survey saved 💜");
    resetToHome();
  }
});

function startGame() {
  score = 0;
  round = 1;
  peekLeft = 55;
  active = true;
  mode = "normal";

  updateUI();
  generateCards();
  loadTop3();
}

function updateUI() {
  scoreEl.textContent = score;
  roundEl.textContent = round;
  peekBtn.textContent = `Peek (${peekLeft})`;
}

function generateCards() {
  currentCards = [];

  let goodCount = round < 20 ? 3 : 2;
  let badCount  = round < 20 ? 1 : 2;

  let hasEnd = false;
  let hasMix = false;

  if (round >= 40) {
    hasEnd = true;
  } else if (round >= 20) {
    hasEnd = Math.random() < 0.20;
  } else if (round >= 9) {
    hasEnd = Math.random() < 0.10;
  }

  if (hasEnd) {
    badCount--;
  }

  if (round >= 15 && Math.random() < 0.17) {
    hasMix = true;
    goodCount--;
  }

  for (let i = 0; i < goodCount; i++) {
    currentCards.push(pick(good));
  }

  for (let i = 0; i < badCount; i++) {
    currentCards.push(pick(bad));
  }

  if (hasMix) {
    currentCards.push(pick(mix));
  }

  if (hasEnd) {
    currentCards.push(pick(end));
  }

  while (currentCards.length < 4) {
    currentCards.push(pick(good));
  }

  shuffle(currentCards);
  resetCards();
}


cards.forEach((card, i) => {
  card.onclick = () => {
    if (!active) return;
    if (mode !== "normal") return;

    active = false;
    mode = "resolving";

    cards.forEach((c, index) => {
      if (index !== i) c.classList.add("disabled");
    });

    const data = currentCards[i];
    const img = card.querySelector(".card-back img");
    img.src = data.img;
    card.classList.add("flipped", "selected");
    
    if (data.type === "mix") {
      mode = "mix";
      showMixActions(card, data);
      return;
    }
    setTimeout(() => {
      if (data.type === "end") {
        if (score > 0)
        {
          score = 0;
        }
        endGame();
        return;
      }

      score += data.value;
      round++;

      updateUI();
      generateCards();

      mode = "normal";
      active = true;
      cards.forEach(c => c.classList.remove("disabled", "selected"));
    }, 4000);
  };
});

peekBtn.onclick = () => {
  if (peekLeft <= 0 || !active) return;

  peekLeft--;
  updateUI();

  cards.forEach((c, i) => {
    c.dataset.peek = currentCards[i].type;
  });

  setTimeout(() => {
    cards.forEach(c => c.removeAttribute("data-peek"));
  }, 1200);
};

cashOutBtn.onclick = endGame;

function endGame() {
  active = false;

  finalScore.textContent = score;
  scoreTitle.textContent = "Game Over";

  if (!sessionPlayerName) {
    saveScoreArea.classList.remove("hidden");
  } else {
    saveScoreArea.classList.add("hidden");
  }

  scoreModal.classList.remove("hidden");
  resetTable();
}

async function submitScore() {
  const input = document.querySelector("#playerNameInput");

  if (!sessionPlayerName) {
    const name = input.value.trim();
    if (!name) {
      alert("Please enter a name ✨");
      return;
    }
    sessionPlayerName = name;
  }

  await fetch("/score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: sessionPlayerName,
      score: score
    })
  });

  resetAfterGame();
}

function resetTable() {
  cards.forEach(card => {
    card.classList.remove("flipped");
    card.querySelector(".card-back img").src = "";
  });
}

function resetCards() {
  cards.forEach(card => {
    card.classList.remove("flipped", "disabled", "selected");
    card.removeAttribute("data-peek");
    card.querySelector(".card-back img").src = "";

    const actions = card.querySelector(".mix-actions");
    if (actions) actions.classList.add("hidden");
  });
}


function resetToHome() {
  game.classList.add("hidden");
  survey.classList.add("hidden");
  scoreModal.classList.add("hidden");
  home.classList.remove("hidden");
}

function pick(arr) {
  return { ...arr[Math.floor(Math.random() * arr.length)] };
}

function shuffle(arr) {
  arr.sort(() => Math.random() - 0.5);
}

closeScoreBtn.onclick = () => {
  resetAfterGame();
};

function resolveMix(card, value) {
  const actions = card.querySelector(".mix-actions");
  actions.classList.add("hidden");

  score += value;
  round++;

  updateUI();
  generateCards();

  mode = "normal";
  active = true;
  cards.forEach(c => c.classList.remove("disabled", "selected"));
}

function showMixActions(card, data) {
  const actions = card.querySelector(".mix-actions");
  const safeBtn = actions.querySelector(".mix-safe");
  const riskyBtn = actions.querySelector(".mix-risky");

  actions.classList.remove("hidden");

  safeBtn.onclick = (e) => {
    e.stopPropagation();
    resolveMix(card, data.safe);
  };

  riskyBtn.onclick = (e) => {
    e.stopPropagation();

    const value =
      Math.random() < 0.5
        ? data.risky.win
        : data.risky.lose;

    resolveMix(card, value);
  };
}

async function loadAllScores() {
  const res = await fetch("/scores/all");
  const scores = await res.json();

  const list = document.getElementById("highScoreList");
  list.innerHTML = "";

  scores.forEach((item, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>#${i + 1} ${item.name}</span>
      <strong>${item.score}</strong>
    `;
    list.appendChild(li);
  });
}


async function loadTop3() {
  const res = await fetch("/scores");
  const scores = await res.json();

  top3List.innerHTML = "";

  scores.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.name} — ${item.score}`;
    top3List.appendChild(li);
  });
}

saveScoreBtn.onclick = submitScore;

function resetAfterGame() {
  active = false;
  mode = "normal";
  score = 0;
  round = 1;
  peekLeft = 2;

  updateUI();
  resetCards();

  scoreModal.classList.add("hidden");
  game.classList.add("hidden");
  home.classList.remove("hidden");

  loadTop3();
  loadAllScores();
}