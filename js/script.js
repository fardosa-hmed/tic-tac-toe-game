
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
    screens.forEach(function(screen) {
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

    const loadingInterval = setInterval(function() {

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
            setTimeout(function() {

                showScreen(homeScreen);

            }, 500);

        }

    }, loadingSpeed);

}


/* =========================================================
   4. HOME SCREEN - PLAY BUTTON
   ========================================================= */

startButton.addEventListener("click", function() {

    // Show the transition screen.
    showScreen(transitionScreen);

    // After the transition, show game mode selection.
    setTimeout(function() {

        showScreen(modeScreen);

    }, 2200);

});


/* =========================================================
   5. START THE GAME WHEN THE PAGE LOADS
   ========================================================= */

document.addEventListener("DOMContentLoaded", function() {

    // Make sure the splash screen is the first screen.
    showScreen(splashScreen);

    // Start the loading animation.
    startLoading();

});
