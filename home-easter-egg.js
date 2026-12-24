const secretTrigger = document.getElementById('welcome-secret-trigger');
const secretGame = document.getElementById('secret-game');
const gameArena = document.getElementById('secret-game-arena');
const gameTarget = document.getElementById('secret-game-target');
const gameStart = document.getElementById('secret-game-start');
const gameScore = document.getElementById('secret-game-score');
const gameTime = document.getElementById('secret-game-time');
const gameBest = document.getElementById('secret-game-best');
const gameStatus = document.getElementById('secret-game-status');
const bestScoreKey = 'austins-website-star-catcher-best';
const roundDuration = 15;
let triggerClicks = 0;
let triggerResetTimer;
let score = 0;
let bestScore = 0;
let roundEndsAt = 0;
let roundTimer;

try {
    bestScore = Number(localStorage.getItem(bestScoreKey)) || 0;
} catch (error) {
    console.warn('Could not load the Star Catcher best score:', error);
}

gameBest.textContent = `Best: ${bestScore}`;

function revealSecretGame() {
    secretGame.hidden = false;
    secretGame.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center'
    });
    document.getElementById('secret-game-heading').focus({ preventScroll: true });
}

secretTrigger.addEventListener('click', () => {
    triggerClicks += 1;
    window.clearTimeout(triggerResetTimer);
    triggerResetTimer = window.setTimeout(() => {
        triggerClicks = 0;
    }, 3000);

    if (triggerClicks === 5) {
        window.clearTimeout(triggerResetTimer);
        triggerClicks = 0;
        revealSecretGame();
    }
});

function moveTarget() {
    const maxLeft = gameArena.clientWidth - gameTarget.offsetWidth;
    const maxTop = gameArena.clientHeight - gameTarget.offsetHeight;
    gameTarget.style.left = `${Math.random() * Math.max(0, maxLeft)}px`;
    gameTarget.style.top = `${Math.random() * Math.max(0, maxTop)}px`;
}

function finishRound() {
    window.clearInterval(roundTimer);
    roundTimer = undefined;
    gameTarget.hidden = true;
    gameStart.hidden = false;
    gameStart.textContent = 'Play again';

    if (score > bestScore) {
        bestScore = score;
        gameBest.textContent = `Best: ${bestScore}`;

        try {
            localStorage.setItem(bestScoreKey, String(bestScore));
        } catch (error) {
            console.error('Could not save the Star Catcher best score:', error);
        }
    }

    gameStatus.textContent = `Time's up! You caught ${score} ${score === 1 ? 'star' : 'stars'}.`;
}

function updateTimer() {
    const secondsLeft = Math.max(0, Math.ceil((roundEndsAt - Date.now()) / 1000));
    gameTime.textContent = `Time: ${secondsLeft}`;

    if (secondsLeft === 0) finishRound();
}

gameStart.addEventListener('click', () => {
    window.clearInterval(roundTimer);
    score = 0;
    gameScore.textContent = 'Score: 0';
    gameTime.textContent = `Time: ${roundDuration}`;
    gameStatus.textContent = 'Go! Catch the star!';
    gameStart.hidden = true;
    gameTarget.hidden = false;
    roundEndsAt = Date.now() + roundDuration * 1000;
    moveTarget();
    updateTimer();
    roundTimer = window.setInterval(updateTimer, 200);
});

gameTarget.addEventListener('click', () => {
    if (gameTarget.hidden) return;

    score += 1;
    gameScore.textContent = `Score: ${score}`;
    moveTarget();
});
