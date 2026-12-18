import { useEffect, useState } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import AuthPage from './pages/AuthPage'
import QuestionsPage from './pages/QuestionsPage'
import { api, getStoredUser, setAuth, clearAuth, getToken } from './api/client'

function getPageFromHash() {
  const h = window.location.hash.replace('#', '').split('?')[0]
  if (['home', 'questions', 'login'].includes(h)) return h
  return 'home'
}

function getQuestionIntent() {
  const hash = window.location.hash
  if (hash.includes('ask=1')) return 'ask'
  return 'browse'
}

function App() {
  const [page, setPage] = useState(getPageFromHash())
  const [questionIntent, setQuestionIntent] = useState(getQuestionIntent())
  const [user, setUser] = useState(getStoredUser())
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    const onHash = () => {
      setPage(getPageFromHash())
      setQuestionIntent(getQuestionIntent())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const token = getToken()
    if (!token) return
    api.me().then((u) => {
      const stored = getStoredUser()
      if (stored) setUser({ ...stored, ...u })
    }).catch(() => {
      clearAuth()
      setUser(null)
    })
  }, [])

  const navigate = (p, options = {}) => {
    const hash = p === 'questions' && options.intent === 'ask' ? 'questions?ask=1' : p
    window.location.hash = hash
    setPage(p)
    setQuestionIntent(p === 'questions' && options.intent === 'ask' ? 'ask' : 'browse')
    setAuthError('')
  }

  const handleLogin = async (payload) => {
    setAuthError('')
    try {
      const data = await api.login(payload)
      setAuth(data)
      setUser(data)
      navigate('questions')
    } catch (err) {
      setAuthError(err.message)
    }
  }

  const handleRegister = async (payload) => {
    setAuthError('')
    try {
      const data = await api.register(payload)
      setAuth(data)
      setUser(data)
      navigate('questions')
    } catch (err) {
      setAuthError(err.message)
    }
  }

  const handleLogout = () => {
    clearAuth()
    setUser(null)
    navigate('home')
  }

  return (
    <div className="app">
      <Navbar user={user} currentPage={page} onNavigate={navigate} onLogout={handleLogout} />
      {page === 'home' && <Home user={user} onNavigate={navigate} />}
      {page === 'questions' && <QuestionsPage user={user} intent={questionIntent} onRequireAuth={() => navigate('login')} />}
      {page === 'login' && <AuthPage onLogin={handleLogin} onRegister={handleRegister} error={authError} />}
      <Footer />
    </div>
  )
}

export default App
