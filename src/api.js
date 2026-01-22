const API_URL = 'http://localhost:5000/api'

// Get token from localStorage
const getToken = () => localStorage.getItem('token')

// Auth API calls
export const authAPI = {
  teacherLogin: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/teacher-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    return await response.json()
  },

  teacherRegister: async (name, email, password) => {
    const response = await fetch(`${API_URL}/auth/teacher-register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })
    return await response.json()
  },

  studentLogin: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/student-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    return await response.json()
  },

  studentRegister: async (name, email, password) => {
    const response = await fetch(`${API_URL}/auth/student-register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })
    return await response.json()
  }
}

// Quiz API calls
export const quizAPI = {
  getAllQuizzes: async () => {
    const response = await fetch(`${API_URL}/quizzes`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return await response.json()
  },

  getQuiz: async (id) => {
    const response = await fetch(`${API_URL}/quizzes/${id}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return await response.json()
  },

  createQuiz: async (title, description, questions) => {
    const response = await fetch(`${API_URL}/quizzes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ title, description, questions })
    })
    return await response.json()
  },

  updateQuiz: async (id, title, description, questions) => {
    const response = await fetch(`${API_URL}/quizzes/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ title, description, questions })
    })
    return await response.json()
  },

  deleteQuiz: async (id) => {
    const response = await fetch(`${API_URL}/quizzes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return await response.json()
  },

  submitQuiz: async (quizId, answers) => {
    const response = await fetch(`${API_URL}/quizzes/${quizId}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ answers })
    })
    return await response.json()
  }
}

// Student API calls
export const studentAPI = {
  getStudent: async (id) => {
    const response = await fetch(`${API_URL}/students/${id}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return await response.json()
  },

  getAllStudents: async () => {
    const response = await fetch(`${API_URL}/students`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return await response.json()
  },

  updateStudent: async (id, name, email) => {
    const response = await fetch(`${API_URL}/students/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ name, email })
    })
    return await response.json()
  },

  getStudentResults: async (id) => {
    const response = await fetch(`${API_URL}/students/${id}/results`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return await response.json()
  }
}

// Message API calls
export const messageAPI = {
  sendMessage: async (studentId, message) => {
    const response = await fetch(`${API_URL}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ student_id: studentId, message })
    })
    return await response.json()
  },

  getMessages: async () => {
    const response = await fetch(`${API_URL}/messages`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return await response.json()
  },

  getQuizResults: async (quizId) => {
    const response = await fetch(`${API_URL}/messages/results/${quizId}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    return await response.json()
  }
}

export default {
  authAPI,
  quizAPI,
  studentAPI,
  messageAPI
}
