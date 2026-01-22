import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import TeacherLogin from './login/TeacherLogin'
import TeacherRegister from './login/TeacherRegister'
import TeacherForgotPassword from './login/TeacherForgotPassword'
import TeacherResetPassword from './login/TeacherResetPassword'
import TeacherDashboard from './teacher/TeacherDashboard'
import StudentLogin from './login/StudentLogin'
import StudentForgotPassword from './login/StudentForgotPassword'
import StudentResetPassword from './login/StudentResetPassword'
import StudentSetPassword from './login/StudentSetPassword'
import StudentDashboard from './student/StudentDashboard'
import TakeQuiz from './student/TakeQuiz'
import './App.css'

const App = () => {
  const [isTeacherLoggedIn, setIsTeacherLoggedIn] = useState(false)
  const [teacherName, setTeacherName] = useState('')
  const [isStudentLoggedIn, setIsStudentLoggedIn] = useState(false)
  const [studentName, setStudentName] = useState('')

  const handleTeacherLogin = (name) => {
    setIsTeacherLoggedIn(true)
    setTeacherName(name)
  }

  const handleTeacherLogout = () => {
    setIsTeacherLoggedIn(false)
    setTeacherName('')
  }

  const handleStudentLogin = (name) => {
    setIsStudentLoggedIn(true)
    setStudentName(name)
  }

  const handleStudentLogout = () => {
    setIsStudentLoggedIn(false)
    setStudentName('')
  }

  return (
    <Router>
      <Routes>
        {/* Teacher Routes */}
        <Route 
          path="/teacher/login" 
          element={<TeacherLogin onLogin={handleTeacherLogin} />} 
        />
        <Route 
          path="/teacher/register" 
          element={<TeacherRegister onLogin={handleTeacherLogin} />} 
        />
        <Route 
          path="/teacher/forgot-password" 
          element={<TeacherForgotPassword />} 
        />
        <Route 
          path="/teacher/reset-password/:token" 
          element={<TeacherResetPassword />} 
        />
        <Route 
          path="/login" 
          element={<TeacherLogin onLogin={handleTeacherLogin} />} 
        />
        <Route 
          path="/dashboard" 
          element={isTeacherLoggedIn ? (
            <TeacherDashboard teacherName={teacherName} onLogout={handleTeacherLogout} />
          ) : (
            <Navigate to="/login" replace />
          )} 
        />

        {/* Student Routes */}
        <Route 
          path="/student/login" 
          element={<StudentLogin onLogin={handleStudentLogin} />} 
        />
        <Route 
          path="/student/forgot-password" 
          element={<StudentForgotPassword />} 
        />
        <Route 
          path="/student/reset-password/:token" 
          element={<StudentResetPassword />} 
        />
        <Route 
          path="/set-password/:token" 
          element={<StudentSetPassword />} 
        />
        <Route 
          path="/student/dashboard" 
          element={isStudentLoggedIn ? (
            <StudentDashboard studentName={studentName} onLogout={handleStudentLogout} />
          ) : (
            <Navigate to="/student/login" replace />
          )} 
        />
        <Route 
          path="/student/take-quiz/:quizId" 
          element={isStudentLoggedIn ? (
            <TakeQuiz />
          ) : (
            <Navigate to="/student/login" replace />
          )} 
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App
