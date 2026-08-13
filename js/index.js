import Quiz from "./quiz.js";
import Question from "./question.js";

let currentQuiz = null;

const playerName = document.querySelector("#playerName");
const questionsNumber = document.querySelector("#questionsNumber");
const questionError = document.querySelector(".quest-error");
const playerError = document.querySelector(".player-error");
const startQuiz = document.querySelector("#startQuiz");
const questionsContainer = document.querySelector(".questions-container");
const form = document.querySelector("#quizOptions");
const generalError = document.querySelector(".general-error");

function validateName() {
    const playerNameRegex = /^[A-Za-z0-9_]{3,15}$/;
    if (playerNameRegex.test(playerName.value)) {
        playerError.classList.add("d-none"); 
        return true;
    } else {
        playerError.classList.remove("d-none");
        return false;
    }
}

function validateNumber() {
    const numberRegex = /^(?:[1-9]|[1-4][0-9]|50)$/;
    if (numberRegex.test(questionsNumber.value)) {
        questionError.classList.add("d-none"); 
        return true;
    } else {
        questionError.classList.remove("d-none");
        return false;
    }
}

playerName.addEventListener("input", validateName);
questionsNumber.addEventListener("input", validateNumber);

let errorTimeout = null;

startQuiz.addEventListener("click", async function () {
    const isNameValid = validateName();
    const isNumberValid = validateNumber();

    if (isNameValid && isNumberValid) {
        generalError.classList.add("d-none");
        const categoryMenu = document.querySelector("#categoryMenu").value;
        const difficultyOptions = document.querySelector("#difficultyOptions").value;
        
        form.classList.add("d-none");
        showLoading();
        
        currentQuiz = new Quiz(playerName.value, questionsNumber.value, categoryMenu, difficultyOptions);
        
        try {
            await currentQuiz.getQuestions();
         

            hideLoading();
            
  
            const firstQuestion = new Question(currentQuiz, questionsContainer, resetToStart);
            firstQuestion.displayQuestion();

        } catch (error) {
            hideLoading();
            showError("An error occurred while fetching the questions. Please try again.");
        }
    } else {
        
        let errorMessage = "";
        if (!isNameValid) errorMessage = "Invalid player name (3-15 chars)";
        if (!isNumberValid) {
            if (errorMessage === "") errorMessage = "Maximum 50 questions allowed.";
            else errorMessage += " & Max 50 questions allowed.";
        }
        
 
        const errorSpan = generalError.querySelector(".error");
        if (errorSpan) errorSpan.textContent = errorMessage;
        
       
        generalError.classList.remove("d-none");
        
       
        if (errorTimeout) clearTimeout(errorTimeout);
        errorTimeout = setTimeout(() => {
            generalError.classList.add("d-none");
        }, 3000);
    }
});

function showLoading() {
    questionsContainer.innerHTML = `
       <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
    `;
}

function hideLoading() {
    questionsContainer.innerHTML = "";
}

function showError(message) {
    questionsContainer.innerHTML = `
        <div class="error-container">
            <p><i class="fa-solid fa-triangle-exclamation"></i> ${message}</p>
            <button class="btn-play" onclick="resetToStart()">Try Again</button>
        </div>
    `;
}

window.resetToStart = function() {
    questionsContainer.innerHTML = "";
    
    document.querySelector("#quizOptions").classList.remove("d-none");
    playerName.value = "";
    questionsNumber.value = "10";
    
    playerError.classList.add("d-none");
    questionError.classList.add("d-none");
};
