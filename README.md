# 🎮 Tic-Tac-Toe Game

## About the Project

Tic-Tac-Toe is a browser-based game developed collaboratively using HTML, CSS, and JavaScript.

The project features a retro synthwave and neon arcade-inspired interface, offering players an interactive gaming experience with two available game modes: Player vs Player and Player vs Computer.

The game includes computer difficulty levels, player statistics, match history, and game progress management.

## Objectives

- Develop an interactive 3×3 Tic-Tac-Toe game board.
- Allow two players to compete against each other.
- Implement a Player vs Computer game mode.
- Apply game logic to detect winning combinations and draw conditions.
- Implement computer decision-making using random and strategic moves.
- Track player performance and game statistics.
- Store player records and game data using browser local storage.
- Provide an engaging and responsive user interface.

## Technologies Used

- **HTML5** – Structure and content of the game.
- **CSS3** – Styling, layout, animations, and responsive design.
- **JavaScript** – Game logic, interactivity, and data management.
- **Git** – Version control and collaborative development.
- **GitHub** – Repository hosting and team collaboration.
- **Browser Local Storage** – Saving player statistics and game data.

## Features

### 1. Game Modes

- **Player vs Player:** Two players take turns playing on the same device.
- **Player vs Computer:** A player competes against a computer opponent.

### 2. Game Logic

- Interactive 3×3 game board.
- Automatic player turn management.
- Win detection across rows, columns, and diagonals.
- Draw detection when all nine cells are occupied without a winner.
- Prevention of selecting already occupied cells.

### 3. Computer Opponent

- Random move selection.
- Strategic move selection to win or block the opponent.
- Different difficulty levels: Easy, Medium, and Hard.

### 4. Game Management

- Start a new game.
- Restart a match.
- Play another round.
- Forfeit an ongoing round.
- Display game results, including wins, losses, and draws.

### 5. Statistics and Data Persistence

- Track individual player wins, losses, and draws.
- Display player statistics.
- Maintain consecutive win records.
- Store match history.
- Save player records and settings using browser Local Storage.
- Restore saved game progress when available.

### 6. User Interface

- Retro synthwave and neon arcade-inspired design.
- Interactive buttons and game screens.
- Game result popups.
- Settings and statistics panels.
- Responsive layout for different screen sizes.

## Project Structure

```text
tic-tac-toe-game/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   └── script.js
│
├── assets/
│   └── images/
│
├── README.md
│
└── .gitignore
```

## How to Run the Project

1. Clone the repository:

   bash
   git clone <repository-url>
   

2. Navigate to the project directory:

   bash
   cd tic-tac-toe-game
   

3. Open the project folder in Visual Studio Code.

4. Open `index.html` in your browser.

   Alternatively, use the **Live Server** extension in Visual Studio Code to run the project locally.

## Data Storage

The game uses the browser's **Local Storage** to save player statistics, match history, settings, and available saved game progress.

Saved data is stored locally in the browser and is not automatically synchronised between different devices or browsers.

## Contributors

This project was developed collaboratively by:

- Elaine Buyeke
- Fardosa Hmed

## Version Control and Collaboration

Git and GitHub are used to manage the project's source code and support collaborative development.

The project uses version control to track changes, manage branches, and integrate contributions from both developers.

## License

To be determined.