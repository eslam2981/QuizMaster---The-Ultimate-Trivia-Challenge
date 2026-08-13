export default class Quiz {
  constructor(playerName, numberOfQuestions, category, difficulty) {
    this.playerName = playerName;
    this.numberOfQuestions = numberOfQuestions;
    this.category = category;
    this.difficulty = difficulty;

    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }

  buildApiUrl() {
    let url = `https://opentdb.com/api.php?amount=${this.numberOfQuestions}`;
    if (this.category !== "") {
      url += `&category=${this.category}`;
    }
    if (this.difficulty !== "") {
      url += `&difficulty=${this.difficulty}`;
    }
    return url;
  }

  async getQuestions() {
    try {
      const url = this.buildApiUrl();
      const response = await fetch(url);
      const data = await response.json();

      if (data.response_code === 0) {
        this.questions = data.results; 
        return this.questions; 
      } else {
         throw new Error("Sorry, we couldn't fetch the questions from the server.");
      }
    } catch (error) {
      throw error; 
    }
  }

  getCurrentQuestion() {
    return this.questions[this.currentQuestionIndex];
  }

  incrementScore() {
    this.score += 10;
  }

  nextQuestion() {
    this.currentQuestionIndex++;
    return this.currentQuestionIndex < this.questions.length;
  }

  getScorePercentage() {
    const maxScore = this.numberOfQuestions * 10;
    return Math.round((this.score / maxScore) * 100);
  }

  saveHighScore() {
    const highScores = this.getHighScores();
    const newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions * 10,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty || "Any",
      date: new Date().toLocaleDateString()
    };
    
    highScores.push(newScore);
    highScores.sort((a, b) => b.percentage - a.percentage);
    
    highScores.splice(10);
    
    localStorage.setItem("quizHighScores", JSON.stringify(highScores));
  }

  getHighScores() {
    try {
      const saved = localStorage.getItem("quizHighScores");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  isHighScore() {
    const highScores = this.getHighScores();
    const currentPercentage = this.getScorePercentage();
    
    if (highScores.length < 10) return true;
    return currentPercentage > highScores[highScores.length - 1].percentage;
  }

  endQuiz() {
    const percentage = this.getScorePercentage();
    const isHigh = this.isHighScore();
    
    if (isHigh) {
      this.saveHighScore();
    }
    
    const highScores = this.getHighScores();
    
    let leaderboardHtml = "";
    const medals = ["gold", "silver", "bronze"];
    
    highScores.forEach((scoreObj, index) => {
      const medalClass = index < 3 ? medals[index] : "";
      leaderboardHtml += `
        <li class="leaderboard-item ${medalClass}">
          <span class="leaderboard-rank">#${index + 1}</span>
          <span class="leaderboard-name">${scoreObj.name}</span>
          <span class="leaderboard-score">${scoreObj.percentage}%</span>
        </li>
      `;
    });

    const newRecordBadge = isHigh 
      ? `<div class="new-record-badge"><i class="fa-solid fa-star"></i> New High Score!</div>` 
      : "";

    const resultsHtml = `
      <div class="game-card results-card animate-in">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score} / ${this.numberOfQuestions * 10}</p>
        <p class="results-percentage">${percentage}% Accuracy</p>
        
        ${newRecordBadge}
        
        <div class="leaderboard">
          <h4 class="leaderboard-title">
            <i class="fa-solid fa-trophy"></i> Leaderboard
          </h4>
          <ul class="leaderboard-list">
            ${leaderboardHtml}
          </ul>
        </div>
        
        <div class="action-buttons">
          <button class="btn-restart" onclick="resetToStart()">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </div>
    `;

    document.querySelector(".questions-container").innerHTML = resultsHtml;
  }
}
