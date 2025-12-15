import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/StudentDashboard.css'

const StudentDashboard = ({ studentName, onLogout }) => {
  const navigate = useNavigate()
  
  const [quizzes] = useState([
    { 
      id: 1, 
      title: 'Biology Chapter 5', 
      description: 'Comprehensive quiz on cellular biology',
      questions: 20,
      duration: 30,
      difficulty: 'Medium',
      status: 'available'
    },
    { 
      id: 2, 
      title: 'Chemistry Basics', 
      description: 'Periodic table and chemical reactions',
      questions: 25,
      duration: 45,
      difficulty: 'Easy',
      status: 'available'
    },
    { 
      id: 3, 
      title: 'Physics Problems', 
      description: 'Newton laws and mechanics',
      questions: 30,
      duration: 60,
      difficulty: 'Hard',
      status: 'available'
    }
  ])

  const [completedQuizzes] = useState([
    { id: 1, title: 'Mathematics Test', score: 85, date: 'Dec 10, 2024' },
    { id: 2, title: 'English Quiz', score: 92, date: 'Dec 08, 2024' }
  ])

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
              <h3>{(completedQuizzes.reduce((sum, q) => sum + q.score, 0) / completedQuizzes.length).toFixed(1)}</h3>
              <p>Average Score</p>
            </div>
          </div>
        </section>

        {/* Available Quizzes */}
        <section className="quizzes-section">
          <h2>📋 Available Quizzes</h2>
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
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {completedQuizzes.map(quiz => (
                  <tr key={quiz.id}>
                    <td>{quiz.title}</td>
                    <td>
                      <span className="score-badge">{quiz.score}%</span>
                    </td>
                    <td>{quiz.date}</td>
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
