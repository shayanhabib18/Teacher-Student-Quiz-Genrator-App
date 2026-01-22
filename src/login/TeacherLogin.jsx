import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/TeacherLogin.css'

const API_URL = 'http://localhost:5000/api'

const TeacherLogin = ({ onLogin }) => {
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
      const response = await fetch(`${API_URL}/auth/teacher-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Login failed')
        setIsLoading(false)
        return
      }

      // Save token and user data to localStorage
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify({ 
        id: data.user.id,
        role: 'teacher', 
        email: data.user.email,
        name: data.user.name
      }))

      onLogin(data.user.name)
      navigate('/dashboard')
    } catch (err) {
      setError('Connection error. Make sure the backend is running.')
      setIsLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>📚 Teacher Login</h1>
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
              placeholder="teacher@gmail.com"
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

          <div style={{textAlign: 'center', marginTop: '15px'}}>
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault()
                navigate('/teacher/forgot-password')
              }}
              style={{color: '#007bff', textDecoration: 'none', fontSize: '14px'}}
            >
              Forgot Password?
            </a>
          </div>
        </form>

        <div className="demo-credentials">
          <p><strong>Demo Credentials:</strong></p>
          <p>Email: any registered teacher email</p>
          <p>Password: your registered password</p>
          <p style={{fontSize: '0.9em', color: '#666', marginTop: '10px'}}>
            Don't have an account? <a href="/teacher/register" style={{color: '#007bff', textDecoration: 'none'}}>Register here</a>
          </p>
        </div>

        <div className="switch-role">
          <p>Are you a student?</p>
          <button 
            type="button"
            className="switch-btn"
            onClick={() => navigate('/student/login')}
          >
            Login as Student
          </button>
        </div>
      </div>
    </div>
  )
}

export default TeacherLogin
