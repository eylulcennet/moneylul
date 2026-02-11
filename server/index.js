const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "../public")));

function readJSON(filePath, defaultValue = []) {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
  }
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

app.get("/ping", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/survey", (req, res) => {
  console.log("SURVEY BODY:", req.body); // debug için çok iyi

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Empty survey" });
  }

  const survey = {
    ...req.body,
    createdAt: new Date().toISOString(),
    ip: req.ip
  };

  const filePath = path.join(__dirname, "data", "surveys.json");
  const data = readJSON(filePath);

  data.push(survey);
  writeJSON(filePath, data);

  res.json({ success: true });
});

app.post("/score", (req, res) => {
  console.log("SCORE BODY:", req.body);

  const { name, score } = req.body;

  if (!name || typeof score !== "number") {
    return res.status(400).json({ error: "Invalid payload" });
  }

  const filePath = path.join(__dirname, "data", "scores.json");
  const scores = readJSON(filePath);
  const existing = scores.find(s => s.name === name);

  if (existing) {
    if (score > existing.score) {
      existing.score = score;
      existing.updatedAt = new Date().toISOString();
    } else {
      return res.json({ success: false, reason: "Score not higher" });
    }
  } else {
    scores.push({
      name,
      score,
      createdAt: new Date().toISOString()
    });
  }

  writeJSON(filePath, scores);
  res.json({ success: true });
});

app.get("/scores", (req, res) => {
  const filePath = path.join(__dirname, "data", "scores.json");
  const scores = readJSON(filePath);

  const top3 = scores
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  res.json(top3);
});

app.get("/scores/all", (req, res) => {
  const filePath = path.join(__dirname, "data", "scores.json");
  const scores = readJSON(filePath);

  const sorted = scores.sort((a, b) => b.score - a.score);
  res.json(sorted);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on("uncaughtException", console.error);
process.on("unhandledRejection", console.error);