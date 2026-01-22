import React, { useState } from 'react'

const CreateQuiz = ({ onQuizCreated, quizzes, setQuizzes }) => {
  const [formData, setFormData] = useState({
    title: '',
    aiPrompt: '',
    studentDescription: '',
    duration: '',
    totalQuestions: '',
    passingScore: ''
  })

  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Quiz title is required'
    }
    if (!formData.aiPrompt.trim()) {
      newErrors.aiPrompt = 'AI prompt is required to generate questions'
    }
    if (!formData.studentDescription.trim()) {
      newErrors.studentDescription = 'Student description is required'
    }
    if (!formData.duration) {
      newErrors.duration = 'Duration is required'
    } else if (isNaN(formData.duration) || parseInt(formData.duration) <= 0) {
      newErrors.duration = 'Duration must be a positive number'
    }
    if (!formData.totalQuestions) {
      newErrors.totalQuestions = 'Number of questions is required'
    } else if (isNaN(formData.totalQuestions) || parseInt(formData.totalQuestions) < 1 || parseInt(formData.totalQuestions) > 50) {
      newErrors.totalQuestions = 'Questions must be between 1 and 50'
    }
    if (!formData.passingScore) {
      newErrors.passingScore = 'Passing score is required'
    } else if (isNaN(formData.passingScore) || parseInt(formData.passingScore) < 0 || parseInt(formData.passingScore) > 100) {
      newErrors.passingScore = 'Passing score must be between 0 and 100'
    }

    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSuccessMessage('')
    
    const newErrors = validateForm()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('token')
      
      const response = await fetch('http://localhost:5000/api/quizzes/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          aiPrompt: formData.aiPrompt.trim(),
          studentDescription: formData.studentDescription.trim(),
          duration: parseInt(formData.duration),
          totalQuestions: parseInt(formData.totalQuestions),
          passingScore: parseInt(formData.passingScore)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setErrors({ submit: data.error || 'Failed to create quiz' })
        setIsSubmitting(false)
        return
      }

      // Success
      setSuccessMessage(`✅ Quiz created successfully! ${data.generatedQuestions} questions generated and sent to all students.`)
      
      // Reset form
      setFormData({
        title: '',
        aiPrompt: '',
        studentDescription: '',
        duration: '',
        totalQuestions: '',
        passingScore: ''
      })
      setErrors({})

      // Call callback if provided
      if (onQuizCreated) {
        onQuizCreated(data.quiz)
      }

      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('')
      }, 5000)

    } catch (error) {
      setErrors({ submit: 'Connection error. Make sure the backend is running.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="create-quiz-container">
      <div className="create-quiz-header">
        <h2>🤖 Create AI-Generated Quiz</h2>
        <p>Powered by Google Gemini API</p>
      </div>

      {successMessage && (
        <div style={{
          padding: '15px',
          marginBottom: '20px',
          backgroundColor: '#d4edda',
          border: '1px solid #c3e6cb',
          borderRadius: '4px',
          color: '#155724'
        }}>
          {successMessage}
        </div>
      )}

      {errors.submit && (
        <div style={{
          padding: '15px',
          marginBottom: '20px',
          backgroundColor: '#f8d7da',
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
          color: '#721c24'
        }}>
          ⚠️ {errors.submit}
        </div>
      )}

      <form className="create-quiz-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <div className="form-group full-width">
            <label htmlFor="title">Quiz Title *</label>
            <input
              id="title"
              type="text"
              name="title"
              placeholder="e.g., Python Fundamentals"
              value={formData.title}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="aiPrompt">
              🤖 AI Prompt (For Question Generation) *
              <span style={{fontSize: '12px', color: '#666', fontWeight: 'normal', display: 'block', marginTop: '4px'}}>Detailed instructions for AI to generate questions - students will NOT see this</span>
            </label>
            <textarea
              id="aiPrompt"
              name="aiPrompt"
              placeholder="Example: Create multiple choice questions covering Python fundamentals including variables, data types, loops, functions, lists. Target beginner level students with practical coding scenarios."
              value={formData.aiPrompt}
              onChange={handleChange}
              disabled={isSubmitting}
              rows="4"
            />
            {errors.aiPrompt && <span className="error-message">{errors.aiPrompt}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="studentDescription">
              📝 Student Description *
              <span style={{fontSize: '12px', color: '#666', fontWeight: 'normal', display: 'block', marginTop: '4px'}}>Brief description students will see on the quiz card</span>
            </label>
            <textarea
              id="studentDescription"
              name="studentDescription"
              placeholder="Example: Test your knowledge of Python basics including variables, loops, and functions."
              value={formData.studentDescription}
              onChange={handleChange}
              disabled={isSubmitting}
              rows="2"
            />
            {errors.studentDescription && <span className="error-message">{errors.studentDescription}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="duration">Duration (minutes) *</label>
            <input
              id="duration"
              type="number"
              name="duration"
              placeholder="e.g., 30"
              value={formData.duration}
              onChange={handleChange}
              disabled={isSubmitting}
              min="1"
            />
            {errors.duration && <span className="error-message">{errors.duration}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="totalQuestions">Total Questions (1-50) *</label>
            <input
              id="totalQuestions"
              type="number"
              name="totalQuestions"
              placeholder="e.g., 10"
              value={formData.totalQuestions}
              onChange={handleChange}
              disabled={isSubmitting}
              min="1"
              max="50"
            />
            {errors.totalQuestions && <span className="error-message">{errors.totalQuestions}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="passingScore">Passing Score (%) *</label>
            <input
              id="passingScore"
              type="number"
              name="passingScore"
              placeholder="e.g., 70"
              value={formData.passingScore}
              onChange={handleChange}
              disabled={isSubmitting}
              min="0"
              max="100"
            />
            {errors.passingScore && <span className="error-message">{errors.passingScore}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="submit" 
            className="btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? '🔄 Generating with AI...' : '✨ Generate Quiz with AI'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateQuiz
