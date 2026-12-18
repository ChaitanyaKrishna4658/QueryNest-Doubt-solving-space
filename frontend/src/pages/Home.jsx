function Home({ user, onNavigate }) {
  const handleAsk = () => {
    if (!user) return onNavigate('login')
    onNavigate('questions', { intent: 'ask' })
  }

  return (
    <main className="page hero">
      <p className="eyebrow">Your campus doubt-solving space</p>
      <h1>
        Every good question
        <span className="accent"> deserves a clear answer.</span>
      </h1>
      <p className="lead">
        QueryNest connects students with faculty so academic doubts get thoughtful,
        subject-specific answers — not lost in group chats.
      </p>
      <div className="hero-actions">
        <button className="primary-btn" onClick={handleAsk}>Ask a question</button>
        <button className="ghost-btn" onClick={() => onNavigate('questions', { intent: 'browse' })}>Browse questions →</button>
      </div>
      <div className="hero-note">
        <span>Built for classrooms, not chaos.</span>
      </div>

      <section className="features">
        <div className="feature-card">
          <div className="feature-icon icon-student" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="M6 10.5V14c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.5"/></svg>
          </div>
          <h3>For students</h3>
          <p>Post your academic doubts, get answers from faculty, and track each question until it’s resolved.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon icon-faculty" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/><path d="M17 4h4v4"/><path d="M21 4l-3.5 3.5"/></svg>
          </div>
          <h3>For faculty</h3>
          <p>See what students are stuck on and respond with clear, subject-specific explanations in one place.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon icon-track" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 11l2 2 4-5"/><path d="M12 21a9 9 0 1 0-9-9c0 1.5.4 2.9 1 4.1L3 21l4.9-1c1.2.6 2.6 1 4.1 1Z"/></svg>
          </div>
          <h3>Nothing gets lost</h3>
          <p>Questions stay organized by subject and status, so the answer is easy to find when you need it again.</p>
        </div>
      </section>
    </main>
  )
}

export default Home
