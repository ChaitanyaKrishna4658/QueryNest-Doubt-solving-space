import { useState } from 'react'

function AuthPage({ onLogin, onRegister, error }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' })
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await onLogin({ email: form.email, password: form.password })
      } else {
        await onRegister(form)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page auth-page">
      <div className="auth-layout">
        <div className="auth-aside">
          <p className="eyebrow">Welcome to QueryNest</p>
          <h1>Where doubts turn into understanding.</h1>
          <p>Join as a student to ask questions, or as faculty to guide learners with clear answers.</p>
          <ul className="auth-points">
            <li>Ask subject-specific doubts</li>
            <li>Get answers from faculty</li>
            <li>Track what’s resolved</li>
          </ul>
        </div>

        <div className="auth-card">
          <div className="auth-tabs">
            <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Log in</button>
            <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>Create account</button>
          </div>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-sub">{mode === 'login' ? 'Log in to post and track your questions.' : 'It only takes a moment to get started.'}</p>
          {error && <p className="error">{error}</p>}
          <form className="form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <label>
                Full name
                <input name="name" value={form.name} onChange={handleChange} required placeholder="Your name" />
              </label>
            )}
            <label>
              Email address
              <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@college.edu" />
            </label>
            <label>
              Password
              <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} placeholder="At least 6 characters" />
            </label>
            {mode === 'register' && (
              <label>
                I am a
                <select name="role" value={form.role} onChange={handleChange}>
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                </select>
              </label>
            )}
            <button className="primary-btn" type="submit" disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>
          <p className="muted small auth-switch">
            {mode === 'login' ? "New here? " : 'Already have an account? '}
            <button className="link-btn" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </button>
          </p>
        </div>
      </div>
    </main>
  )
}

export default AuthPage
