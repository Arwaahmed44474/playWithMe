/**
 * ============================================
 * QUESTION CLASS
 * ============================================
 * 
 * This class handles displaying and interacting with a single question.
 * 
 * PROPERTIES TO CREATE:
 * - quiz (Quiz) - Reference to the Quiz instance
 * - container (HTMLElement) - DOM element to render into
 * - onQuizEnd (Function) - Callback when quiz ends
 * - questionData (object) - Current question from quiz.getCurrentQuestion()
 * - index (number) - Current question index
 * - question (string) - The decoded question text
 * - correctAnswer (string) - The decoded correct answer
 * - category (string) - The decoded category name
 * - wrongAnswers (array) - Decoded incorrect answers
 * - allAnswers (array) - Shuffled array of all answers
 * - answered (boolean) - Has user answered? Starts false
 * - timerInterval (number) - The setInterval ID
 * - timeRemaining (number) - Seconds left, starts at 30 seconds
 * 
 * METHODS TO IMPLEMENT:
 * - constructor(quiz, container, onQuizEnd)
 * - decodeHtml(html) - Decode HTML entities like &amp;
 * - shuffleAnswers() - Shuffle answers randomly
 * - getProgress() - Calculate progress percentage
 * - displayQuestion() - Render the question HTML
 * - addEventListeners() - Add click handlers to answers
 * - removeEventListeners() - Cleanup handlers
 * - startTimer() - Start countdown
 * - stopTimer() - Stop countdown
 * - handleTimeUp() - When timer reaches 0
 * - checkAnswer(choiceElement) - Check if answer is correct
 * - highlightCorrectAnswer() - Show correct answer
 * - getNextQuestion() - Load next or show results
 * - animateQuestion(duration) - Transition to next
 * 
 * HTML ENTITIES:
 * The API returns text with HTML entities like:
 * - &amp; should become &
 * - &quot; should become "
 * - &#039; should become '
 * 
 * Use this trick to decode:
 * const doc = new DOMParser().parseFromString(html, 'text/html');
 * return doc.documentElement.textContent;
 * 
 * SHUFFLE ALGORITHM (Fisher-Yates):
 * for (let i = array.length - 1; i > 0; i--) {
 *   const j = Math.floor(Math.random() * (i + 1));
 *   [array[i], array[j]] = [array[j], array[i]];
 * }
 */




export default class Question {
  
  // TODO: Create constructor(quiz, container, onQuizEnd)
  // 1. Store the three parameters
  // 2. Get question data: this.questionData = quiz.getCurrentQuestion()
  // 3. Store index: this.index = quiz.currentQuestionIndex
  // 4. Decode and store: question, correctAnswer, category
  // 5. Decode wrong answers (use .map())
  // 6. Shuffle all answers
  // 7. Initialize: answered = false, timerInterval = null, timeRemaining
  
  constructor(quiz, container,onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;

    // get ques from currentQuiz(quiz)
    this.questionData = quiz.getCurrentQuestion();
    this.question = this.decodeHTML(this.questionData.question);
    this.category = this.decodeHTML(this.questionData.category);
    this.correctAnswer = this.decodeHTML(this.questionData.correct_answer);
    this.wrongAnswers = this.questionData.incorrect_answers.map((incorrectAns) => { 
      return this.decodeHTML(incorrectAns);
    });
    this.allAnswers = this.shuffleAnswers();;
    this.index = quiz.currentQuestionIndex;


    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;
  }
  // TODO: Create decodeHtml(html) method
  // Use DOMParser to decode HTML entities
  decodeHTML(html) {
    /*
    Put the encoded text inside the textarea.
    The browser automatically decodes HTML entities
    */ 
    // const txt = document.createElement("textarea");
    // txt.innerHTML = html;
    // return txt.value;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.documentElement.textContent;
  }
  
  // TODO: Create shuffleAnswers() method
  // 1. Combine wrongAnswers and correctAnswer into one array
  // 2. Shuffle using Fisher-Yates algorithm
  // 3. Return shuffled array
  shuffleAnswers() {
    // return this.allAnswers.sort(() => Math.random() - 0.5);
    let arr = [this.correctAnswer, ...this.wrongAnswers]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  
  // TODO: Create getProgress() method
  // Calculate: ((index + 1) / quiz.numberOfQuestions) * 100
  // Round to whole number
  getProgress() {
    return Math.round(((this.index + 1) / this.quiz.questions.length) * 100);
  }
  
  // TODO: Create displayQuestion() method
  // 1. Create HTML string for the question card
  //    (See index.html for the structure to use)
  // 2. Use template literals with ${} for dynamic data
  // 3. Set this.container.innerHTML = yourHTML
  // 4. Call this.addEventListeners()
  // 5. Call this.startTimer()
  displayQuestion() {
    let queBox = `<div class="game-card question-card">
      
      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
          <span class="xp-value">Question ${this.index +1}/${this.quiz.numberOfQuestions}</span>
        </div>
        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${this.getProgress()}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">
          <i class="fa-solid fa-bookmark"></i>
          <span>${this.category}</span>
        </div>
        <div class="stat-badge difficulty easy">
          <i class="fa-solid fa-face-smile"></i>
          <span>${this.quiz.difficulty}</span>
        </div>
        <div class="stat-badge timer ">
          <i class="fa-solid fa-stopwatch"></i>
          <span class="timer-value">${this.timeRemaining || 15}</span>s
        </div>
        <div class="stat-badge counter">
          <i class="fa-solid fa-gamepad"></i>
          <span>1/${this.quiz.numberOfQuestions}</span>
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">
        <button class="answer-btn" data-answer="${this.allAnswers[0]}">
          <span class="answer-key">1</span>
          <span class="answer-text">${this.allAnswers[0]}</span>
        </button>
        <button class="answer-btn" data-answer="${this.allAnswers[1]}">
          <span class="answer-key">2</span>
          <span class="answer-text">${this.allAnswers[1]}</span>
        </button>
        <button class="answer-btn" data-answer="${this.allAnswers[2]}">
          <span class="answer-key">3</span>
          <span class="answer-text">${this.allAnswers[2]}</span>
        </button>
        <button class="answer-btn" data-answer="${this.allAnswers[3]}">
          <span class="answer-key">4</span>
          <span class="answer-text">${this.allAnswers[3]}</span>
        </button>
      </div>

      <p class="keyboard-hint">
        <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
      </p>

      <div class="time-up-message hidden">
        <i class="fa-solid fa-clock"></i> TIME'S UP!
      </div>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${this.quiz.score}</div>
        </div>
      </div>
    </div>`;

    this.container.innerHTML = queBox;

    this.addEventListeners();

    this.startTimer();
  }
  
  // TODO: Create addEventListeners() method
  // 1. Get all answer buttons: document.querySelectorAll('.answer-btn')
  // 2. Add click event to each: call this.checkAnswer(button)
  // 3. Add keyboard support: listen for keys 1-4
  //    Valid keys are: ['1', '2', '3', '4']
  addEventListeners() {
    const buttonsAns = [...document.querySelectorAll('.answer-btn')];

    console.log(this)
    // use arrow functions >> so this refer to the obj
    buttonsAns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.checkAnswer(btn);
        console.log(this)
      });
    });

    document.addEventListener('keydown', (e) => { 
      if (e.key >= 1 && e.key <= 4) {
        // find not filter as filter return arr even it is one ele
        let answerNum = buttonsAns.find((btn) => { 
          return btn.firstElementChild.innerHTML == e.key
        });
      this.checkAnswer(answerNum);
        console.log(e.key);
      }
    });
  }
  
  // TODO: Create removeEventListeners() method
  // Remove any keyboard listeners you added
  removeEventListeners() {
    document.removeEventListener('keydown', (e) => { 
      if (e.key >= 1 && e.key <= 4) {
        // find not filter as filter return arr even it is one ele
        let answerNum = buttonsAns.find((btn) => { 
          return btn.firstElementChild.innerHTML == e.key
        });
      this.checkAnswer(answerNum);
        console.log(e.key);
      }
    });
  }
  
  // TODO: Create startTimer() method
  // 1. Get timer display element
  // 2. Use setInterval to run every 1000ms (1 second)
  // 3. Decrement timeRemaining
  // 4. Update the display
  // 5. If timeRemaining <= 10 seconds, add 'warning' class
  // 6. If timeRemaining <= 0, call stopTimer() and handleTimeUp()
  startTimer() {
    const timer = document.querySelector('.timer-value');
    this.timeRemaining = timer.innerHTML;

    // every 1s >> execuete time function
    this.timerInterval = setInterval(() => {
      this.timeRemaining -= 1;
      timer.innerHTML = this.timeRemaining;

      if (this.timeRemaining <= 10) {
        document.querySelector('.timer').classList.add('warning')
      }
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);

  }
  
  // TODO: Create stopTimer() method
  // Use clearInterval(this.timerInterval)
  stopTimer() {
    clearInterval(this.timerInterval)
  }
  
  
  // TODO: Create handleTimeUp() method
  // 1. Set answered = true
  // 2. Call removeEventListeners()
  // 3. Show correct answer (add 'correct' class)
  // 4. Show "TIME'S UP!" message
  // 5. Call animateQuestion() after a delay
  handleTimeUp() {
    this.answered = true;
    this.removeEventListeners();

    this.highlightCorrectAnswer();

    document.querySelector('.time-up-message').classList.remove('hidden');

    this.animateQuestion(500);
  }
  
  // TODO: Create checkAnswer(choiceElement) method
  // 1. If already answered, return early
  // 2. Set answered = true
  // 3. Stop the timer
  // 4. Get selected answer from data-answer attribute
  // 5. Compare with correctAnswer (case insensitive)
  // 6. If correct: add 'correct' class, call quiz.incrementScore()
  // 7. If wrong: add 'wrong' class, call highlightCorrectAnswer()
  // 8. Disable other buttons (add 'disabled' class)
  // 9. Call animateQuestion()
  checkAnswer(choiceElement) {
    //cheack user cant answer twoise
    if (this.answered) return;
    this.answered = true;

    this.stopTimer();

    if (choiceElement.dataset.answer.toLocaleLowerCase() == this.correctAnswer.toLocaleLowerCase()) {
      console.log('correct');
      choiceElement.classList.add('correct');
      this.quiz.incrementScore();

    } else {
      console.log('Incorrect');
      choiceElement.classList.add('wrong');
      this.highlightCorrectAnswer();
    }

    document.querySelectorAll(".answer-btn").forEach(btn => {
        btn.classList.add("disabled");
    });
    this.animateQuestion(500);
  }
  
  // TODO: Create highlightCorrectAnswer() method
  // Find the button with correct answer and add 'correct-reveal' class
  highlightCorrectAnswer() {
    const buttonsAns = [...document.querySelectorAll('.answer-btn')];

    let correctBtn = buttonsAns.find( (btn) => {
      return btn.dataset.answer.toLocaleLowerCase() == this.correctAnswer.toLocaleLowerCase();
    })
    correctBtn.classList.add('correct-reveal');
  }
  
  // TODO: Create getNextQuestion() method
  // 1. Call quiz.nextQuestion()
  // 2. If returns true: create new Question and display it
  // 3. If returns false: show results using quiz.endQuiz()
  //    Also add click listener to Play Again button
  getNextQuestion() {
    if (this.quiz.nextQuestion()) {
      let nQues = new Question(this.quiz, this.container,this.onQuizEnd);
      nQues.displayQuestion();
    } else {
      this.container.innerHTML = this.quiz.endQuiz();
      document.querySelector('.btn-restart').addEventListener('click', () => { 
        this.onQuizEnd();
      });
    }
  }
  
  // TODO: Create animateQuestion(duration) method
  // 1. Wait for 1500ms (transition delay)
  // 2. Add 'exit' class to question card
  // 3. Wait for duration
  // 4. Call getNextQuestion()

  animateQuestion(duration) {
    // use arrw function here to save this ref
    setTimeout(() => {
      document.querySelector('.question-card').classList.add('exit');

      setTimeout(() => {
          this.getNextQuestion();
      }, duration);

    }, 1500);
  }




}
