import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/StudentLogin.css'

const StudentLogin = ({ onLogin }) => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('http://localhost:5000/api/auth/student-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Invalid email or password')
        setIsLoading(false)
        return
      }

      // Store token and user data
      localStorage.setItem('token', data.token)
      localStorage.setItem('student', JSON.stringify({ 
        role: 'student', 
        email: data.user.email,
        name: data.user.name,
        id: data.user.id
      }))

      onLogin(data.user.name)
      navigate('/student/dashboard')
    } catch (err) {
      console.error('Login error:', err)
      setError('Connection error. Make sure the backend is running.')
      setIsLoading(false)
    }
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

        <div className="form-footer">
          <p>
            <span 
              onClick={() => navigate('/student/forgot-password')}
              style={{ color: '#667eea', cursor: 'pointer', fontWeight: '600' }}
            >
              Forgot Password?
            </span>
          </p>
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
