import React, { useState } from 'react'
import EditStudentInfo from './EditStudentInfo'
import SendMessage from './SendMessage'

const StudentProfile = ({ student, onBack, onDelete, students, setStudents }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [currentStudent, setCurrentStudent] = useState(student)

  const handleDeleteStudent = () => {
    setIsDeleting(true)
    
    // Simulate API call
    setTimeout(() => {
      setStudents(students.filter(s => s.id !== student.id))
      setIsDeleting(false)
      alert(`Student "${student.name}" has been deleted successfully!`)
      onDelete()
      onBack()
    }, 600)
  }

  // Calculate some stats for the student
  const totalScore = student.score
  const performanceStatus = student.score >= 70 ? '✅ Passed' : '❌ Failed'
  const performanceColor = student.score >= 70 ? '#4ecdc4' : '#ff6b6b'

  return (
    <div className="student-profile-container">
      <button className="back-btn" onClick={onBack}>← Back to Students</button>

      <div className="profile-card">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {currentStudent.name.charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <h2>{currentStudent.name}</h2>
            <p className="email">{currentStudent.email}</p>
            <span className="student-id">ID: #{currentStudent.id}</span>
          </div>
        </div>

        {/* Profile Stats */}
        <div className="profile-stats">
          <div className="stat">
            <label>Last Score</label>
            <div className="stat-value">{student.score}%</div>
          </div>
          <div className="stat">
            <label>Performance</label>
            <div className="stat-value" style={{ color: performanceColor }}>
              {performanceStatus}
            </div>
          </div>
          <div className="stat">
            <label>Status</label>
            <div className="stat-value">
              <span className="status-badge active">Active</span>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="profile-section">
          <h3>📊 Performance Details</h3>
          <div className="details-grid">
            <div className="detail-item">
              <span className="label">Total Quizzes Taken:</span>
              <span className="value">5</span>
            </div>
            <div className="detail-item">
              <span className="label">Average Score:</span>
              <span className="value">{student.score}%</span>
            </div>
            <div className="detail-item">
              <span className="label">Highest Score:</span>
              <span className="value">{Math.min(100, student.score + 10)}%</span>
            </div>
            <div className="detail-item">
              <span className="label">Lowest Score:</span>
              <span className="value">{Math.max(0, student.score - 15)}%</span>
            </div>
          </div>
        </div>

        {/* Quiz History */}
        <div className="profile-section">
          <h3>📝 Recent Quiz Results</h3>
          <table className="quiz-history">
            <thead>
              <tr>
                <th>Quiz Name</th>
                <th>Date</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Biology Chapter 5</td>
                <td>Dec 10, 2024</td>
                <td>{student.score}%</td>
              </tr>
              <tr>
                <td>Chemistry Basics</td>
                <td>Dec 08, 2024</td>
                <td>{Math.max(0, student.score - 5)}%</td>
              </tr>
              <tr>
                <td>Physics Problems</td>
                <td>Dec 05, 2024</td>
                <td>{Math.min(100, student.score + 8)}%</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Action Buttons */}
        <div className="profile-actions">
          <button 
            className="btn-edit"
            onClick={() => setShowEditModal(true)}
          >
            ✏️ Edit Student Info
          </button>
          <button 
            className="btn-message"
            onClick={() => setShowMessageModal(true)}
          >
            💬 Send Message
          </button>
          <button 
            className="btn-delete"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={isDeleting}
          >
            🗑️ Delete Student
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="delete-modal-overlay" onClick={() => !isDeleting && setShowDeleteConfirm(false)}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <h3>⚠️ Delete Student</h3>
            <p>Are you sure you want to delete <strong>{currentStudent.name}</strong>?</p>
            <p className="warning-text">This action cannot be undone.</p>
            
            <div className="modal-actions">
              <button 
                className="btn-cancel"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button 
                className="btn-confirm-delete"
                onClick={handleDeleteStudent}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <EditStudentInfo 
          student={currentStudent}
          onSave={(updatedStudent) => {
            setCurrentStudent(updatedStudent)
            setShowEditModal(false)
          }}
          onCancel={() => setShowEditModal(false)}
          students={students}
          setStudents={setStudents}
        />
      )}

      {/* Send Message Modal */}
      {showMessageModal && (
        <SendMessage 
          student={currentStudent}
          onSend={() => setShowMessageModal(false)}
          onCancel={() => setShowMessageModal(false)}
        />
      )}
    </div>
  )
}

export default StudentProfile
