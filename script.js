
/* ARCADE SOUND ENGINE */

let soundEnabled = true;
let audioContext = null;

function playSound(type) {
    if (!soundEnabled) return;

    try {
        const AudioCtx =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioCtx) return;

        if (!audioContext) {
            audioContext = new AudioCtx();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const sounds = {
            click: [500, 0.08],
            win: [850, 0.25],
            lose: [180, 0.3],
            match: [650, 0.15],
            wrong: [250, 0.15]
        };

        const [frequency, duration] = sounds[type] || sounds.click;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.12, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        console.log("Sound unavailable:", error);
    }
}

function toggleSound() {
    soundEnabled = !soundEnabled;

    const button = document.getElementById("soundToggle");

    button.textContent = soundEnabled
        ? "🔊 SOUND ON"
        : "🔇 SOUND OFF";

    if (soundEnabled) playSound("click");
}

// ARCADE DASHBOARD STATS

let arcadeStats;

try {
    arcadeStats = JSON.parse(
        localStorage.getItem("meharazArcadeStats")
    ) || {
        gamesPlayed: 0,
        totalWins: 0,
        totalPoints: 0
    };
} catch (error) {
    arcadeStats = {
        gamesPlayed: 0,
        totalWins: 0,
        totalPoints: 0
    };
}

function updateArcadeStats() {
    document.getElementById("totalGames").textContent =
        arcadeStats.gamesPlayed;

    document.getElementById("totalWins").textContent =
        arcadeStats.totalWins;

    document.getElementById("totalPoints").textContent =
        arcadeStats.totalPoints;

    localStorage.setItem(
        "meharazArcadeStats",
        JSON.stringify(arcadeStats)
    );
}

function addArcadeWin(points) {
    arcadeStats.totalWins++;
    arcadeStats.totalPoints += points;
    updateArcadeStats();
}


function startGame(game) {
    arcadeStats.gamesPlayed++;
updateArcadeStats();
    const area = document.getElementById("game-area");

    if (game === "guess") {
        showGuessGame(area);
    } else if (game === "memory") {
        showMemoryGame(area);
    } else if (game === "rps") {
        showRPSGame(area);
    }
}

// NUMBER GUESSING GAME

let secretNumber;
let attempts;
let guessScore = 0;


function showGuessGame(area) {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    attempts = 7;

    area.innerHTML = `
        <div class="game-panel">
            <div class="game-top">
                <span class="game-label">🎯 ARCADE CHALLENGE</span>
                <span class="level-badge">LEVEL 01</span>
            </div>

            <h2 class="game-heading">Number Guessing</h2>
            <p class="game-description">
                Find the secret number between 1 and 100.
                You have 7 chances!
            </p>

            <div class="guess-number-display">
                <span>?</span>
            </div>

            <div class="guess-input-area">
                <input id="guessInput"
                    type="number"
                    min="1"
                    max="100"
                    placeholder="Enter your number">

                <button class="game-primary-btn" onclick="checkGuess()">
                    SUBMIT GUESS →
                </button>
            </div>

            <div class="guess-status">
                <div class="status-box">
                    <span>ATTEMPTS LEFT</span>
                    <h3 id="attemptInfo">7 / 7</h3>
                </div>

                <div class="status-box">
                    <span>YOUR SCORE</span>
                    <h3 id="guessScore">${guessScore}</h3>
                </div>
            </div>

            <div class="game-message" id="guessMessage">
                🚀 Make your first guess!
            </div>

            <button class="game-reset-btn"
                onclick="showGuessGame(document.getElementById('game-area'))">
                ↻ Restart Game
            </button>
        </div>
    `;
}

function checkGuess() {
    const input = document.getElementById("guessInput");
    const message = document.getElementById("guessMessage");
    const info = document.getElementById("attemptInfo");
    const guess = Number(input.value);

    if (input.value === "" || !Number.isInteger(guess) || guess < 1 || guess > 100) {
        message.textContent = "⚠️ Enter a number between 1 and 100!";
        return;
    }

    attempts--;

    if (guess === secretNumber) {
        const points = attempts * 10;
        guessScore += points;
        addArcadeWin(points);
        message.textContent = "🎉 Correct! You won " + points + " points!";
        info.textContent = "The secret number was " + secretNumber;
        input.disabled = true;
    } else if (attempts === 0) {
        message.textContent = "😢 Game Over! Number was " + secretNumber;
        info.textContent = "No attempts left!";
        input.disabled = true;
    } else {
        message.textContent = guess < secretNumber
            ? "⬆️ Too Low! Try Higher!"
            : "⬇️ Too High! Try Lower!";
        info.textContent = attempts + " / 7";
        input.value = "";
    }

    document.getElementById("guessScore").textContent = "Score: " + guessScore;
}

// MEMORY MATCH GAME

let memoryCards = [];
let flippedCards = [];
let matchedPairs = 0;
let memoryMoves = 0;
let memoryLocked = false;

function showMemoryGame(area) {
    const emojis = ["🐶", "🐱", "🚀", "🍕"];

    memoryCards = [...emojis, ...emojis]
        .sort(() => Math.random() - 0.5);

    flippedCards = [];
    matchedPairs = 0;
    memoryMoves = 0;
    memoryLocked = false;

    area.innerHTML = `
        <h2>🧠 Memory Match</h2>
        <p>Find all 4 matching pairs!</p>
        <h3 id="memoryMoves">Moves: 0</h3>
        <h3 id="memoryPairs">Matched: 0 / 4</h3>
        <div id="memoryBoard"
            style="display:grid;grid-template-columns:repeat(4,minmax(0,75px));justify-content:center;gap:12px;margin:25px auto;">
        </div>
        <h3 id="memoryMessage">Let's play!</h3>
        <button onclick="showMemoryGame(document.getElementById('game-area'))">
            Restart Game
        </button>
    `;

    const board = document.getElementById("memoryBoard");

    memoryCards.forEach((emoji, index) => {
        const card = document.createElement("button");

        card.textContent = "❓";
        card.style.cssText = `
            width:75px;
            height:75px;
            font-size:28px;
            margin:0;
            padding:0;
            border-radius:12px;
            background:#293450;
        `;

        card.addEventListener("click", () => flipMemoryCard(index, card));
        board.appendChild(card);
    });
}

function showMemoryGame(area) {
    const emojis = ["🐶", "🐱", "🚀", "🍕"];

    memoryCards = [...emojis, ...emojis]
        .sort(() => Math.random() - 0.5);

    flippedCards = [];
    matchedPairs = 0;
    memoryMoves = 0;
    memoryLocked = false;

    area.innerHTML = `
        <div class="game-panel memory-panel">

            <div class="game-top">
                <span class="game-label">🧠 MEMORY CHALLENGE</span>
                <span class="level-badge">LEVEL 02</span>
            </div>

            <h2 class="game-heading">Memory Match</h2>
            <p class="game-description">
                Flip the cards, find the matching pairs and test your memory!
            </p>

            <div class="guess-status">
                <div class="status-box">
                    <span>TOTAL MOVES</span>
                    <h3 id="memoryMoves">0</h3>
                </div>

                <div class="status-box">
                    <span>MATCHED PAIRS</span>
                    <h3 id="memoryPairs">0 / 4</h3>
                </div>
            </div>

            <div id="memoryBoard" class="memory-board"></div>

            <div class="game-message" id="memoryMessage">
                🎮 Find your first matching pair!
            </div>

            <button class="game-reset-btn"
                onclick="showMemoryGame(document.getElementById('game-area'))">
                ↻ Restart Game
            </button>
        </div>
    `;

    const board = document.getElementById("memoryBoard");

    memoryCards.forEach((emoji, index) => {
        const card = document.createElement("button");

        card.className = "memory-card";
        card.textContent = "❓";

        card.addEventListener("click", () => {
            flipMemoryCard(index, card);
        });

        board.appendChild(card);
    });
}

function flipMemoryCard(index, card) {
    if (memoryLocked || flippedCards.some(item => item.index === index)) {
        return;
    }

    card.textContent = memoryCards[index];
    card.disabled = true;
    flippedCards.push({ index, card });

    if (flippedCards.length === 2) {
        memoryMoves++;

        document.getElementById("memoryMoves").textContent =
            "Moves: " + memoryMoves;

        if (memoryCards[flippedCards[0].index] === memoryCards[flippedCards[1].index]) {
            matchedPairs++;

            document.getElementById("memoryPairs").textContent =
                "Matched: " + matchedPairs + " / 4";

            flippedCards = [];

            if (matchedPairs === 4) {
                addArcadeWin(points);
                document.getElementById("memoryMessage").textContent =
    "🏆 Perfect! You matched all cards!";
            }
        } else {
            memoryLocked = true;

            setTimeout(() => {
                flippedCards.forEach(item => {
                    item.card.textContent = "❓";
                    item.card.disabled = false;
                });

                flippedCards = [];
                memoryLocked = false;
            }, 800);
        }
    }
}

// ROCK PAPER SCISSORS - NEXT


let playerScore = 0;
let computerScore = 0;


function showRPSGame(area) {
    playerScore = 0;
    computerScore = 0;

    area.innerHTML = `
        <div class="game-panel rps-panel">

            <div class="game-top">
                <span class="game-label">⚔️ BATTLE ARENA</span>
                <span class="level-badge">LEVEL 03</span>
            </div>

            <h2 class="game-heading">Rock Paper Scissors</h2>
            <p class="game-description">
                Choose your weapon and defeat the computer!
            </p>

            <div class="rps-scoreboard">
                <div class="rps-player">
                    <div class="rps-avatar">😎</div>
                    <h3>YOU</h3>
                    <span id="rpsPlayerScore">0</span>
                </div>

                <div class="rps-vs">VS</div>

                <div class="rps-player">
                    <div class="rps-avatar">🤖</div>
                    <h3>COMPUTER</h3>
                    <span id="rpsComputerScore">0</span>
                </div>
            </div>

            <h3 class="rps-prompt">CHOOSE YOUR MOVE</h3>

            <div class="rps-choices">
                <button class="rps-choice" onclick="playRPS('Rock')">
                    <span>🪨</span>
                    <small>ROCK</small>
                </button>

                <button class="rps-choice" onclick="playRPS('Paper')">
                    <span>📄</span>
                    <small>PAPER</small>
                </button>

                <button class="rps-choice" onclick="playRPS('Scissors')">
                    <span>✂️</span>
                    <small>SCISSORS</small>
                </button>
            </div>

            <div class="rps-battle">
                <div>
                    <span>YOUR MOVE</span>
                    <h3 id="rpsPlayer">❔</h3>
                </div>

                <div class="rps-battle-icon">⚡</div>

                <div>
                    <span>COMPUTER MOVE</span>
                    <h3 id="rpsComputer">❔</h3>
                </div>
            </div>

            <div class="game-message rps-result" id="rpsResult">
                🎮 The battle starts now!
            </div>

            <button class="game-reset-btn"
                onclick="showRPSGame(document.getElementById('game-area'))">
                ↻ Restart Battle
            </button>

        </div>
    `;
}



function playRPS(playerChoice) {
    const choices = ["Rock", "Paper", "Scissors"];

    const icons = {
        Rock: "🪨",
        Paper: "📄",
        Scissors: "✂️"
    };

    const computerChoice =
        choices[Math.floor(Math.random() * 3)];

    let result = "";
    let resultClass = "";

    if (playerChoice === computerChoice) {
        result = "🤝 IT'S A DRAW!";
        resultClass = "draw";
    } else if (
        (playerChoice === "Rock" && computerChoice === "Scissors") ||
        (playerChoice === "Paper" && computerChoice === "Rock") ||
        (playerChoice === "Scissors" && computerChoice === "Paper")
    ) {
        result = "🏆 YOU WIN!";
        resultClass = "win";
        playerScore++;
        addArcadeWin(10);
    } else {
        result = "🤖 COMPUTER WINS!";
        resultClass = "lose";
        computerScore++;
    }

    document.getElementById("rpsPlayer").textContent =
        icons[playerChoice] + " " + playerChoice;

    document.getElementById("rpsComputer").textContent =
        icons[computerChoice] + " " + computerChoice;

    const resultBox = document.getElementById("rpsResult");
    resultBox.textContent = result;
    resultBox.className = "game-message rps-result " + resultClass;

    document.getElementById("rpsPlayerScore").textContent =
        playerScore;

    document.getElementById("rpsComputerScore").textContent =
        computerScore;
}
