import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/TeacherDashboard.css'
import CreateQuiz from './CreateQuiz'
import StudentProfile from './StudentProfile'
import ViewQuizResults from './ViewQuizResults'
import AddStudent from './AddStudent'

const TeacherDashboard = ({ teacherName, onLogout }) => {
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  
  const [quizzes, setQuizzes] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch quizzes and students on component mount
  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')

      // Fetch quizzes
      const quizzesResponse = await fetch('http://localhost:5000/api/quizzes', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (quizzesResponse.ok) {
        const quizzesData = await quizzesResponse.json()
        const formattedQuizzes = quizzesData.map(quiz => ({
          id: quiz.id,
          title: quiz.title,
          students: quiz.students || 0,
          averageScore: quiz.averageScore || 0,
          createdDate: new Date(quiz.created_at).toLocaleDateString()
        }))
        setQuizzes(formattedQuizzes)
      }

      // Fetch students
      const studentsResponse = await fetch('http://localhost:5000/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (studentsResponse.ok) {
        const studentsData = await studentsResponse.json()
        const formattedStudents = studentsData.map(student => ({
          id: student.id,
          name: student.name,
          email: student.email,
          score: 0
        }))
        setStudents(formattedStudents)
      }

      setError('')
    } catch (err) {
      setError('Failed to load data. Make sure backend is running.')
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  const handleCreateQuiz = () => {
    setCurrentPage('create-quiz')
  }

  const handleQuizCreated = (newQuiz) => {
    alert(`Quiz "${newQuiz.title}" created successfully! 🎉`)
    // Refresh quizzes list
    fetchData()
    setTimeout(() => {
      setCurrentPage('quizzes')
    }, 1000)
  }

  const handleViewQuiz = (quizId) => {
    const quiz = quizzes.find(q => q.id === quizId)
    setSelectedQuiz(quiz)
    setCurrentPage('view-results')
  }

  const handleDeleteStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to delete ${studentName}? This action cannot be undone.`)) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:5000/api/students/${studentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        setStudents(students.filter(s => s.id !== studentId))
        alert(`${studentName} has been deleted successfully!`)
      } else {
        const data = await response.json()
        alert(`Failed to delete student: ${data.error}`)
      }
    } catch (err) {
      console.error('Delete error:', err)
      alert('Failed to delete student')
    }
  }

  const handleDeleteQuiz = async (quizId, quizTitle) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete the quiz "${quizTitle}"? This action cannot be undone.`
    )
    if (!confirmDelete) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(
        `http://localhost:5000/api/quizzes/${quizId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      if (response.ok) {
        setQuizzes(quizzes.filter(q => q.id !== quizId))
        alert(`"${quizTitle}" has been deleted successfully!`)
      } else {
        const data = await response.json()
        alert(`Failed to delete quiz: ${data.error}`)
      }
    } catch (err) {
      console.error('Delete error:', err)
      alert('Failed to delete quiz')
    }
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
                      <button className="btn-delete" onClick={() => handleDeleteQuiz(quiz.id, quiz.title)}>Delete</button>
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
                    <button className="btn-delete" onClick={() => handleDeleteQuiz(quiz.id, quiz.title)}>Delete</button>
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
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Last Score</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.phone_number || 'N/A'}</td>
                    <td>
                      <span className={`status-badge status-${student.status || 'active'}`}>
                        {student.status || 'active'}
                      </span>
                    </td>
                    <td>{student.score}%</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-view-profile"
                          onClick={() => {
                            setSelectedStudent(student)
                            setCurrentPage('student-profile')
                          }}
                        >
                          View
                        </button>
                        <button 
                          className="btn-delete-student"
                          onClick={() => handleDeleteStudent(student.id, student.name)}
                        >
                          Delete
                        </button>
                      </div>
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

      case 'add-student':
        return (
          <AddStudent 
            onStudentAdded={(newStudent) => {
              setStudents([...students, newStudent])
              setCurrentPage('students')
            }}
          />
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
            <button 
              className={`nav-item ${currentPage === 'add-student' ? 'active' : ''}`}
              onClick={() => setCurrentPage('add-student')}
            >
              ➕ Add Student
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="dashboard-content">
          {loading && (
            <div className="loading-container">
              <p>Loading your data...</p>
              <div className="spinner"></div>
            </div>
          )}
          {error && (
            <div className="error-message">
              <p>⚠️ {error}</p>
              <button onClick={fetchData}>Retry</button>
            </div>
          )}
          {!loading && !error && renderPageContent()}
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard
