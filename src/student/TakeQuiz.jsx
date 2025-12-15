import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import '../styles/TakeQuiz.css'

const TakeQuiz = () => {
  const navigate = useNavigate()
  const { quizId } = useParams()
  const location = useLocation()
  const quiz = location.state?.quiz

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [timeLeft, setTimeLeft] = useState(quiz?.duration * 60 || 1800)
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  // Sample questions
  const [questions] = useState([
    {
      id: 1,
      question: 'What is the powerhouse of the cell?',
      options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Chloroplast'],
      correct: 1
    },
    {
      id: 2,
      question: 'Which organelle is responsible for photosynthesis?',
      options: ['Mitochondria', 'Chloroplast', 'Golgi apparatus', 'Endoplasmic reticulum'],
      correct: 1
    },
    {
      id: 3,
      question: 'What is the basic unit of life?',
      options: ['Atom', 'Molecule', 'Cell', 'Tissue'],
      correct: 2
    },
    {
      id: 4,
      question: 'How many chromosomes do humans have?',
      options: ['23', '46', '48', '52'],
      correct: 1
    },
    {
      id: 5,
      question: 'What is the pH of neutral water?',
      options: ['5', '6', '7', '8'],
      correct: 2
    }
  ])

  // Timer effect
  useEffect(() => {
    if (quizSubmitted) return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmitQuiz()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [quizSubmitted])

  const handleAnswerSelect = (optionIndex) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: optionIndex
    }))
  }

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSubmitQuiz = () => {
    // Calculate score
    let correctCount = 0
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correct) {
        correctCount++
      }
    })

    const percentage = Math.round((correctCount / questions.length) * 100)
    setScore(percentage)
    setQuizSubmitted(true)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (!quiz) {
    return <div className="error-container">Quiz not found</div>
  }

  if (quizSubmitted) {
    return (
      <div className="quiz-result-container">
        <div className="result-card">
          <div className="result-icon">🎉</div>
          <h2>Quiz Completed!</h2>
          <p>Quiz: {quiz.title}</p>
          
          <div className="score-display">
            <div className="large-score">{score}%</div>
            <p className="score-label">Your Score</p>
          </div>

          <div className="result-details">
            <div className="detail">
              <span className="label">Total Questions:</span>
              <span className="value">{questions.length}</span>
            </div>
            <div className="detail">
              <span className="label">Correct Answers:</span>
              <span className="value">{Object.entries(answers).filter(([idx, ans]) => ans === questions[parseInt(idx)].correct).length}</span>
            </div>
            <div className="detail">
              <span className="label">Time Taken:</span>
              <span className="value">{formatTime(quiz.duration * 60 - timeLeft)}</span>
            </div>
          </div>

          <div className="result-message">
            {score >= 70 ? (
              <p className="success">✅ Congratulations! You passed the quiz!</p>
            ) : (
              <p className="failed">❌ You need to score more than 70% to pass. Try again!</p>
            )}
          </div>

          <div className="result-actions">
            <button 
              className="btn-back"
              onClick={() => navigate('/student/dashboard')}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const isAnswered = answers[currentQuestionIndex] !== undefined
  const totalQuestions = questions.length

  return (
    <div className="take-quiz-container">
      {/* Header */}
      <header className="quiz-header">
        <div className="quiz-info">
          <h2>{quiz.title}</h2>
        </div>
        <div className="timer" style={{ color: timeLeft < 60 ? '#ff6b6b' : '#667eea' }}>
          <span>⏱️ {formatTime(timeLeft)}</span>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="progress-container">
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
          ></div>
        </div>
        <p className="progress-text">Question {currentQuestionIndex + 1} of {totalQuestions}</p>
      </div>

      {/* Question Section */}
      <div className="quiz-content">
        <div className="question-card">
          <h3>{currentQuestion.question}</h3>

          <div className="options">
            {currentQuestion.options.map((option, idx) => (
              <button
                key={idx}
                className={`option ${answers[currentQuestionIndex] === idx ? 'selected' : ''}`}
                onClick={() => handleAnswerSelect(idx)}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="option-text">{option}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="quiz-navigation">
          <button 
            className="btn-nav"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            ← Previous
          </button>

          <div className="question-indicators">
            {questions.map((_, idx) => (
              <button
                key={idx}
                className={`indicator ${idx === currentQuestionIndex ? 'active' : ''} ${answers[idx] !== undefined ? 'answered' : ''}`}
                onClick={() => setCurrentQuestionIndex(idx)}
                title={`Question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {currentQuestionIndex === totalQuestions - 1 ? (
            <button 
              className="btn-submit"
              onClick={handleSubmitQuiz}
            >
              Submit Quiz
            </button>
          ) : (
            <button 
              className="btn-nav"
              onClick={handleNext}
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default TakeQuiz
