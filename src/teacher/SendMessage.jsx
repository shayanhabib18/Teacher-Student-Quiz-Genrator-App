import React, { useState } from 'react'

const SendMessage = ({ student, onSend, onCancel }) => {
  const [messageData, setMessageData] = useState({
    subject: '',
    message: '',
    messageType: 'general'
  })

  const [errors, setErrors] = useState({})
  const [isSending, setIsSending] = useState(false)
  const [sendSuccess, setSendSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setMessageData(prev => ({
      ...prev,
      [name]: value
    }))
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!messageData.subject.trim()) {
      newErrors.subject = 'Subject is required'
    }
    if (!messageData.message.trim()) {
      newErrors.message = 'Message is required'
    } else if (messageData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSending(true)

    setTimeout(() => {
      setIsSending(false)
      setSendSuccess(true)

      setTimeout(() => {
        alert(`Message sent to ${student.name} successfully! ✉️`)
        onSend()
      }, 1500)
    }, 800)
  }

  if (sendSuccess) {
    return (
      <div className="message-modal-overlay" onClick={onCancel}>
        <div className="message-modal" onClick={(e) => e.stopPropagation()}>
          <div className="success-container">
            <div className="success-icon">✉️</div>
            <h3>Message Sent!</h3>
            <p>Your message has been successfully sent to {student.name}</p>
            <button className="btn-close" onClick={onCancel}>Close</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="message-modal-overlay" onClick={onCancel}>
      <div className="message-modal" onClick={(e) => e.stopPropagation()}>
        <div className="message-modal-header">
          <h2>💬 Send Message to {student.name}</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="message-form">
          <div className="form-group">
            <label>To:</label>
            <div className="recipient-info">
              <strong>{student.name}</strong>
              <span>{student.email}</span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="messageType">Message Type *</label>
            <select
              id="messageType"
              name="messageType"
              value={messageData.messageType}
              onChange={handleChange}
              disabled={isSending}
              className="form-select"
            >
              <option value="general">General Message</option>
              <option value="feedback">Feedback</option>
              <option value="warning">Warning</option>
              <option value="praise">Praise/Recognition</option>
              <option value="assignment">Assignment</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject *</label>
            <input
              id="subject"
              type="text"
              name="subject"
              value={messageData.subject}
              onChange={handleChange}
              disabled={isSending}
              placeholder="Enter message subject"
              maxLength="100"
            />
            {errors.subject && <span className="error-message">{errors.subject}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="message">Message *</label>
            <textarea
              id="message"
              name="message"
              value={messageData.message}
              onChange={handleChange}
              disabled={isSending}
              placeholder="Write your message here..."
              rows="6"
              maxLength="1000"
            />
            <div className="char-count">
              {messageData.message.length}/1000 characters
            </div>
            {errors.message && <span className="error-message">{errors.message}</span>}
          </div>

          <div className="modal-actions">
            <button 
              type="button" 
              className="btn-cancel"
              onClick={onCancel}
              disabled={isSending}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-send"
              disabled={isSending}
            >
              {isSending ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SendMessage
