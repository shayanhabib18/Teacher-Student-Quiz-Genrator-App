import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/StudentDashboard.css'

const StudentDashboard = ({ studentName, onLogout }) => {
  const navigate = useNavigate()
  const [quizzes, setQuizzes] = useState([])
  const [completedQuizzes, setCompletedQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch quizzes from API on component mount
  useEffect(() => {
    fetchQuizzes()
  }, [])

  const fetchQuizzes = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      
      // Fetch all available quizzes
      const response = await fetch('http://localhost:5000/api/quizzes', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch quizzes')
      }

      const data = await response.json()
      
      // Check which quizzes have been attempted
      const quizzesWithStatus = await Promise.all(data.map(async (quiz) => {
        try {
          const attemptResponse = await fetch(`http://localhost:5000/api/quizzes/${quiz.id}/check-attempt`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })
          const attemptData = await attemptResponse.json()
          
          return {
            id: quiz.id,
            title: quiz.title,
            description: quiz.description || 'No description',
            questions: quiz.total_questions || quiz.questions?.length || 0,
            duration: quiz.duration || 30,
            difficulty: 'Medium',
            status: attemptData.attempted ? 'completed' : 'available',
            score: attemptData.result?.score || null,
            submittedAt: attemptData.result?.submittedAt || null
          }
        } catch (err) {
          return {
            id: quiz.id,
            title: quiz.title,
            description: quiz.description || 'No description',
            questions: quiz.total_questions || quiz.questions?.length || 0,
            duration: quiz.duration || 30,
            difficulty: 'Medium',
            status: 'available',
            score: null
          }
        }
      }))

      // Separate quizzes into available and completed
      const available = quizzesWithStatus.filter(q => q.status === 'available')
      const completed = quizzesWithStatus.filter(q => q.status === 'completed')

      setQuizzes(available)
      setCompletedQuizzes(completed)
      setError('')
    } catch (err) {
      setError('Failed to load quizzes. Make sure the backend is running.')
      console.error('Fetch quizzes error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    onLogout()
    navigate('/student/login')
  }

  const handleStartQuiz = (quiz) => {
    navigate(`/student/take-quiz/${quiz.id}`, { state: { quiz } })
  }

  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'Easy': return '#4ecdc4'
      case 'Medium': return '#f7b731'
      case 'Hard': return '#ff6b6b'
      default: return '#667eea'
    }
  }

  return (
    <div className="student-dashboard-container">
      {/* Header */}
      <header className="student-header">
        <div className="header-left">
          <h1>📚 Student Dashboard</h1>
          <p className="student-name">Welcome, {studentName}</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </header>

      {/* Main Content */}
      <div className="student-content">
        {/* Stats Section */}
        <section className="stats-section">
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-info">
              <h3>{quizzes.length}</h3>
              <p>Available Quizzes</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>{completedQuizzes.length}</h3>
              <p>Completed</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-info">
              <h3>{completedQuizzes.length > 0 ? (completedQuizzes.reduce((sum, q) => sum + q.score, 0) / completedQuizzes.length).toFixed(1) + '%' : 'N/A'}</h3>
              <p>Average Score</p>
            </div>
          </div>
        </section>

        {/* Available Quizzes */}
        <section className="quizzes-section">
          <h2>📋 Available Quizzes</h2>
          
          {error && (
            <div style={{
              padding: '15px',
              backgroundColor: '#f8d7da',
              border: '1px solid #f5c6cb',
              borderRadius: '4px',
              color: '#721c24',
              marginBottom: '20px'
            }}>
              ⚠️ {error}
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p>Loading quizzes...</p>
            </div>
          ) : quizzes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              <p>No quizzes available yet.</p>
            </div>
          ) : (
            <div className="quizzes-list">
              {quizzes.map(quiz => (
                <div key={quiz.id} className="quiz-card">
                  <div className="quiz-header">
                    <div>
                      <h3>{quiz.title}</h3>
                      <p className="quiz-description">{quiz.description}</p>
                    </div>
                    <span 
                      className="difficulty-badge"
                      style={{ backgroundColor: getDifficultyColor(quiz.difficulty) }}
                    >
                      {quiz.difficulty}
                    </span>
                  </div>

                  <div className="quiz-details">
                    <div className="detail">
                      <span className="label">Questions:</span>
                      <span className="value">{quiz.questions}</span>
                    </div>
                    <div className="detail">
                      <span className="label">Duration:</span>
                      <span className="value">{quiz.duration} min</span>
                    </div>
                  </div>

                  <button 
                    className="btn-start-quiz"
                    onClick={() => handleStartQuiz(quiz)}
                  >
                    Start Quiz →
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Completed Quizzes */}
        {completedQuizzes.length > 0 && (
          <section className="completed-section">
            <h2>✅ Your Results</h2>
            <table className="results-table">
              <thead>
                <tr>
                  <th>Quiz Name</th>
                  <th>Score</th>
                  <th>Date Submitted</th>
                </tr>
              </thead>
              <tbody>
                {completedQuizzes.map(quiz => (
                  <tr key={quiz.id}>
                    <td>{quiz.title}</td>
                    <td>
                      <span className="score-badge" style={{ backgroundColor: quiz.score >= 70 ? '#4ecdc4' : '#ff6b6b' }}>
                        {quiz.score}%
                      </span>
                    </td>
                    <td>{quiz.submittedAt ? new Date(quiz.submittedAt).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  )
}

export default StudentDashboard
