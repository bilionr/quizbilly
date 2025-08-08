import React, { useState, useEffect, useCallback } from 'react'; // Added useCallback
import Papa from 'papaparse';
import './App.css';
import quizDataCsv from './quizData.csv?raw';

// Utility function to shuffle an array
const shuffleArray = (array) => {
  let currentIndex = array.length, randomIndex;
  // While there remain elements to shuffle.
  while (currentIndex !== 0) {
    // Pick a remaining element.
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }
  return array;
};

function App() {
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnswerCardFlipped, setIsAnswerCardFlipped] = useState(false); // State for answer card flip

  // Function to move to the next question (and handle looping/randomization)
  const goToNextQuestion = useCallback(() => {
    setIsAnswerCardFlipped(false); // Unflip answer card when moving to next question
    setCurrentQuestionIndex((prevIndex) => (prevIndex + 1) % quizQuestions.length);
  }, [quizQuestions.length]);

  // Function to toggle the answer card flip state
  const toggleAnswerCardFlip = useCallback(() => {
    setIsAnswerCardFlipped((prev) => !prev);
  }, []);
  // Effect to load and parse the CSV data when the component mounts
  useEffect(() => {
    setIsLoading(true);

    Papa.parse(quizDataCsv, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        console.log("PapaParse raw results.data:", results.data);

        const validQuestions = results.data.filter(row =>
          row.Chinese && row.Chinese.trim() &&
          row.English && row.English.trim()
        );

        // --- THE KEY FIX IS HERE ---
        // 1. Shuffle the questions.
        const shuffledQuestions = shuffleArray(validQuestions);
        // 2. Set the state with the SHUFFLED questions.
        setQuizQuestions(shuffledQuestions);
        // 3. Start at index 0 of the newly shuffled array.
        setCurrentQuestionIndex(0); // Ensure starting at the first question of the *shuffled* set.
        // --- End of Key Fix ---

        setIsLoading(false);
      },
      error: (error) => {
        console.error("Error parsing CSV:", error);
        setIsLoading(false);
      }
    });
  }, []);

  // --- Keyboard Input Interception ---
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Prevent default browser behavior for spacebar (e.g., scrolling)
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
      }

      if (event.key === 'Enter') {
        goToNextQuestion();
      } else if (event.key === ' ') { // Spacebar
        toggleAnswerCardFlip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Cleanup: Remove event listener when component unmounts
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [goToNextQuestion, toggleAnswerCardFlip]); // Dependencies for useCallback functions
  // --- UI Loading/Error States ---
  if (isLoading) {
    return (
      <div className="App">
        <header className="App-header">
          <p>Loading quiz questions...</p>
        </header>
      </div>
    );
  }

  if (quizQuestions.length === 0) {
    return (
      <div className="App">
        <header className="App-header">
          <p>No quiz questions available. Please check your quizData.csv file.</p>
          <p>Debug: CSV content length: {quizDataCsv ? quizDataCsv.length : 'undefined'}</p>
        </header>
      </div>
    );
  }

  const currentQuestion = quizQuestions[currentQuestionIndex];

  return (
    <div className="App">
      <header className="App-header">
        <h1>Simple Quiz App</h1>

        {/* Card 1: Question Card (Click or Enter to go to next question) */}
        <div className="quiz-card question-card" onClick={goToNextQuestion}>
          <div className="card-inner">
            <div className="card-front">
              <p className="question-text">{currentQuestion.Chinese}</p>
            </div>
            {/* The back of the question card is not used in this interaction */}
            <div className="card-back">
              <p className="question-text">Tap or Enter for next question<br/>Enter to Next Question</p>
            </div>
          </div>
        </div>

        {/* Card 2: Answer Card (Click or Space to reveal/hide answer) */}
        <div className={`quiz-card answer-card ${isAnswerCardFlipped ? 'flipped' : ''}`} onClick={toggleAnswerCardFlip}>
          <div className="card-inner">
            <div className="card-front">
              <p className="answer-placeholder">Tap or Space to reveal answer<br/>Enter to Next Question</p>
            </div>
            <div className="card-back">
              <p className="answer-text">{currentQuestion.Pinyin}<br/>Answer: {currentQuestion.English}</p>
              <p className="click-to-hide">Tap or Space to hide answer<br/>Enter to Next Question
              </p>
            </div>
          </div>
        </div>

        <p style={{ marginTop: '20px', fontSize: '0.8em', opacity: 0.7 }}>
          Question {currentQuestionIndex + 1} of {quizQuestions.length}
        </p>
      </header>
    </div>
  );
}

export default App;