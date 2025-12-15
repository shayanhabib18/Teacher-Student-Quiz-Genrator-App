import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/TeacherLogin.css'

const TeacherLogin = ({ onLogin }) => {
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
      const teacherEmail = 'teacher@gmail.com'
      const teacherPassword = '123456'

      if (email === teacherEmail && password === teacherPassword) {
        // Extract teacher name from email
        const teacherName = email.split('@')[0].toUpperCase()
        
        // Save login session
        localStorage.setItem('user', JSON.stringify({ 
          role: 'teacher', 
          email,
          name: teacherName
        }))

        onLogin(teacherName)
        navigate('/dashboard')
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
        </form>

        <div className="demo-credentials">
          <p><strong>Demo Credentials:</strong></p>
          <p>Email: teacher@gmail.com</p>
          <p>Password: 123456</p>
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
