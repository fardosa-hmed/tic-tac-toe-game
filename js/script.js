/* =========================================================
   TIC TAC TOE
   Initial Screen Navigation
   ========================================================= */


/* =========================================================
   1. GET HTML ELEMENTS
   ========================================================= */

const splashScreen = document.getElementById("splash-screen");
const homeScreen = document.getElementById("home-screen");
const transitionScreen = document.getElementById("transition-screen");
const modeScreen = document.getElementById("mode-screen");

const loadingProgress = document.getElementById("loading-progress");
const loadingFill = document.getElementById("loading-fill");
const loadingLabel = document.getElementById("loading-label");

const startButton = document.getElementById("start-button");


/* =========================================================
   2. SCREEN NAVIGATION FUNCTION
   ========================================================= */

function showScreen(screenToShow) {

    // Get all elements that represent screens.
    const screens = document.querySelectorAll(".screen");

    // Hide every screen.
    screens.forEach(function (screen) {
        screen.hidden = true;
    });

    // Show only the screen we want.
    screenToShow.hidden = false;

}


/* =========================================================
   3. SPLASH SCREEN LOADING ANIMATION
   ========================================================= */

function startLoading() {

    let progress = 0;

    const loadingSpeed = 25;

    const loadingInterval = setInterval(function () {

        progress += 2;

        // Update the progress bar visually.
        loadingFill.style.width = progress + "%";

        // Update accessibility progress information.
        loadingProgress.setAttribute("aria-valuenow", progress);

        // When loading reaches 100%.
        if (progress >= 100) {

            clearInterval(loadingInterval);

            loadingLabel.textContent = "READY TO PLAY!";

            // Wait briefly before showing the home screen.
            setTimeout(function () {

                // If a game was in progress before refresh, continue it.
                if (persistentData.savedGame) {
                    restoreSavedGame();
                } else {
                    showScreen(homeScreen);
                }

            }, 500);

        }

    }, loadingSpeed);

}



/* =========================================================
   4. HOME SCREEN - PLAY BUTTON
   ========================================================= */

// When the player clicks PLAY, go directly to game mode selection.
startButton.addEventListener("click", function () {

    showScreen(modeScreen);

});


/* =========================================================
   4B. GAME LOGIC (Requirements 01, 02 and 03)
   ========================================================= */

// ----- Extra HTML elements -----

const setupScreen = document.getElementById("setup-screen");
const gameScreen = document.getElementById("game-screen");
const resultScreen = document.getElementById("result-screen");
const difficultyModal = document.getElementById("difficulty-modal");

const nameOneInput = document.getElementById("name-one");
const nameTwoInput = document.getElementById("name-two");
const symbolOneSelect = document.getElementById("symbol-one");
const symbolTwoSelect = document.getElementById("symbol-two");
const setupError = document.getElementById("setup-error");

const gameModeLabel = document.getElementById("game-mode-label");
const turnMessage = document.getElementById("turn-message");
const roundInfo = document.getElementById("round-info");
const playerOneCard = document.getElementById("player-one");
const playerTwoCard = document.getElementById("player-two");
const playerOneName = document.getElementById("player-one-name");
const playerTwoName = document.getElementById("player-two-name");
const boardCells = document.querySelectorAll(".board-cell");

const resultIcon = document.getElementById("result-icon");
const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");

const difficultyOptions = document.querySelectorAll(".difficulty-option");
const difficultyIndicator = document.getElementById("difficulty-indicator");
const settingsModal = document.getElementById("settings-modal");
const settingDifficultyButtons = document.querySelectorAll("[data-setting-difficulty]");
const settingFirstButtons = document.querySelectorAll("[data-setting-first]");

const forfeitButton = document.getElementById("forfeit-button");
const newRoundButton = document.getElementById("new-round-button");

const scoreOne = document.getElementById("score-one");
const scoreTwo = document.getElementById("score-two");
const scoreDraws = document.getElementById("score-draws");
const scoreNameOne = document.getElementById("score-name-one");
const scoreNameTwo = document.getElementById("score-name-two");

const playerOneLabel = playerOneCard.querySelector(".player-label");
const playerTwoLabel = playerTwoCard.querySelector(".player-label");

// ----- Statistics screen elements -----

const statisticsButton = document.getElementById("statistics-button");
const statisticsModal = document.getElementById("statistics-modal");
const statisticsPlayerSelect = document.getElementById("statistics-player-select");

const statWins = document.getElementById("stat-wins");
const statLosses = document.getElementById("stat-losses");
const statDraws = document.getElementById("stat-draws");
const statStreak = document.getElementById("stat-streak");

const matchHistoryList = document.getElementById("match-history-list");

// ----- Game variables -----

// "pvp" = Player vs Player, "pvc" = Player vs Computer
let gameMode = "pvp";

// The board has 9 cells. 0 = empty, 1 = Player 1, 2 = Player 2.
let board = [0, 0, 0, 0, 0, 0, 0, 0, 0];

// Whose turn it is: 1 or 2 (in Player vs Computer, 2 is the computer)
let currentPlayer = 1;

// true when the round has ended
let gameOver = false;

// Round number. Used to alternate who starts.
let roundNumber = 1;

// How many rounds in a row the human player has won (Player vs Computer)
let winStreak = 0;

// Chosen difficulty: "easy", "medium" or "hard"
let difficulty = "medium";

// How long the player's win streak must be before the computer
// stops picking randomly and starts using the heuristic.
// (0 means the computer is smart from the very first move.)
const streakNeeded = {
    easy: 5,
    medium: 3,
    hard: 0
};

// Used to control the computer's thinking delay
let computerTimer = null;
let computerThinking = false;
// Scores for the current match
let scores = { player1: 0, player2: 0, draws: 0 };

// Who starts each round: "alternate", 1 or 2 (changed in Settings)
let firstPlayerSetting = "alternate";

// Timer for the result popup (so Restart / New Round can cancel it)
let resultTimer = null;

// Player names and symbols (chosen on the setup screen)
let players = [
    { name: "PLAYER 1", symbol: "X" },
    { name: "PLAYER 2", symbol: "O" }
];

// =========================================================
// PERSISTENT DATA (REQUIREMENT 05)
// =========================================================

const STORAGE_KEY = "neonTicTacToeData_v1";

// This data survives page refreshes.
let persistentData = loadPersistentData();


// All 8 ways to win: 3 rows, 3 columns and 2 diagonals
const winningLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

// =========================================================
// LOCAL STORAGE FUNCTIONS
// =========================================================

// Creates the default structure for saved data.
function createDefaultData() {

    return {
        playerStats: {},
        history: [],
        savedGame: null,
        lastPlayers: null,
        settings: {
            difficulty: "medium",
            firstPlayerSetting: "alternate"
        }
    };

}


function loadPersistentData() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData === null) {
            return createDefaultData();
        }

        const parsedData = JSON.parse(savedData);

        // Check that the saved information has the expected structure.
        if (
            parsedData === null ||
            typeof parsedData !== "object" ||
            parsedData.playerStats === null ||
            typeof parsedData.playerStats !== "object" ||
            !Array.isArray(parsedData.history)
        ) {
            return createDefaultData();
        }

        return {
            playerStats: parsedData.playerStats,
            history: parsedData.history.slice(0, 20),
            savedGame: parsedData.savedGame || null,
            lastPlayers: parsedData.lastPlayers || null,
            settings: {
                difficulty: parsedData.settings?.difficulty || "medium",
                firstPlayerSetting:
                    parsedData.settings?.firstPlayerSetting || "alternate"
            }
        };

    } catch (error) {

        console.error("Could not load saved game data:", error);

        return createDefaultData();

    }

}


// Saves all persistent data into the browser.
function savePersistentData() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(persistentData)
        );

    } catch (error) {

        console.error("Could not save game data:", error);

    }

}


// Converts a player name into a consistent profile key.
function getPlayerKey(name) {

    return name.trim().toUpperCase();

}


// Finds an existing player profile or creates a new one.
function getPlayerProfile(player) {

    const key = getPlayerKey(player.name);

    if (!persistentData.playerStats[key]) {

        persistentData.playerStats[key] = {
            name: player.name,
            symbol: player.symbol,
            wins: 0,
            losses: 0,
            draws: 0,
            consecutiveWins: 0
        };

    }

    // Keep the displayed name and symbol up to date.
    const profile = persistentData.playerStats[key];
    profile.name = player.name;
    profile.symbol = player.symbol;

    // Also protect older saved records that may not contain every field.
    profile.wins = Number(profile.wins) || 0;
    profile.losses = Number(profile.losses) || 0;
    profile.draws = Number(profile.draws) || 0;
    profile.consecutiveWins = Number(profile.consecutiveWins) || 0;

    return profile;

}


// Save the current game state so an unfinished round can survive refresh.
function saveCurrentGame() {

    if (gameOver === true || gameScreen.hidden === true) {
        // A finished round is recorded in history, not saved as an active game.
        if (gameOver === true) {
            persistentData.savedGame = null;
            savePersistentData();
        }
        return;
    }

    persistentData.savedGame = {
        gameMode: gameMode,
        board: board.slice(),
        currentPlayer: currentPlayer,
        roundNumber: roundNumber,
        winStreak: winStreak,
        scores: { ...scores },
        players: players.map(function (player) {
            return { name: player.name, symbol: player.symbol };
        }),
        difficulty: difficulty,
        firstPlayerSetting: firstPlayerSetting,
        savedAt: new Date().toISOString()
    };

    persistentData.lastPlayers = players.map(function (player) {
        return { name: player.name, symbol: player.symbol };
    });

    savePersistentData();

}


// Restore an unfinished game after the splash screen finishes loading.
function restoreSavedGame() {

    const saved = persistentData.savedGame;

    if (
        !saved ||
        !Array.isArray(saved.board) ||
        saved.board.length !== 9 ||
        !Array.isArray(saved.players) ||
        saved.players.length !== 2
    ) {
        persistentData.savedGame = null;
        savePersistentData();
        showScreen(homeScreen);
        return;
    }

    gameMode = saved.gameMode === "pvc" ? "pvc" : "pvp";
    board = saved.board.map(function (value) {
        return (value === 1 || value === 2) ? value : 0;
    });
    currentPlayer = saved.currentPlayer === 2 ? 2 : 1;
    roundNumber = Number(saved.roundNumber) || 1;
    winStreak = Number(saved.winStreak) || 0;
    scores = saved.scores || { player1: 0, player2: 0, draws: 0 };
    difficulty = saved.difficulty || persistentData.settings.difficulty;
    firstPlayerSetting = saved.firstPlayerSetting || persistentData.settings.firstPlayerSetting;

    players = saved.players.map(function (player, index) {
        return {
            name: player.name || ("PLAYER " + (index + 1)),
            symbol: player.symbol || (index === 0 ? "X" : "O")
        };
    });

    // Restore the saved player names and symbols in the setup fields too.
    nameOneInput.value = players[0].name;
    nameTwoInput.value = players[1].name;
    symbolOneSelect.value = players[0].symbol;
    symbolTwoSelect.value = players[1].symbol;

    updatePlayerDisplay();
    updateDifficultyDisplay();
    updateSettingsDisplay();

    // Rebuild the visible board from the saved board array.
    boardCells.forEach(function (cell, index) {
        const playerNumber = board[index];

        cell.textContent = playerNumber === 0 ? "" : players[playerNumber - 1].symbol;
        cell.classList.toggle("taken", playerNumber !== 0);
        cell.classList.remove("win");

        if (playerNumber === 0) {
            cell.removeAttribute("data-symbol");
        } else {
            cell.setAttribute("data-symbol", playerNumber === 1 ? "X" : "O");
        }
    });

    gameOver = false;
    resultScreen.hidden = true;

    updateTurnDisplay();
    updateRoundInfo();
    updateScoreboard();
    updateControls();
    showScreen(gameScreen);

    // If the computer was next to play when the page refreshed, let it move.
    if (gameMode === "pvc" && currentPlayer === 2) {
        computerTurn();
    }

}


// Record one completed round in each player's lifetime statistics and history.
function recordRoundResult(result, winnerNumber) {

    const playerOne = getPlayerProfile(players[0]);
    const playerTwo = getPlayerProfile(players[1]);

    if (result === "draw") {
        playerOne.draws += 1;
        playerTwo.draws += 1;

        // A draw interrupts a consecutive-win streak.
        playerOne.consecutiveWins = 0;
        playerTwo.consecutiveWins = 0;
    } else {
        const winnerProfile = winnerNumber === 1 ? playerOne : playerTwo;
        const loserProfile = winnerNumber === 1 ? playerTwo : playerOne;

        winnerProfile.wins += 1;
        winnerProfile.consecutiveWins += 1;
        loserProfile.losses += 1;
        loserProfile.consecutiveWins = 0;
    }

    const historyEntry = {
        date: new Date().toISOString(),
        mode: gameMode,
        players: players.map(function (player) {
            return { name: player.name, symbol: player.symbol };
        }),
        result: result,
        winnerNumber: result === "win" ? winnerNumber : null
    };

    persistentData.history.unshift(historyEntry);
    persistentData.history = persistentData.history.slice(0, 20);
    persistentData.savedGame = null;
    persistentData.lastPlayers = players.map(function (player) {
        return { name: player.name, symbol: player.symbol };
    });

    savePersistentData();
}


// Fill the player selector and show the selected player's lifetime record.
function updateStatisticsDisplay() {

    const previousSelection = statisticsPlayerSelect.value;
    const playerKeys = Object.keys(persistentData.playerStats);

    statisticsPlayerSelect.innerHTML = "";

    if (playerKeys.length === 0) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = "No players recorded yet";
        statisticsPlayerSelect.appendChild(option);
        statWins.textContent = "0";
        statLosses.textContent = "0";
        statDraws.textContent = "0";
        statStreak.textContent = "0";
        renderMatchHistory("");
        return;
    }

    playerKeys.sort(function (a, b) {
        return persistentData.playerStats[a].name.localeCompare(
            persistentData.playerStats[b].name
        );
    });

    playerKeys.forEach(function (key) {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = persistentData.playerStats[key].name;
        statisticsPlayerSelect.appendChild(option);
    });

    const selectedKey = playerKeys.includes(previousSelection)
        ? previousSelection
        : playerKeys[0];

    statisticsPlayerSelect.value = selectedKey;

    const profile = persistentData.playerStats[selectedKey];
    statWins.textContent = profile.wins || 0;
    statLosses.textContent = profile.losses || 0;
    statDraws.textContent = profile.draws || 0;
    statStreak.textContent = profile.consecutiveWins || 0;

    renderMatchHistory(selectedKey);
}


// Display the latest matches involving the selected player.
function renderMatchHistory(playerKey) {

    matchHistoryList.innerHTML = "";

    const profile = persistentData.playerStats[playerKey];
    if (!profile) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "history-empty";
        emptyMessage.textContent = "No matches recorded yet.";
        matchHistoryList.appendChild(emptyMessage);
        return;
    }

    const matchingMatches = persistentData.history.filter(function (match) {
        return match.players.some(function (player) {
            return getPlayerKey(player.name) === playerKey;
        });
    });

    if (matchingMatches.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "history-empty";
        emptyMessage.textContent = "No matches recorded yet.";
        matchHistoryList.appendChild(emptyMessage);
        return;
    }

    matchingMatches.forEach(function (match) {
        const playerIndex = match.players.findIndex(function (player) {
            return getPlayerKey(player.name) === playerKey;
        });

        let resultText = "DRAW";
        let resultClass = "draw";

        if (match.result === "win") {
            const playerWon = match.winnerNumber === playerIndex + 1;
            resultText = playerWon ? "WIN" : "LOSS";
            resultClass = playerWon ? "win" : "loss";
        }

        const item = document.createElement("div");
        item.className = "history-item";

        const result = document.createElement("span");
        result.className = "history-result " + resultClass;
        result.textContent = resultText;

        const details = document.createElement("span");
        details.className = "history-details";
        details.textContent = match.players[0].name + " (" +
            match.players[0].symbol + ") vs " +
            match.players[1].name + " (" +
            match.players[1].symbol + ") - " +
            (match.mode === "pvc" ? "Player vs Computer" : "Player vs Player");

        const date = document.createElement("span");
        date.className = "history-date";
        date.textContent = new Date(match.date).toLocaleString();

        item.appendChild(result);
        item.appendChild(details);
        item.appendChild(date);
        matchHistoryList.appendChild(item);
    });

}

// =========================================================
// MODE AND DIFFICULTY SELECTION
// =========================================================

function selectMode(mode) {

    gameMode = mode;

    if (gameMode === "pvc") {
        // Ask for the difficulty first.
        updateDifficultyDisplay();
        difficultyModal.hidden = false;
    } else {
        goToSetup();
    }

}

const modeCards = document.querySelectorAll(".mode-card");

modeCards.forEach(function (card) {
    card.addEventListener("click", function () {
        selectMode(card.getAttribute("data-mode"));
    });
});

// Highlights the chosen difficulty and moves the slider dot.
function updateDifficultyDisplay() {

    difficultyOptions.forEach(function (option) {

        const isChosen = option.getAttribute("data-difficulty") === difficulty;

        if (isChosen) {
            option.classList.add("selected");
            option.setAttribute("aria-pressed", "true");
        } else {
            option.classList.remove("selected");
            option.setAttribute("aria-pressed", "false");
        }

    });

    if (difficulty === "easy") {
        difficultyIndicator.style.left = "9%";
    } else if (difficulty === "medium") {
        difficultyIndicator.style.left = "50%";
    } else {
        difficultyIndicator.style.left = "91%";
    }

}

difficultyOptions.forEach(function (option) {
    option.addEventListener("click", function () {
        difficulty = option.getAttribute("data-difficulty");
        persistentData.settings.difficulty = difficulty;
        savePersistentData();
        updateDifficultyDisplay();
    });
});

document.getElementById("close-difficulty-button").addEventListener("click", function () {
    difficultyModal.hidden = true;
});

document.getElementById("difficulty-play-button").addEventListener("click", function () {
    difficultyModal.hidden = true;
    goToSetup();
});


// =========================================================
// PLAYER SETUP (names and symbols)
// =========================================================

function goToSetup() {

    // In Player vs Computer, player 2 is the computer.
    if (gameMode === "pvc") {
        nameTwoInput.value = "COMPUTER";
        nameTwoInput.disabled = true;
    } else {
        if (nameTwoInput.value === "COMPUTER") {
            nameTwoInput.value = "";
        }
        nameTwoInput.disabled = false;
    }

    setupError.textContent = "";
    showScreen(setupScreen);

}

// Reads the setup form. Returns true if everything is valid.
function readPlayerSetup() {

    let nameOne = nameOneInput.value.trim().toUpperCase();
    let nameTwo = nameTwoInput.value.trim().toUpperCase();

    // Use default names if the boxes are empty.
    if (nameOne === "") {
        nameOne = "PLAYER 1";
    }

    if (nameTwo === "") {
        nameTwo = "PLAYER 2";
    }

    // Players must be easy to tell apart.
    if (nameOne === nameTwo) {
        setupError.textContent = "Players must have different names.";
        return false;
    }

    if (symbolOneSelect.value === symbolTwoSelect.value) {
        setupError.textContent = "Players must choose different symbols.";
        return false;
    }

    players[0].name = nameOne;
    players[0].symbol = symbolOneSelect.value;
    players[1].name = nameTwo;
    players[1].symbol = symbolTwoSelect.value;

    setupError.textContent = "";

    // Keep player names and selected symbols for the next visit.
    players.forEach(function (player) {
        getPlayerProfile(player);
    });
    persistentData.lastPlayers = players.map(function (player) {
        return { name: player.name, symbol: player.symbol };
    });
    savePersistentData();

    return true;

}

// Shows the chosen names and symbols on the game screen.
function updatePlayerDisplay() {

    playerOneName.textContent = players[0].name;
    playerTwoName.textContent = players[1].name;

    playerOneCard.querySelector(".player-symbol").textContent = players[0].symbol;
    playerTwoCard.querySelector(".player-symbol").textContent = players[1].symbol;

    if (gameMode === "pvc") {
        gameModeLabel.textContent = "PLAYER VS COMPUTER";
    } else {
        gameModeLabel.textContent = "PLAYER VS PLAYER";
    }

}


// =========================================================
// STARTING AND RESETTING ROUNDS
// =========================================================

// Players take turns starting: round 1 = Player 1,
// round 2 = Player 2 (or the computer), round 3 = Player 1...
function getStartingPlayer() {

    if (firstPlayerSetting === 1 || firstPlayerSetting === 2) {
        return firstPlayerSetting;
    }

    if (roundNumber % 2 === 1) {
        return 1;
    }

    return 2;

}

function startGame() {

    if (readPlayerSetup() === false) {
        return;
    }

    // A brand new match: round 1, no streak, scores at zero.
    roundNumber = 1;
    winStreak = 0;
    scores = { player1: 0, player2: 0, draws: 0 };

    updatePlayerDisplay();
    resetBoard();
    showScreen(gameScreen);
    saveCurrentGame();

}

// Clears the board for a new round (same round number).
function resetBoard() {

    stopComputer();
    clearTimeout(resultTimer);

    board = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    gameOver = false;
    currentPlayer = getStartingPlayer();

    boardCells.forEach(function (cell) {
        cell.textContent = "";
        cell.removeAttribute("data-symbol");
        cell.classList.remove("win");
        cell.classList.remove("taken");
    });

    resultScreen.hidden = true;

    updateTurnDisplay();
    updateRoundInfo();
    updateScoreboard();
    updateControls();

    saveCurrentGame();

    if (gameMode === "pvc" && currentPlayer === 2) {
        computerTurn();
    }

}
// Starts the next round (the starting player changes).
function nextRound() {
    roundNumber = roundNumber + 1;
    resetBoard();
}


// =========================================================
// SCREEN TEXT (turn, round, streak)
// =========================================================

// Clearly shows whose turn it is.
function updateTurnDisplay() {

    const player = players[currentPlayer - 1];
    const turnBox = document.querySelector(".turn-indicator");

    turnBox.classList.remove("round-over");

    if (gameMode === "pvc" && currentPlayer === 2) {
        turnMessage.textContent = player.name + " IS THINKING...";
    } else {
        turnMessage.textContent = player.name + "'S TURN (" + player.symbol + ")";
    }

    if (currentPlayer === 1) {
        playerOneCard.classList.add("active-player");
        playerTwoCard.classList.remove("active-player");
        playerOneLabel.textContent = "YOUR TURN";
        playerTwoLabel.textContent = "WAITING";
    } else {
        playerTwoCard.classList.add("active-player");
        playerOneCard.classList.remove("active-player");
        playerOneLabel.textContent = "WAITING";
        playerTwoLabel.textContent = (gameMode === "pvc") ? "THINKING..." : "YOUR TURN";
    }

}
function updateRoundInfo() {

    let text = "ROUND " + roundNumber;

    if (gameMode === "pvc") {

        let style = "RANDOM";

        if (computerIsSmart() === true) {
            style = "SMART";
        }

        text = text + "  |  WIN STREAK: " + winStreak + "  |  COMPUTER: " + style;

    }

    roundInfo.textContent = text;

}


// =========================================================
// PLACING SYMBOLS
// =========================================================

function handleCellClick(index) {

    // Ignore clicks after the round has ended.
    if (gameOver === true) {
        return;
    }

    // Ignore clicks while it is the computer's turn.
    if (gameMode === "pvc" && currentPlayer === 2) {
        return;
    }

    // Prevent choosing an occupied cell.
    if (board[index] !== 0) {
        return;
    }

    makeMove(index);

}

function makeMove(index) {

    const cell = boardCells[index];

    // Save the move in the board array.
    board[index] = currentPlayer;

    // Show the chosen symbol and mark the cell as taken.
    cell.textContent = players[currentPlayer - 1].symbol;
    cell.classList.add("taken");

    // The CSS colours cells using data-symbol "X" (cyan) or "O" (red).
    // We use it only for colour, so each player keeps their own colour
    // even when they choose a different symbol such as a star.
    if (currentPlayer === 1) {
        cell.setAttribute("data-symbol", "X");
    } else {
        cell.setAttribute("data-symbol", "O");
    }

    // Did this move win the round?
    const winningLine = checkWinner();

    if (winningLine !== null) {
        endRound("win", winningLine);
        return;
    }

    // Is the board full with no winner?
    if (isBoardFull() === true) {
        endRound("draw", null);
        return;
    }

    // Otherwise it is the other player's turn.
    if (currentPlayer === 1) {
        currentPlayer = 2;
    } else {
        currentPlayer = 1;
    }

    updateTurnDisplay();
    saveCurrentGame();

    if (gameMode === "pvc" && currentPlayer === 2) {
        computerTurn();
    }

}

boardCells.forEach(function (cell) {
    cell.addEventListener("click", function () {
        handleCellClick(Number(cell.getAttribute("data-cell")));
    });
});


// =========================================================
// WIN AND DRAW CHECKING
// =========================================================

// Returns the winning line (for example [0, 1, 2]) or null.
function checkWinner() {

    for (let i = 0; i < winningLines.length; i++) {

        const line = winningLines[i];

        const first = board[line[0]];
        const second = board[line[1]];
        const third = board[line[2]];

        if (first !== 0 && first === second && second === third) {
            return line;
        }

    }

    return null;

}

// Returns true when all nine cells are taken.
function isBoardFull() {

    for (let i = 0; i < board.length; i++) {
        if (board[i] === 0) {
            return false;
        }
    }

    return true;

}

// Returns a list of the empty cell numbers.
function getEmptyCells() {

    const empty = [];

    for (let i = 0; i < board.length; i++) {
        if (board[i] === 0) {
            empty.push(i);
        }
    }

    return empty;

}

// =========================================================
// COMPUTER PLAYER (Player vs Computer)
// =========================================================

// The computer uses the heuristic only after the human player
// has built a long enough win streak. Before that, it is random.
function computerIsSmart() {

    if (winStreak >= streakNeeded[difficulty]) {
        return true;
    }

    return false;

}

// Strategy 1: RANDOM - pick any empty cell.
function randomMove() {

    const empty = getEmptyCells();
    const pick = Math.floor(Math.random() * empty.length);

    return empty[pick];

}

// Looks for a cell where the given player would complete three
// in a row. Returns the cell number, or -1 if there is none.
function findWinningMove(player) {

    for (let i = 0; i < board.length; i++) {

        if (board[i] === 0) {

            // Try the move, check for a win, then undo it.
            board[i] = player;
            const line = checkWinner();
            board[i] = 0;

            if (line !== null) {
                return i;
            }

        }

    }

    return -1;

}

// Strategy 2: HEURISTIC
//   1. Win if possible.
//   2. Block the human from winning.
//   3. Take the centre.
//   4. Take a corner.
//   5. Take any side cell.
function heuristicMove() {

    // 1. Complete our own three in a row (computer is player 2).
    let move = findWinningMove(2);
    if (move !== -1) {
        return move;
    }

    // 2. Block the human player (player 1).
    move = findWinningMove(1);
    if (move !== -1) {
        return move;
    }

    // 3. Centre cell.
    if (board[4] === 0) {
        return 4;
    }

    // 4. Corner cells.
    const corners = [0, 2, 6, 8];
    const freeCorners = [];

    for (let i = 0; i < corners.length; i++) {
        if (board[corners[i]] === 0) {
            freeCorners.push(corners[i]);
        }
    }

    if (freeCorners.length > 0) {
        return freeCorners[Math.floor(Math.random() * freeCorners.length)];
    }

    // 5. Only side cells are left.
    return randomMove();

}

// Chooses which strategy to use for this move.
function chooseComputerMove() {

    if (computerIsSmart() === true) {
        return heuristicMove();
    }

    return randomMove();

}

// The computer waits a moment so the game feels natural.
function computerTurn() {

    computerThinking = true;

    computerTimer = setTimeout(function () {

        computerThinking = false;

        if (gameOver === true) {
            return;
        }

        makeMove(chooseComputerMove());

    }, 600);

}

// Cancels a pending computer move (restart, home, etc.)
function stopComputer() {

    clearTimeout(computerTimer);
    computerThinking = false;

}


// =========================================================
// ENDING A ROUND
// =========================================================

// winnerNumber and forfeited are optional. Normal calls work unchanged.
function endRound(result, winningLine, winnerNumber, forfeited) {

    gameOver = true;
    stopComputer();

    if (winnerNumber === undefined) {
        winnerNumber = currentPlayer;
    }

    // Update lifetime statistics and history exactly once for this round.
    recordRoundResult(result, winnerNumber);

    let turnBanner = "";

    if (result === "win") {

        if (winningLine !== null && winningLine !== undefined) {
            for (let i = 0; i < winningLine.length; i++) {
                boardCells[winningLine[i]].classList.add("win");
            }
        }

        const winner = players[winnerNumber - 1];
        const loser = players[2 - winnerNumber];

        let reason = "Three " + winner.symbol + " in a row. Well played!";

        if (forfeited === true) {
            reason = loser.name + " forfeited the round.";
        }

        if (winnerNumber === 1) {
            scores.player1 = scores.player1 + 1;
            playerOneLabel.textContent = "WINNER";
            playerTwoLabel.textContent = "LOSER";
        } else {
            scores.player2 = scores.player2 + 1;
            playerOneLabel.textContent = "LOSER";
            playerTwoLabel.textContent = "WINNER";
        }

        if (gameMode === "pvc") {

            if (winnerNumber === 1) {

                winStreak = winStreak + 1;

                resultIcon.textContent = "🏆";
                resultTitle.textContent = "YOU WIN!";
                resultMessage.textContent = reason + " Win streak: " + winStreak + ".";

                if (winStreak === streakNeeded[difficulty] && winStreak > 0) {
                    resultMessage.textContent = resultMessage.textContent +
                        " The computer is now playing smart!";
                }

                turnBanner = "ROUND OVER - YOU WIN!";

            } else {

                winStreak = 0;

                resultIcon.textContent = "🤖";
                resultTitle.textContent = "YOU LOSE!";
                resultMessage.textContent = reason + " Your win streak is reset to 0.";

                turnBanner = "ROUND OVER - YOU LOSE!";

            }

        } else {

            resultIcon.textContent = "🏆";
            resultTitle.textContent = winner.name + " WINS!";
            resultMessage.textContent = reason;

            turnBanner = "ROUND OVER - " + winner.name + " WINS!";

        }

    } else {

        scores.draws = scores.draws + 1;
        playerOneLabel.textContent = "DRAW";
        playerTwoLabel.textContent = "DRAW";

        resultIcon.textContent = "🤝";
        resultTitle.textContent = "IT'S A DRAW!";
        resultMessage.textContent = "All nine cells are full and nobody won.";

        if (gameMode === "pvc") {
            resultMessage.textContent = resultMessage.textContent +
                " Your win streak stays at " + winStreak + ".";
        }

        turnBanner = "ROUND OVER - IT'S A DRAW!";

    }

    // Tell the players the round is over.
    turnMessage.textContent = turnBanner;
    document.querySelector(".turn-indicator").classList.add("round-over");
    playerOneCard.classList.remove("active-player");
    playerTwoCard.classList.remove("active-player");

    updateScoreboard();
    updateRoundInfo();
    updateControls();

    // Wait a moment so players can see the winning line.
    clearTimeout(resultTimer);
    resultTimer = setTimeout(function () {
        resultScreen.hidden = false;
    }, 800);

}


// =========================================================
// BUTTONS
// =========================================================

document.getElementById("start-game-button").addEventListener("click", startGame);

document.getElementById("setup-back-button").addEventListener("click", function () {
    showScreen(modeScreen);
});

// Restart = replay the current round from the beginning.
document.getElementById("restart-button").addEventListener("click", restartMatch);
document.getElementById("forfeit-button").addEventListener("click", forfeitRound);
document.getElementById("new-round-button").addEventListener("click", nextRound);

// VIEW STATISTICS: close the result popup and open player statistics.
document.getElementById("view-board-button").addEventListener("click", function () {

    // Close the result popup.
    resultScreen.hidden = true;

    // Select Player 1 from the match that just ended.
    statisticsPlayerSelect.value = getPlayerKey(players[0].name);

    // Refresh the statistics and match history.
    updateStatisticsDisplay();

    // Open the statistics window.
    statisticsModal.hidden = false;

});


// Play again = next round (the starting player alternates).
document.getElementById("play-again-button").addEventListener("click", nextRound);

function goHome() {
    stopComputer();
    clearTimeout(resultTimer);
    resultScreen.hidden = true;
    showScreen(homeScreen);
}

document.getElementById("home-button").addEventListener("click", goHome);
document.getElementById("game-home-button").addEventListener("click", goHome);
document.getElementById("mode-home-button").addEventListener("click", goHome);


// =========================================================
// SCOREBOARD AND CONTROLS
// =========================================================

function updateScoreboard() {

    scoreNameOne.textContent = players[0].name;
    scoreNameTwo.textContent = players[1].name;

    scoreOne.textContent = scores.player1;
    scoreTwo.textContent = scores.player2;
    scoreDraws.textContent = scores.draws;

}

// Forfeit only works during a round, New Round only after one.
function updateControls() {

    forfeitButton.disabled = gameOver;
    newRoundButton.disabled = !gameOver;

}


// =========================================================
// FORFEIT AND RESTART MATCH
// =========================================================

function forfeitRound() {

    if (gameOver === true) {
        return;
    }

    // Player vs Computer: the human (player 1) forfeits.
    // Player vs Player: the player whose turn it is forfeits.
    let forfeiter = currentPlayer;

    if (gameMode === "pvc") {
        forfeiter = 1;
    }

    const sure = confirm(players[forfeiter - 1].name + " will forfeit this round. Continue?");

    if (sure === false) {
        return;
    }

    const winner = (forfeiter === 1) ? 2 : 1;

    endRound("win", null, winner, true);

}

// Restart = a fresh match: scores, streak and round number reset.
function restartMatch() {

    const movesMade = board.some(function (value) {
        return value !== 0;
    });

    const somethingToLose =
        (scores.player1 + scores.player2 + scores.draws > 0) ||
        (gameOver === false && movesMade === true);

    if (somethingToLose === true) {

        const sure = confirm("Restart the match? Scores and round number will be reset.");

        if (sure === false) {
            return;
        }

    }

    roundNumber = 1;
    winStreak = 0;
    scores = { player1: 0, player2: 0, draws: 0 };

    resetBoard();

}


// =========================================================
// SETTINGS
// =========================================================

function updateSettingsDisplay() {

    settingDifficultyButtons.forEach(function (button) {

        const chosen = button.getAttribute("data-setting-difficulty") === difficulty;

        button.classList.toggle("selected", chosen);
        button.setAttribute("aria-pressed", chosen ? "true" : "false");

    });

    settingFirstButtons.forEach(function (button) {

        const chosen = button.getAttribute("data-setting-first") === String(firstPlayerSetting);

        button.classList.toggle("selected", chosen);
        button.setAttribute("aria-pressed", chosen ? "true" : "false");

    });

}

function openSettings() {
    updateSettingsDisplay();
    settingsModal.hidden = false;
}

function closeSettings() {
    settingsModal.hidden = true;
}

settingDifficultyButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        difficulty = button.getAttribute("data-setting-difficulty");
        updateSettingsDisplay();
        updateDifficultyDisplay();   // keeps the Player vs Computer popup in sync
        updateRoundInfo();
        persistentData.settings.difficulty = difficulty;
        savePersistentData();
    });
});

settingFirstButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const value = button.getAttribute("data-setting-first");
        firstPlayerSetting = (value === "alternate") ? "alternate" : Number(value);
        updateSettingsDisplay();
        persistentData.settings.firstPlayerSetting = firstPlayerSetting;
        savePersistentData();
    });
});

document.getElementById("settings-button").addEventListener("click", openSettings);
document.getElementById("game-settings-button").addEventListener("click", openSettings);
document.getElementById("close-settings-button").addEventListener("click", closeSettings);
document.getElementById("settings-done-button").addEventListener("click", closeSettings);

// Click the dark background or press Escape to close.
settingsModal.addEventListener("click", function (event) {
    if (event.target === settingsModal) {
        closeSettings();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && settingsModal.hidden === false) {
        closeSettings();
    }

    if (event.key === "Escape" && statisticsModal.hidden === false) {
        statisticsModal.hidden = true;
    }
});


// =========================================================
// STATISTICS SCREEN BUTTONS
// =========================================================

function openStatistics() {
    updateStatisticsDisplay();
    statisticsModal.hidden = false;
}

statisticsButton.addEventListener("click", openStatistics);

document.getElementById("close-statistics-button").addEventListener("click", function () {
    statisticsModal.hidden = true;
});

document.getElementById("statistics-done-button").addEventListener("click", function () {
    statisticsModal.hidden = true;
});

statisticsPlayerSelect.addEventListener("change", function () {
    updateStatisticsDisplay();
});

statisticsModal.addEventListener("click", function (event) {
    if (event.target === statisticsModal) {
        statisticsModal.hidden = true;
    }
});


// =========================================================
// 5. START THE GAME WHEN THE PAGE LOADS
// =========================================================

document.addEventListener("DOMContentLoaded", function () {

    // Restore saved settings before the player starts a new game.
    difficulty = persistentData.settings.difficulty;
    firstPlayerSetting = persistentData.settings.firstPlayerSetting;

    updateDifficultyDisplay();
    updateSettingsDisplay();

    // Restore the last-used player names and symbols in the setup form.
    if (persistentData.lastPlayers && persistentData.lastPlayers.length === 2) {
        nameOneInput.value = persistentData.lastPlayers[0].name || "";
        nameTwoInput.value = persistentData.lastPlayers[1].name || "";
        symbolOneSelect.value = persistentData.lastPlayers[0].symbol || "X";
        symbolTwoSelect.value = persistentData.lastPlayers[1].symbol || "O";
    }

    // Make sure the splash screen is the first screen.
    showScreen(splashScreen);

    // Start the loading animation. It will resume a saved game if one exists.
    startLoading();

});