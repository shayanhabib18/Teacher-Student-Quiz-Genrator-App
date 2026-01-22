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
  const [timeLeft, setTimeLeft] = useState(0)
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [gradeResult, setGradeResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [alreadyAttempted, setAlreadyAttempted] = useState(false)
  const [checkingAttempt, setCheckingAttempt] = useState(true)
  const [redirectCountdown, setRedirectCountdown] = useState(5)
  const [questions, setQuestions] = useState([])
  const [quizLoading, setQuizLoading] = useState(true)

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

  // Load quiz data from API
  useEffect(() => {
    loadQuizData()
  }, [quizId])

  const loadQuizData = async () => {
    try {
      setQuizLoading(true)
      const token = localStorage.getItem('token')
      
      const response = await fetch(`http://localhost:5000/api/quizzes/${quizId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        setError('Failed to load quiz')
        setQuizLoading(false)
        return
      }

      const quizData = await response.json()
      
      // Set the questions from the API
      setQuestions(quizData.questions || [])
      
      // Set timer based on quiz duration
      setTimeLeft((quizData.duration || 30) * 60)
      
      setQuizLoading(false)
      
      // Check if already attempted after loading quiz
      checkIfAlreadyAttempted()
    } catch (err) {
      console.error('Load quiz error:', err)
      setError('Failed to load quiz. Please try again.')
      setQuizLoading(false)
    }
  }

  const checkIfAlreadyAttempted = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:5000/api/quizzes/${quizId}/check-attempt`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()
      if (response.ok && data.attempted) {
        setAlreadyAttempted(true)
        setGradeResult(data.result)
        setQuizSubmitted(true)
      }
    } catch (err) {
      console.error('Check attempt error:', err)
    } finally {
      setCheckingAttempt(false)
    }
  }

  // Auto-redirect to dashboard after quiz submission
  useEffect(() => {
    if (!quizSubmitted) return

    const timer = setInterval(() => {
      setRedirectCountdown(prev => {
        if (prev <= 1) {
          navigate('/student/dashboard')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [quizSubmitted, navigate])

  const handleAnswerSelect = (answerLetter) => {
    console.log(`Question ${currentQuestionIndex + 1}: Selected answer ${answerLetter}`)
    setAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: answerLetter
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

  const handleSubmitQuiz = async () => {
    if (!window.confirm('Are you sure you want to finish this quiz? Your answers will be submitted and auto-graded. You can only attempt this quiz once.')) {
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('token')
      
      // Build answers array with null for unanswered questions
      // Ensure array length matches number of questions
      const answersArray = []
      for (let i = 0; i < questions.length; i++) {
        answersArray.push(answers[i] || null)
      }

      console.log('Total questions:', questions.length)
      console.log('Submitting answers:', answersArray)
      console.log('Answers object:', answers)

      const response = await fetch(`http://localhost:5000/api/quizzes/${quizId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ answers: answersArray })
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle specific error messages
        if (data.error && data.error.includes('already attempted')) {
          alert('⚠️ You have already submitted this quiz. Each student can only attempt a quiz once.')
          navigate('/student/dashboard')
          return
        }
        setError(data.error || 'Failed to submit quiz')
        console.error('Submit error:', data)
        setLoading(false)
        return
      }

      console.log('Grading result:', data.gradeResult)

      // Show pass/fail alert
      const result = data.gradeResult
      const alertMessage = result.passed 
        ? `🎉 Congratulations! You PASSED!\n\nScore: ${result.score}%\nCorrect Answers: ${result.correctAnswers}/${result.totalQuestions}\n\n${result.feedback}`
        : `❌ You did not pass this time.\n\nScore: ${result.score}%\nCorrect Answers: ${result.correctAnswers}/${result.totalQuestions}\n\nPassing Score Required: ${result.passingScore}%\n\n${result.feedback}`
      
      alert(alertMessage)

      // Redirect to dashboard after closing alert
      navigate('/student/dashboard')
      
    } catch (err) {
      console.error('Submit error:', err)
      setError('Failed to submit quiz. Please try again.')
      setLoading(false)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (!quiz) {
    return <div className="error-container">Quiz not found</div>
  }

  if (quizLoading) {
    return (
      <div className="quiz-result-container">
        <div className="result-card">
          <p>Loading quiz...</p>
        </div>
      </div>
    )
  }

  if (checkingAttempt) {
    return (
      <div className="quiz-result-container">
        <div className="result-card">
          <p>Checking your quiz status...</p>
        </div>
      </div>
    )
  }

  if (alreadyAttempted) {
    return (
      <div className="quiz-result-container">
        <div className="result-card">
          <div className="result-icon success">
            ✅
          </div>
          <h2>Quiz Already Attempted</h2>
          <p>Quiz: {quiz.title}</p>
          
          <div className="alert-message" style={{
            backgroundColor: '#d4edda',
            border: '1px solid #c3e6cb',
            color: '#155724',
            padding: '15px',
            borderRadius: '4px',
            marginBottom: '20px'
          }}>
            <p><strong>ℹ️ Note:</strong> You have already attempted this quiz. Each student can only attempt a quiz once.</p>
          </div>

          <div className="score-display">
            <div className={`large-score ${gradeResult?.passed ? 'passed' : 'failed'}`}>
              {gradeResult?.score}%
            </div>
            <p className="score-label">Your Score</p>
          </div>

          <div className="result-details">
            <div className="detail">
              <span className="label">Total Questions:</span>
              <span className="value">{gradeResult?.totalQuestions}</span>
            </div>
            <div className="detail">
              <span className="label">Correct Answers:</span>
              <span className="value">{gradeResult?.correctAnswers}</span>
            </div>
            <div className="detail">
              <span className="label">Status:</span>
              <span className={`value ${gradeResult?.passed ? 'passed' : 'failed'}`}>
                {gradeResult?.passed ? '✅ PASSED' : '❌ FAILED'}
              </span>
            </div>
          </div>

          <div className="result-actions">
            <button 
              className="btn-back"
              onClick={() => navigate('/student/dashboard')}
              style={{ cursor: 'pointer', pointerEvents: 'auto' }}
            >
              Return to Dashboard Now
            </button>
          </div>

          <div style={{
            backgroundColor: '#e7f3ff',
            border: '1px solid #b3d9ff',
            padding: '15px',
            borderRadius: '8px',
            marginTop: '20px',
            textAlign: 'center',
            color: '#0066cc',
            fontWeight: '500'
          }}>
            <p>📊 Redirecting to dashboard in <strong>{redirectCountdown}</strong> seconds...</p>
          </div>
        </div>
      </div>
    )
  }

  if (quizSubmitted) {
    return (
      <div className="quiz-result-container">
        <div className="result-card">
          <div className={`result-icon ${gradeResult?.passed ? 'success' : 'failed'}`}>
            {gradeResult?.passed ? '🎉' : '📋'}
          </div>
          <h2>Quiz Auto-Graded!</h2>
          <p>Quiz: {quiz.title}</p>
          
          <div className="score-display">
            <div className={`large-score ${gradeResult?.passed ? 'passed' : 'failed'}`}>
              {gradeResult?.score}%
            </div>
            <p className="score-label">Your Score</p>
          </div>

          <div className="result-details">
            <div className="detail">
              <span className="label">Total Questions:</span>
              <span className="value">{gradeResult?.totalQuestions}</span>
            </div>
            <div className="detail">
              <span className="label">Correct Answers:</span>
              <span className="value">{gradeResult?.correctAnswers}</span>
            </div>
            <div className="detail">
              <span className="label">Status:</span>
              <span className={`value ${gradeResult?.passed ? 'passed' : 'failed'}`}>
                {gradeResult?.passed ? '✅ PASSED' : '❌ FAILED'}
              </span>
            </div>
          </div>

          {error && (
            <div className="error-message" style={{ marginTop: '20px' }}>
              {error}
            </div>
          )}

          <div className="result-message">
            {gradeResult?.passed ? (
              <p className="success">✅ Congratulations! You passed the quiz! Your answer has been automatically evaluated by AI.</p>
            ) : (
              <p className="failed">❌ You need to score higher to pass. Your answers have been automatically evaluated by AI.</p>
            )}
          </div>

          <div style={{
            backgroundColor: '#e7f3ff',
            border: '1px solid #b3d9ff',
            padding: '15px',
            borderRadius: '8px',
            marginTop: '20px',
            textAlign: 'center',
            color: '#0066cc',
            fontWeight: '500'
          }}>
            <p>📊 Redirecting to dashboard in <strong>{redirectCountdown}</strong> seconds...</p>
          </div>

          <div className="result-actions">
            <button 
              className="btn-back"
              onClick={() => navigate('/student/dashboard')}
              style={{ cursor: 'pointer', pointerEvents: 'auto' }}
            >
              Return to Dashboard Now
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
            {typeof currentQuestion.options === 'object' && !Array.isArray(currentQuestion.options) ? (
              // New format: options as object {A: "...", B: "...", C: "...", D: "..."}
              Object.entries(currentQuestion.options).map(([letter, text]) => (
                <button
                  key={letter}
                  className={`option ${answers[currentQuestionIndex] === letter ? 'selected' : ''}`}
                  onClick={() => handleAnswerSelect(letter)}
                >
                  <span className="option-letter">{letter}</span>
                  <span className="option-text">{text}</span>
                </button>
              ))
            ) : (
              // Old format: options as array
              currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  className={`option ${answers[currentQuestionIndex] === String.fromCharCode(65 + idx) ? 'selected' : ''}`}
                  onClick={() => handleAnswerSelect(String.fromCharCode(65 + idx))}
                >
                  <span className="option-letter">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="option-text">{option}</span>
                </button>
              ))
            )}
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

          <div style={{ display: 'flex', gap: '10px' }}>
            {currentQuestionIndex === totalQuestions - 1 ? (
              <>
                <button 
                  className="btn-finish"
                  onClick={handleSubmitQuiz}
                  disabled={loading}
                  title="Complete the quiz and submit your answers"
                >
                  {loading ? 'Submitting...' : '🏁 Finish Quiz'}
                </button>
              </>
            ) : (
              <>
                <button 
                  className="btn-finish"
                  onClick={handleSubmitQuiz}
                  disabled={loading}
                  title="Finish the quiz early and submit your answers"
                >
                  {loading ? 'Submitting...' : '⏹️ Finish Now'}
                </button>
                <button 
                  className="btn-nav"
                  onClick={handleNext}
                >
                  Next →
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TakeQuiz
