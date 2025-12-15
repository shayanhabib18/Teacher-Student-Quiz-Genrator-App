import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/StudentLogin.css'

const StudentLogin = ({ onLogin }) => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      // Demo students
      const students = [
        { email: 'waleed@gmail.com', password: '123456', name: 'Waleed Bin Atta' },
        { email: 'abdul@gmail.com', password: '123456', name: 'Abdul Wasay' },
        { email: 'kamal@gmail.com', password: '123456', name: 'Muhammad Kamal' },
        { email: 'shayan@gmail.com', password: '123456', name: 'Shayan Habib' }
      ]

      const student = students.find(s => s.email === email && s.password === password)

      if (student) {
        localStorage.setItem('student', JSON.stringify({ 
          role: 'student', 
          email,
          name: student.name
        }))

        onLogin(student.name)
        navigate('/student/dashboard')
      } else {
        setError('Invalid email or password')
        setIsLoading(false)
      }
    }, 500)
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>📚 Student Login</h1>
          <p>Quiz Management System</p>
        </div>

        {error && (
          <div className="error-message">
            <span>⚠️ {error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              required
              placeholder="student@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <button 
            type="submit" 
            className="login-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="demo-credentials">
          <p><strong>Demo Credentials:</strong></p>
          <p>Email: waleed@gmail.com</p>
          <p>Email: abdul@gmail.com</p>
          <p>Email: kamal@gmail.com</p>
          <p>Email: shayan@gmail.com</p>
          <p>Password: 123456</p>
        </div>

        <div className="switch-role">
          <p>Are you a teacher?</p>
          <button 
            type="button"
            className="switch-btn"
            onClick={() => navigate('/login')}
          >
            Login as Teacher
          </button>
        </div>
      </div>
    </div>
  )
}

export default StudentLogin
