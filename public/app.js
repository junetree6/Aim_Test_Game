const arena = document.getElementById("arena");
const dot = document.getElementById("dot");
const scoreNode = document.getElementById("score");
const timeNode = document.getElementById("time");
const bestNode = document.getElementById("best");
const bestAccuracyNode = document.getElementById("bestAccuracy");
const bestReactionNode = document.getElementById("bestReaction");
const reactionNode = document.getElementById("reaction");
const accuracyNode = document.getElementById("accuracy");
const statusNode = document.getElementById("status");
const startButton = document.getElementById("startButton");
const sizeSelect = document.getElementById("sizeSelect");
const summaryNode = document.getElementById("summary");
const summaryScoreNode = document.getElementById("summaryScore");
const summaryAccuracyNode = document.getElementById("summaryAccuracy");
const summaryReactionNode = document.getElementById("summaryReaction");
const summaryMissesNode = document.getElementById("summaryMisses");
const countdownNode = document.getElementById("countdown");

const GAME_TIME = 10;
const BEST_KEY_PREFIX = "dot-tap-best-score";
const SIZE_SETTING_KEY = "dot-tap-size-setting";
const COUNTDOWN_SECONDS = 3;
const DOT_SIZES = {
  small: 32,
  medium: 44,
  large: 56,
};

let score = 0;
let timeLeft = GAME_TIME;
let timerId = null;
let playing = false;
let dotSize = DOT_SIZES.medium;
let totalReactionTime = 0;
let reactionCount = 0;
let lastSpawnAt = null;
let lastPosition = null;
let missCount = 0;
let countdownTimeoutId = null;
let countdownIntervalId = null;
let countdownActive = false;
let activeDifficultyKey = "medium";

function getSizeKey() {
  return sizeSelect.value;
}

function getBestScoreKey() {
  return `${BEST_KEY_PREFIX}-${getSizeKey()}`;
}

function loadBestRecord() {
  const storedValue = window.localStorage.getItem(getBestScoreKey());
  if (!storedValue) {
    return {
      score: 0,
      accuracy: null,
      reaction: null,
    };
  }

  try {
    const parsedValue = JSON.parse(storedValue);
    if (typeof parsedValue === "number") {
      return {
        score: parsedValue,
        accuracy: null,
        reaction: null,
      };
    }

    return {
      score: Number(parsedValue.score) || 0,
      accuracy:
        typeof parsedValue.accuracy === "number" ? parsedValue.accuracy : null,
      reaction:
        typeof parsedValue.reaction === "number" ? parsedValue.reaction : null,
    };
  } catch {
    return {
      score: Number(storedValue) || 0,
      accuracy: null,
      reaction: null,
    };
  }
}

function saveBestRecord(record) {
  window.localStorage.setItem(getBestScoreKey(), JSON.stringify(record));
}

function updateBestRecord() {
  const currentAccuracy = getAccuracy();
  const currentReaction = getAverageReactionTime();
  const bestRecord = loadBestRecord();

  const nextRecord = {
    score: Math.max(bestRecord.score, score),
    accuracy: bestRecord.accuracy,
    reaction: bestRecord.reaction,
  };

  if (
    currentAccuracy !== null &&
    (nextRecord.accuracy === null || currentAccuracy > nextRecord.accuracy)
  ) {
    nextRecord.accuracy = currentAccuracy;
  }

  if (
    currentReaction !== null &&
    (nextRecord.reaction === null || currentReaction < nextRecord.reaction)
  ) {
    nextRecord.reaction = currentReaction;
  }

  saveBestRecord(nextRecord);
  return nextRecord;
}

function loadSizeSetting() {
  const savedSize = window.localStorage.getItem(SIZE_SETTING_KEY);
  if (savedSize && DOT_SIZES[savedSize]) {
    sizeSelect.value = savedSize;
  }
}

function saveSizeSetting(value) {
  window.localStorage.setItem(SIZE_SETTING_KEY, value);
}

function getAverageReactionTime() {
  if (reactionCount === 0) {
    return null;
  }

  return Math.round(totalReactionTime / reactionCount);
}

function getAccuracy() {
  const attempts = score + missCount;
  if (attempts === 0) {
    return null;
  }

  return Math.round((score / attempts) * 100);
}

function updateStats() {
  const bestRecord = loadBestRecord();
  scoreNode.textContent = String(score);
  timeNode.textContent = String(timeLeft);
  bestNode.textContent = String(bestRecord.score);
  bestAccuracyNode.textContent =
    bestRecord.accuracy === null ? "-" : `${bestRecord.accuracy}%`;
  bestReactionNode.textContent =
    bestRecord.reaction === null ? "-" : `${bestRecord.reaction}ms`;
  const averageReactionTime = getAverageReactionTime();
  const accuracy = getAccuracy();
  reactionNode.textContent =
    averageReactionTime === null ? "-" : `${averageReactionTime}ms`;
  accuracyNode.textContent = accuracy === null ? "-" : `${accuracy}%`;
}

function updateSummary() {
  const averageReactionTime = getAverageReactionTime();
  const accuracy = getAccuracy();
  summaryScoreNode.textContent = `${score}점`;
  summaryAccuracyNode.textContent = accuracy === null ? "-" : `${accuracy}%`;
  summaryReactionNode.textContent =
    averageReactionTime === null ? "-" : `${averageReactionTime}ms`;
  summaryMissesNode.textContent = `${missCount}회`;
}

function showSummary() {
  updateSummary();
  summaryNode.classList.remove("hidden");
}

function hideSummary() {
  summaryNode.classList.add("hidden");
}

function resetCountdown() {
  window.clearTimeout(countdownTimeoutId);
  window.clearInterval(countdownIntervalId);
  countdownTimeoutId = null;
  countdownIntervalId = null;
  countdownActive = false;
  countdownNode.classList.add("hidden");
  countdownNode.textContent = "";
}

function setStatus(message, tone = "neutral") {
  statusNode.textContent = message;
  statusNode.dataset.tone = tone;
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function applyDotSize(nextSize) {
  activeDifficultyKey = DOT_SIZES[nextSize] ? nextSize : "medium";
  dotSize = DOT_SIZES[activeDifficultyKey];
  dot.style.setProperty("--dot-size", `${dotSize}px`);
}

function moveDot() {
  const rect = arena.getBoundingClientRect();
  const padding = dotSize / 2 + 6;
  const minDistance = Math.max(dotSize * 1.4, 48);
  let x = randomBetween(padding, rect.width - padding);
  let y = randomBetween(padding, rect.height - padding);

  if (lastPosition) {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const distance = Math.hypot(x - lastPosition.x, y - lastPosition.y);
      if (distance >= minDistance) {
        break;
      }

      x = randomBetween(padding, rect.width - padding);
      y = randomBetween(padding, rect.height - padding);
    }
  }

  dot.style.left = `${x}px`;
  dot.style.top = `${y}px`;
  lastPosition = { x, y };
  lastSpawnAt = window.performance.now();
}

function stopGame() {
  playing = false;
  resetCountdown();
  window.clearInterval(timerId);
  timerId = null;
  lastSpawnAt = null;
  lastPosition = null;
  dot.classList.add("hidden");
  startButton.textContent = "게임 시작";
}

function endGame() {
  stopGame();

  const previousBest = loadBestRecord();
  const nextBest = updateBestRecord();
  if (score > previousBest.score) {
    setStatus(`시간 종료. 최고 기록 갱신: ${score}점`, "success");
  } else if (
    nextBest.accuracy !== previousBest.accuracy ||
    nextBest.reaction !== previousBest.reaction
  ) {
    setStatus("시간 종료. 최고 세부 기록을 갱신했습니다.", "success");
  } else {
    setStatus(`시간 종료. 최종 점수: ${score}점`, "neutral");
  }

  startButton.textContent = "다시 시작";
  showSummary();
  updateStats();
}

function tick() {
  timeLeft -= 1;
  updateStats();

  if (timeLeft <= 0) {
    endGame();
  }
}

function beginRound() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }

  score = 0;
  timeLeft = GAME_TIME;
  playing = true;
  totalReactionTime = 0;
  reactionCount = 0;
  missCount = 0;
  startButton.textContent = "중지";
  dot.classList.remove("hidden");
  setStatus("시작. 화면에 나타나는 표적을 빠르게 눌러 점수를 올리세요.", "active");
  hideSummary();
  updateStats();
  moveDot();
  timerId = window.setInterval(tick, 1000);
}

function startCountdown() {
  hideSummary();
  stopGame();
  score = 0;
  timeLeft = GAME_TIME;
  totalReactionTime = 0;
  reactionCount = 0;
  missCount = 0;
  startButton.textContent = "카운트다운...";
  setStatus("준비. 잠시 후 게임이 시작됩니다.", "active");
  updateStats();

  countdownActive = true;
  let countdownValue = COUNTDOWN_SECONDS;
  countdownNode.textContent = String(countdownValue);
  countdownNode.classList.remove("hidden");

  countdownIntervalId = window.setInterval(() => {
    countdownValue -= 1;

    if (countdownValue > 0) {
      countdownNode.textContent = String(countdownValue);
      return;
    }

    window.clearInterval(countdownIntervalId);
    countdownIntervalId = null;
  }, 1000);

  countdownTimeoutId = window.setTimeout(() => {
    resetCountdown();
    beginRound();
  }, COUNTDOWN_SECONDS * 1000);
}

function handleStartButtonClick() {
  if (playing || countdownActive) {
    stopGame();
    setStatus("게임을 중지했습니다. 다시 시작하려면 버튼을 누르세요.", "paused");
    updateStats();
    return;
  }

  startCountdown();
}

function handleHit(event) {
  event.preventDefault();
  event.stopPropagation();
  if (!playing) {
    return;
  }

  if (lastSpawnAt !== null) {
    totalReactionTime += window.performance.now() - lastSpawnAt;
    reactionCount += 1;
  }

  score += 1;
  setStatus(`성공. 현재 점수: ${score}점`, "success");
  updateStats();
  moveDot();
}

function handleMiss(event) {
  if (!playing || event.target === dot) {
    return;
  }

  missCount += 1;
  const accuracy = getAccuracy();
  setStatus(
    `빗나감. 명중률 ${accuracy === null ? "-" : `${accuracy}%`}.`,
    "paused"
  );
  updateStats();
}

sizeSelect.addEventListener("change", () => {
  if (playing || countdownActive) {
    sizeSelect.value = activeDifficultyKey;
    setStatus("사이즈는 게임이 끝난 뒤에 변경할 수 있습니다.", "paused");
    return;
  }

  saveSizeSetting(sizeSelect.value);
  applyDotSize(sizeSelect.value);
  updateStats();
});

startButton.addEventListener("click", handleStartButtonClick);
dot.addEventListener("pointerdown", handleHit);
arena.addEventListener("pointerdown", handleMiss);
window.addEventListener("resize", () => {
  if (playing) {
    moveDot();
  }
});

loadSizeSetting();
applyDotSize(sizeSelect.value);
hideSummary();
updateStats();
