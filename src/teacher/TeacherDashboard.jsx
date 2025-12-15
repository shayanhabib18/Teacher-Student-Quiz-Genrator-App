import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/TeacherDashboard.css'
import CreateQuiz from './CreateQuiz'
import StudentProfile from './StudentProfile'
import ViewQuizResults from './ViewQuizResults'

const TeacherDashboard = ({ teacherName, onLogout }) => {
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  
  const [quizzes, setQuizzes] = useState([
    { id: 1, title: 'Biology Chapter 5', students: 28, averageScore: 78 },
    { id: 2, title: 'Chemistry Basics', students: 25, averageScore: 82 },
    { id: 3, title: 'Physics Problems', students: 30, averageScore: 75 }
  ])

  const [students, setStudents] = useState([
    { id: 1, name: 'Waleed Bin Atta', email: 'waleedatta@gmail.com', score: 85 },
    { id: 2, name: 'Abdul Wasay', email: 'abdwasy@gmail.com', score: 92 },
    { id: 3, name: 'Muhammad Kamal', email: 'kamal@gmail.com', score: 78 },
    { id: 4, name: 'Shayan Habib', email: 'shayanhabib@gmail.com', score: 88 }
  ])

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  const handleCreateQuiz = () => {
    setCurrentPage('create-quiz')
  }

  const handleQuizCreated = (newQuiz) => {
    alert(`Quiz "${newQuiz.title}" created successfully! 🎉`)
    setTimeout(() => {
      setCurrentPage('quizzes')
    }, 1000)
  }

  const handleViewQuiz = (quizId) => {
    const quiz = quizzes.find(q => q.id === quizId)
    setSelectedQuiz(quiz)
    setCurrentPage('view-results')
  }

  const handleDeleteQuiz = (quizId) => {
    setQuizzes(quizzes.filter(q => q.id !== quizId))
    alert('Quiz deleted successfully!')
  }

  // Render different pages based on currentPage state
  const renderPageContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <>
            {/* Stats Section */}
            <section className="stats-section">
              <div className="stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-info">
                  <h3>{quizzes.length}</h3>
                  <p>Total Quizzes</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                  <h3>{students.length}</h3>
                  <p>Total Students</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⭐</div>
                <div className="stat-info">
                  <h3>{(quizzes.reduce((sum, q) => sum + q.averageScore, 0) / quizzes.length).toFixed(1)}</h3>
                  <p>Average Score</p>
                </div>
              </div>
            </section>

            {/* Quizzes Section */}
            <section className="quizzes-section">
              <div className="section-header">
                <h2>Your Quizzes</h2>
                <button className="create-btn" onClick={handleCreateQuiz}>+ Create New Quiz</button>
              </div>

              <div className="quizzes-grid">
                {quizzes.map(quiz => (
                  <div key={quiz.id} className="quiz-card">
                    <div className="quiz-header">
                      <h3>{quiz.title}</h3>
                      <span className="badge">{quiz.students} students</span>
                    </div>
                    <div className="quiz-stats">
                      <p><strong>Avg Score:</strong> {quiz.averageScore}%</p>
                    </div>
                    <div className="quiz-actions">
                      <button className="btn-view" onClick={() => handleViewQuiz(quiz.id)}>View Results</button>
                      <button className="btn-delete" onClick={() => handleDeleteQuiz(quiz.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Students Section */}
            <section className="students-section">
              <div className="section-header">
                <h2>Students Overview</h2>
              </div>

              <table className="students-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Last Score</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.score}%</td>
                      <td>
                        <button className="btn-view-profile">View Profile</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )

      case 'quizzes':
        return (
          <section className="quizzes-section">
            <div className="section-header">
              <h2>All Quizzes</h2>
              <button className="create-btn" onClick={handleCreateQuiz}>+ Create New Quiz</button>
            </div>
            <div className="quizzes-grid">
              {quizzes.map(quiz => (
                <div key={quiz.id} className="quiz-card">
                  <div className="quiz-header">
                    <h3>{quiz.title}</h3>
                    <span className="badge">{quiz.students} students</span>
                  </div>
                  <div className="quiz-stats">
                    <p><strong>Avg Score:</strong> {quiz.averageScore}%</p>
                  </div>
                  <div className="quiz-actions">
                    <button className="btn-view" onClick={() => handleViewQuiz(quiz.id)}>View Results</button>
                    <button className="btn-delete" onClick={() => handleDeleteQuiz(quiz.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )

      case 'students':
        return (
          <section className="students-section">
            <div className="section-header">
              <h2>All Students</h2>
            </div>
            <table className="students-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Last Score</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.score}%</td>
                    <td>
                      <button 
                        className="btn-view-profile"
                        onClick={() => {
                          setSelectedStudent(student)
                          setCurrentPage('student-profile')
                        }}
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )

      case 'student-profile':
        return (
          selectedStudent && (
            <StudentProfile 
              student={selectedStudent}
              onBack={() => setCurrentPage('students')}
              onDelete={() => setSelectedStudent(null)}
              students={students}
              setStudents={setStudents}
            />
          )
        )

      case 'create-quiz':
        return (
          <CreateQuiz 
            onQuizCreated={handleQuizCreated}
            quizzes={quizzes}
            setQuizzes={setQuizzes}
          />
        )

      case 'view-results':
        return (
          selectedQuiz && (
            <ViewQuizResults 
              quiz={selectedQuiz}
              students={students}
              onBack={() => setCurrentPage('quizzes')}
              quizzes={quizzes}
            />
          )
        )

      default:
        return null
    }
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1>📚 Teacher Dashboard</h1>
          <p className="teacher-name">Welcome, {teacherName}</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </header>

      <div className="dashboard-wrapper">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <nav className="nav-menu">
            <button 
              className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
              onClick={() => setCurrentPage('dashboard')}
            >
              🏠 Dashboard
            </button>
            <button 
              className={`nav-item ${currentPage === 'quizzes' ? 'active' : ''}`}
              onClick={() => setCurrentPage('quizzes')}
            >
              📝 Quizzes
            </button>
            <button 
              className={`nav-item ${currentPage === 'students' ? 'active' : ''}`}
              onClick={() => setCurrentPage('students')}
            >
              👥 Students
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="dashboard-content">
          {renderPageContent()}
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard
