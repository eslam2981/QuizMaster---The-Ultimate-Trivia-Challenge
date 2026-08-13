import { sounds } from "./sound.js";

export default class Question {  

  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;

    this.questionData = quiz.getCurrentQuestion();
    
    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);
    this.index = quiz.currentQuestionIndex;
    
    this.wrongAnswers = this.questionData.incorrect_answers.map((answer) => 
        this.decodeHtml(answer)
    );

    this.allAnswers = [this.correctAnswer, ...this.wrongAnswers];
    this.shuffleAnswers(); 

    this.answered = false; 
    this.timeRemaining = 30;
    this.timerInterval = null;
  }

  decodeHtml(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.documentElement.textContent;
  }

  shuffleAnswers() {
    for (let i = this.allAnswers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.allAnswers[i], this.allAnswers[j]] = [this.allAnswers[j], this.allAnswers[i]];
    }
  }


  displayQuestion() {
    const progress = ((this.index + 1) / this.quiz.numberOfQuestions) * 100;
    
    let answersHtml = "";
    for (let i = 0; i < this.allAnswers.length; i++) {
      answersHtml += `
        <button class="answer-btn" data-answer="${this.allAnswers[i]}">
          <span class="answer-key">${i + 1}</span>
          <span class="answer-text">${this.allAnswers[i]}</span>
        </button>
      `;
    }

    const questionHtml = `
      <div class="game-card question-card animate-in">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">Question ${this.index + 1}/${this.quiz.numberOfQuestions}</span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${progress}%"></div>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-bookmark"></i>
            <span>${this.category}</span>
          </div>
          <div class="stat-badge difficulty ${this.quiz.difficulty}">
            <i class="fa-solid fa-gauge-high"></i>
            <span>${this.quiz.difficulty}</span>
          </div>
          <div class="stat-badge timer">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value">${this.timeRemaining}</span>s
          </div>
        </div>

        <h2 class="question-text">${this.question}</h2>

        <div class="answers-grid">
          ${answersHtml}
        </div>

        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Score</div>
            <div class="score-item-value">${this.quiz.score}</div>
          </div>
        </div>
      </div>
    `;

    this.container.innerHTML = questionHtml;
    
    this.startTimer();
    this.addEventListeners();
  }


  startTimer() {
    const timerDisplay = this.container.querySelector(".timer-value");
    const timerBadge = this.container.querySelector(".stat-badge.timer");

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      timerDisplay.textContent = this.timeRemaining;

      if (this.timeRemaining <= 10) {
        timerBadge.classList.add("warning");
        if (this.timeRemaining > 0) {
            sounds.playTick();
        }
      }

      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }

  addEventListeners() {
    const answerButtons = this.container.querySelectorAll(".answer-btn");
    
    this.handleAnswerClick = (e) => {
      if (this.answered) return; 
      const choiceElement = e.currentTarget;
      this.checkAnswer(choiceElement);
    };

    answerButtons.forEach((btn) => {
      btn.addEventListener("click", this.handleAnswerClick);
    });
  }


  checkAnswer(choiceElement) {
    this.answered = true;
    this.stopTimer(); 

    const selectedAnswer = choiceElement.dataset.answer;
    
    if (selectedAnswer === this.correctAnswer) {
      choiceElement.classList.add("correct");
      this.quiz.incrementScore(); 
      sounds.playCorrect(); 
      
      const scoreDisplay = this.container.querySelector(".score-item-value");
      if (scoreDisplay) scoreDisplay.textContent = this.quiz.score;
      
    } else {
      choiceElement.classList.add("wrong");
      this.highlightCorrectAnswer();
      sounds.playWrong(); 
    }

    const answerButtons = this.container.querySelectorAll(".answer-btn");
    answerButtons.forEach(btn => {
        if(btn !== choiceElement && btn.dataset.answer !== this.correctAnswer) {
            btn.classList.add("disabled");
        }
    });

    this.animateQuestion(1500); 
  }

  handleTimeUp() {
    this.answered = true;
    this.highlightCorrectAnswer();
    sounds.playWrong(); 
    
    const answerButtons = this.container.querySelectorAll(".answer-btn");
    answerButtons.forEach(btn => btn.classList.add("disabled"));

    this.animateQuestion(1500);
  }

  stopTimer() {
    clearInterval(this.timerInterval);
  }

  highlightCorrectAnswer() {
    const answerButtons = this.container.querySelectorAll(".answer-btn");
    answerButtons.forEach((btn) => {
      if (btn.dataset.answer === this.correctAnswer) {
        btn.classList.add("correct-reveal");
      }
    });
  }


  animateQuestion(duration) {
    setTimeout(() => {
      const card = this.container.querySelector(".question-card");
      if (card) {
        card.classList.add("exit");
      }
      
      setTimeout(() => {
        this.getNextQuestion();
      }, 500); 

    }, duration);
  }

  getNextQuestion() {
    if (this.quiz.nextQuestion()) {
      const nextQ = new Question(this.quiz, this.container, this.onQuizEnd);
      nextQ.displayQuestion();
    } else {
      this.quiz.endQuiz();
    }
  }
}
