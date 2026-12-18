const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export function getToken() {
  return localStorage.getItem('qn_token')
}

export function setAuth(data) {
  localStorage.setItem('qn_token', data.token)
  localStorage.setItem('qn_user', JSON.stringify(data))
}

export function clearAuth() {
  localStorage.removeItem('qn_token')
  localStorage.removeItem('qn_user')
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('qn_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  listQuestions: (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString()
    return request(`/questions${q ? `?${q}` : ''}`)
  },
  myQuestions: (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString()
    return request(`/questions/mine/list${q ? `?${q}` : ''}`)
  },
  getQuestion: (id) => request(`/questions/${id}`),
  createQuestion: (payload) => request('/questions', { method: 'POST', body: JSON.stringify(payload) }),
  updateQuestion: (id, payload) => request(`/questions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteQuestion: (id) => request(`/questions/${id}`, { method: 'DELETE' }),
  createAnswer: (id, payload) => request(`/questions/${id}/answers`, { method: 'POST', body: JSON.stringify(payload) }),
  generateAutoAnswer: (id, payload = {}) => request(`/questions/${id}/auto-answer`, { method: 'POST', body: JSON.stringify(payload) }),
  deleteAnswer: (questionId, answerId) => request(`/questions/${questionId}/answers/${answerId}`, { method: 'DELETE' }),
  resolveQuestion: (id) => request(`/questions/${id}/resolve`, { method: 'PATCH' }),
}
