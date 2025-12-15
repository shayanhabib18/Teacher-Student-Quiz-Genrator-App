import React, { useState } from 'react'

const ViewQuizResults = ({ quiz, students, onBack, quizzes }) => {
  const [sortBy, setSortBy] = useState('score-desc')

  // Generate sample quiz results data
  const generateQuizResults = () => {
    return students.map(student => ({
      studentId: student.id,
      studentName: student.name,
      studentEmail: student.email,
      score: Math.floor(Math.random() * 40) + 50, // Random score between 50-90
      totalQuestions: quiz.totalQuestions || 50,
      correctAnswers: Math.floor(Math.random() * 20) + 25,
      timeSpent: Math.floor(Math.random() * 40) + 20, // minutes
      date: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      passed: Math.random() > 0.3 // 70% pass rate
    }))
  }

  const [quizResults] = useState(generateQuizResults())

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
        return sorted.sort((a, b) => new Date(b.date) - new Date(a.date))
      default:
        return sorted
    }
  }

  const sortedResults = getSortedResults()
  
  // Calculate statistics
  const stats = {
    totalAttempts: quizResults.length,
    averageScore: (quizResults.reduce((sum, r) => sum + r.score, 0) / quizResults.length).toFixed(1),
    passedCount: quizResults.filter(r => r.passed).length,
    failedCount: quizResults.filter(r => !r.passed).length,
    highestScore: Math.max(...quizResults.map(r => r.score)),
    lowestScore: Math.min(...quizResults.map(r => r.score))
  }

  const passPercentage = ((stats.passedCount / stats.totalAttempts) * 100).toFixed(1)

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

          <div className="results-table-wrapper">
            <table className="results-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Correct/Total</th>
                  <th>Time Spent</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {sortedResults.map((result, index) => (
                  <tr key={index} className={result.passed ? 'passed' : 'failed'}>
                    <td className="student-name">
                      <span className="rank-badge">{index + 1}</span>
                      {result.studentName}
                    </td>
                    <td className="student-email">{result.studentEmail}</td>
                    <td className="score">
                      <span className={`score-badge ${result.score >= quiz.passingScore ? 'pass' : 'fail'}`}>
                        {result.score}%
                      </span>
                    </td>
                    <td className="status">
                      <span className={`status-badge ${result.passed ? 'passed' : 'failed'}`}>
                        {result.passed ? '✅ Passed' : '❌ Failed'}
                      </span>
                    </td>
                    <td className="answers">{result.correctAnswers}/{result.totalQuestions}</td>
                    <td className="time">{result.timeSpent} min</td>
                    <td className="date">{result.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
