const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const livesEl = document.getElementById('lives');
const messageEl = document.getElementById('message');
const startButton = document.getElementById('startButton');
const playArea = document.getElementById('playArea');

let score = 0;
let level = 1;
let lives = 3;
let balloonsToSpawn = 0;
let activeBalloons = 0;
let spawnTimer = null;
let gameActive = false;

startButton.addEventListener('click', () => {
  if (!gameActive) {
    startGame();
  }
});

function startGame() {
  score = 0;
  level = 1;
  lives = 3;
  gameActive = true;
  updateStatus();
  playArea.innerHTML = '';
  messageEl.textContent = 'המשחק התחיל! פוצץ את כל הבלונים בשלב זה כדי לעבור לשלב הבא.';
  startLevel();
}

function startLevel() {
  clearInterval(spawnTimer);
  balloonsToSpawn = 5 + level * 3;
  activeBalloons = 0;
  levelEl.textContent = level;
  messageEl.textContent = `שלב ${level} התחיל — פוצץ את כל הבלונים לפני שהם נופלים לקרקע.`;
  spawnTimer = setInterval(() => {
    if (balloonsToSpawn <= 0) {
      clearInterval(spawnTimer);
      return;
    }
    spawnBalloon();
    balloonsToSpawn -= 1;
  }, Math.max(600, 1200 - level * 100));
}

function spawnBalloon() {
  const balloon = document.createElement('div');
  balloon.className = 'balloon';
  const size = getRandomNumber(70, 120);
  const left = getRandomNumber(20, playArea.clientWidth - size - 20);
  const speed = getRandomNumber(0.8, 1.4) + level * 0.14;
  const rotation = getRandomNumber(-12, 12);

  balloon.style.width = `${size}px`;
  balloon.style.height = `${size * 1.15}px`;
  balloon.style.left = `${left}px`;
  balloon.style.top = `-${size * 1.2}px`;
  balloon.style.transform = `rotate(${rotation}deg)`;
  balloon.style.pointerEvents = 'auto';
  balloon.dataset.speed = speed;
  balloon.dataset.popped = 'false';

  balloon.addEventListener('pointerdown', () => popBalloon(balloon));
  playArea.appendChild(balloon);
  activeBalloons += 1;
  animateBalloon(balloon);
}

function animateBalloon(balloon) {
  if (balloon.dataset.popped === 'true') {
    return;
  }

  const top = parseFloat(balloon.style.top);
  const speed = parseFloat(balloon.dataset.speed);
  const nextTop = top + speed;
  balloon.style.top = `${nextTop}px`;

  if (nextTop > playArea.clientHeight) {
    stepMissedBalloon(balloon);
    return;
  }

  requestAnimationFrame(() => animateBalloon(balloon));
}

function popBalloon(balloon) {
  if (balloon.dataset.popped === 'true' || !gameActive) {
    return;
  }
  balloon.dataset.popped = 'true';
  balloon.classList.add('pop');
  const points = 10 + level * 2;
  score += points;
  updateStatus();
  activeBalloons -= 1;
  messageEl.textContent = `פוצצת בלון! +${points} נקודות.`;

  setTimeout(() => {
    balloon.remove();
    checkLevelEnd();
  }, 250);
}

function stepMissedBalloon(balloon) {
  if (balloon.dataset.popped === 'true') {
    return;
  }
  balloon.remove();
  activeBalloons -= 1;
  lives -= 1;
  updateStatus();
  messageEl.textContent = 'אופס! בלון נפל. איבדת חיים.';
  checkGameOver();
  checkLevelEnd();
}

function checkLevelEnd() {
  if (!gameActive) {
    return;
  }
  if (balloonsToSpawn === 0 && activeBalloons === 0) {
    if (lives > 0) {
      level += 1;
      updateStatus();
      messageEl.textContent = `מעבר לשלב ${level} בקרוב...`;
      setTimeout(startLevel, 1200);
    }
  }
}

function checkGameOver() {
  if (lives <= 0) {
    gameActive = false;
    clearInterval(spawnTimer);
    playArea.querySelectorAll('.balloon').forEach(balloon => balloon.remove());
    messageEl.textContent = `המשחק נגמר! הגעת ל-שלב ${level} עם ניקוד ${score}. לחץ על 'התחל משחק' לנסות שוב.`;
  }
}

function updateStatus() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
  livesEl.textContent = lives;
}

function getRandomNumber(min, max) {
  return Math.random() * (max - min) + min;
}
