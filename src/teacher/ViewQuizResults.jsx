import React, { useState, useEffect } from 'react'

const ViewQuizResults = ({ quiz, students, onBack, quizzes }) => {
  const [sortBy, setSortBy] = useState('score-desc')
  const [quizResults, setQuizResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch real quiz results from API
  useEffect(() => {
    const fetchQuizResults = async () => {
      try {
        setLoading(true)
        setError(null)

        const token = localStorage.getItem('token')
        const response = await fetch(`http://localhost:5000/api/quizzes/${quiz.id}/results`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (!response.ok) {
          throw new Error('Failed to fetch quiz results')
        }

        const data = await response.json()
        console.log('📊 Fetched quiz results:', data.results)
        setQuizResults(data.results || [])
      } catch (err) {
        console.error('Error fetching quiz results:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (quiz?.id) {
      fetchQuizResults()
    }
  }, [quiz?.id])

  // Sort results based on selected option
  const getSortedResults = () => {
    const sorted = [...quizResults]
    switch (sortBy) {
      case 'score-desc':
        return sorted.sort((a, b) => b.score - a.score)
      case 'score-asc':
        return sorted.sort((a, b) => a.score - b.score)
      case 'name':
        return sorted.sort((a, b) => a.studentName.localeCompare(b.studentName))
      case 'date':
        return sorted.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
      default:
        return sorted
    }
  }

  const sortedResults = getSortedResults()
  
  // Calculate statistics from real data
  const stats = quizResults.length > 0 ? {
    totalAttempts: quizResults.length,
    averageScore: (quizResults.reduce((sum, r) => sum + r.score, 0) / quizResults.length).toFixed(1),
    passedCount: quizResults.filter(r => r.passed).length,
    failedCount: quizResults.filter(r => !r.passed).length,
    highestScore: Math.max(...quizResults.map(r => r.score)),
    lowestScore: Math.min(...quizResults.map(r => r.score))
  } : {
    totalAttempts: 0,
    averageScore: 0,
    passedCount: 0,
    failedCount: 0,
    highestScore: 0,
    lowestScore: 0
  }

  const passPercentage = stats.totalAttempts > 0 
    ? ((stats.passedCount / stats.totalAttempts) * 100).toFixed(1)
    : 0

  if (loading) {
    return (
      <div className="quiz-results-container">
        <button className="back-btn" onClick={onBack}>← Back to Quizzes</button>
        <div className="results-card">
          <div className="loading-message">Loading quiz results...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="quiz-results-container">
        <button className="back-btn" onClick={onBack}>← Back to Quizzes</button>
        <div className="results-card">
          <div className="error-message">Error: {error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="quiz-results-container">
      <button className="back-btn" onClick={onBack}>← Back to Quizzes</button>

      <div className="results-card">
        {/* Quiz Header */}
        <div className="results-header">
          <div className="quiz-info">
            <h2>{quiz.title}</h2>
            <p className="quiz-meta">
              📝 {quiz.totalQuestions} Questions • ⏱️ {quiz.duration} minutes • 🎯 Pass: {quiz.passingScore}%
            </p>
          </div>
        </div>

        {/* Statistics Overview */}
        <div className="results-stats">
          <div className="stat-box">
            <div className="stat-label">Total Attempts</div>
            <div className="stat-number">{stats.totalAttempts}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Average Score</div>
            <div className="stat-number">{stats.averageScore}%</div>
          </div>
          <div className="stat-box passed">
            <div className="stat-label">Passed</div>
            <div className="stat-number">{stats.passedCount}</div>
            <div className="stat-subtitle">{passPercentage}%</div>
          </div>
          <div className="stat-box failed">
            <div className="stat-label">Failed</div>
            <div className="stat-number">{stats.failedCount}</div>
            <div className="stat-subtitle">{(100 - passPercentage).toFixed(1)}%</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Highest Score</div>
            <div className="stat-number">{stats.highestScore}%</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Lowest Score</div>
            <div className="stat-number">{stats.lowestScore}%</div>
          </div>
        </div>

        {/* Results Table */}
        <div className="results-section">
          <div className="results-header-controls">
            <h3>📊 Student Results</h3>
            <div className="sort-controls">
              <label htmlFor="sort">Sort by:</label>
              <select 
                id="sort"
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="score-desc">Highest Score</option>
                <option value="score-asc">Lowest Score</option>
                <option value="name">Student Name</option>
                <option value="date">Recent First</option>
              </select>
            </div>
          </div>

          {quizResults.length === 0 ? (
            <div className="no-results-message">
              <p>📋 No students have attempted this quiz yet.</p>
            </div>
          ) : (
            <div className="results-table-wrapper">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Score</th>
                    <th>Status</th>
                    <th>Correct/Total</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedResults.map((result, index) => (
                    <tr key={result.studentId} className={result.passed ? 'passed' : 'failed'}>
                      <td className="student-name">
                        <span className="rank-badge">{index + 1}</span>
                        {result.studentName}
                      </td>
                      <td className="student-email">{result.studentEmail}</td>
                      <td className="score">
                        <span className={`score-badge ${result.passed ? 'pass' : 'fail'}`}>
                          {result.score}%
                        </span>
                      </td>
                      <td className="status">
                        <span className={`status-badge ${result.passed ? 'passed' : 'failed'}`}>
                          {result.passed ? '✅ Passed' : '❌ Failed'}
                        </span>
                      </td>
                      <td className="answers">{result.correctAnswers}/{result.totalQuestions}</td>
                      <td className="date">{new Date(result.submittedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Export Button */}
        <div className="results-actions">
          <button className="btn-export">📥 Export Results</button>
          <button className="btn-print">🖨️ Print Report</button>
        </div>
      </div>
    </div>
  )
}

export default ViewQuizResults
