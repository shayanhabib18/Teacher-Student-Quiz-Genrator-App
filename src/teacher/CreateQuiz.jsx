import React, { useState } from 'react'

const CreateQuiz = ({ onQuizCreated, quizzes, setQuizzes }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: '',
    totalQuestions: '',
    passingScore: ''
  })

  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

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
    if (!formData.description.trim()) {
      newErrors.description = 'Quiz description is required'
    }
    if (!formData.duration) {
      newErrors.duration = 'Duration is required'
    } else if (isNaN(formData.duration) || parseInt(formData.duration) <= 0) {
      newErrors.duration = 'Duration must be a positive number'
    }
    if (!formData.totalQuestions) {
      newErrors.totalQuestions = 'Number of questions is required'
    } else if (isNaN(formData.totalQuestions) || parseInt(formData.totalQuestions) <= 0) {
      newErrors.totalQuestions = 'Must be a positive number'
    }
    if (!formData.passingScore) {
      newErrors.passingScore = 'Passing score is required'
    } else if (isNaN(formData.passingScore) || parseInt(formData.passingScore) < 0 || parseInt(formData.passingScore) > 100) {
      newErrors.passingScore = 'Passing score must be between 0-100'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    setTimeout(() => {
      const newQuiz = {
        id: quizzes.length + 1,
        title: formData.title,
        description: formData.description,
        duration: parseInt(formData.duration),
        totalQuestions: parseInt(formData.totalQuestions),
        passingScore: parseInt(formData.passingScore),
        students: 0,
        averageScore: 0,
        createdDate: new Date().toLocaleDateString()
      }

      setQuizzes([...quizzes, newQuiz])
      setIsSubmitting(false)
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        duration: '',
        totalQuestions: '',
        passingScore: ''
      })

      // Callback to parent
      onQuizCreated(newQuiz)
    }, 800)
  }

  return (
    <div className="create-quiz-container">
      <div className="create-quiz-header">
        <h2>📝 Create New Quiz</h2>
        <p>Set up a new quiz for your students</p>
      </div>

      <form className="create-quiz-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <div className="form-group full-width">
            <label htmlFor="title">Quiz Title *</label>
            <input
              id="title"
              type="text"
              name="title"
              placeholder="e.g., Biology Chapter 5 Final Test"
              value={formData.title}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe the quiz content and learning objectives..."
              value={formData.description}
              onChange={handleChange}
              disabled={isSubmitting}
              rows="4"
            />
            {errors.description && <span className="error-message">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="duration">Duration (minutes) *</label>
            <input
              id="duration"
              type="number"
              name="duration"
              placeholder="e.g., 60"
              value={formData.duration}
              onChange={handleChange}
              disabled={isSubmitting}
              min="1"
            />
            {errors.duration && <span className="error-message">{errors.duration}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="totalQuestions">Total Questions *</label>
            <input
              id="totalQuestions"
              type="number"
              name="totalQuestions"
              placeholder="e.g., 50"
              value={formData.totalQuestions}
              onChange={handleChange}
              disabled={isSubmitting}
              min="1"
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
            {isSubmitting ? 'Creating Quiz...' : 'Create Quiz'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateQuiz
