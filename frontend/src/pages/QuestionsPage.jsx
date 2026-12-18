import { useEffect, useRef, useState } from 'react'
import { api } from '../api/client'

const emptyForm = { title: '', subject: '', description: '' }

const cleanMarkdown = (text = '') =>
  String(text)
    .replace(/\\([\\`*_{}\[\]()#+\-.!>|])/g, '$1')
    .replace(/\r\n/g, '\n')

const renderInline = (text, keyPrefix) => {
  const nodes = []
  const pattern = /(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g
  let last = 0
  let match
  let i = 0
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const token = match[0]
    const key = `${keyPrefix}-${i++}`
    if (token.startsWith('**')) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('`')) {
      nodes.push(<code key={key} className="ai-inline-code">{token.slice(1, -1)}</code>)
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>)
    }
    last = pattern.lastIndex
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes.length ? nodes : text
}

const parseBlocks = (raw = '') => {
  const lines = cleanMarkdown(raw).split('\n')
  const blocks = []
  let para = []
  let list = null

  const flushPara = () => {
    const text = para.join(' ').trim()
    if (text) blocks.push({ type: 'p', text })
    para = []
  }
  const flushList = () => {
    if (list && list.items.length) blocks.push(list)
    list = null
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      flushPara()
      flushList()
      continue
    }
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/)
    const numbered = trimmed.match(/^(\d+)[.)\]]\s+(.*)$/)
    const bullet = trimmed.match(/^[-*•]\s+(.*)$/)
    const boldOnly = trimmed.match(/^\*\*(.+)\*\*$/)

    if (headingMatch) {
      flushPara(); flushList()
      const hText = headingMatch[2].trim()
      const hNum = hText.match(/^(\d+)[.)\]]\s+(.*)$/)
      if (hNum) blocks.push({ type: 'heading', text: hNum[2], level: headingMatch[1].length, numbered: true, number: hNum[1] })
      else blocks.push({ type: 'heading', text: hText, level: headingMatch[1].length, numbered: false })
      continue
    }
    if (numbered) {
      const content = numbered[2].trim()
      const boldInner = content.match(/^\*\*(.+)\*\*:?\s*$/)
      const isHeading = !!boldInner || (!list && (content.length < 90 || /:$/.test(content)))
      if (isHeading && (!list || list.type !== 'ol')) {
        flushPara(); flushList()
        blocks.push({ type: 'heading', text: boldInner ? boldInner[1].trim() : content, level: 3, numbered: true, number: numbered[1] })
        continue
      }
      flushPara()
      if (!list || list.type !== 'ol') { flushList(); list = { type: 'ol', items: [] } }
      list.items.push(content)
      continue
    }
    if (bullet) {
      flushPara()
      if (!list || list.type !== 'ul') { flushList(); list = { type: 'ul', items: [] } }
      list.items.push(bullet[1].trim())
      continue
    }
    if (boldOnly && boldOnly[1].length < 140) {
      flushPara(); flushList()
      const inner = boldOnly[1].trim()
      const innerNum = inner.match(/^(\d+)[.)\]]\s+(.*)$/)
      if (innerNum) blocks.push({ type: 'heading', text: innerNum[2], level: 3, numbered: true, number: innerNum[1] })
      else blocks.push({ type: 'heading', text: inner, level: 3, numbered: false })
      continue
    }
    flushList()
    para.push(trimmed)
  }
  flushPara(); flushList()
  return blocks
}

function AiAnswerContent({ body }) {
  const blocks = parseBlocks(body)
  if (!blocks.length) return null
  return (
    <div className="ai-answer-text">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          return (
            <div key={index} className={`ai-section-heading ${block.numbered ? 'ai-section-numbered' : ''}`}>
              {block.numbered && <span className="ai-section-num">{block.number}.</span>}
              <span className="ai-section-title">{renderInline(block.text, `h-${index}`)}</span>
            </div>
          )
        }
        if (block.type === 'ol') {
          return (
            <ol key={index} className="ai-list ai-list-ol">
              {block.items.map((item, i) => <li key={i}>{renderInline(item, `ol-${index}-${i}`)}</li>)}
            </ol>
          )
        }
        if (block.type === 'ul') {
          return (
            <ul key={index} className="ai-list ai-list-ul">
              {block.items.map((item, i) => <li key={i}>{renderInline(item, `ul-${index}-${i}`)}</li>)}
            </ul>
          )
        }
        return <p key={index} className="ai-paragraph">{renderInline(block.text, `p-${index}`)}</p>
      })}
    </div>
  )
}

function QuestionsPage({ user, intent, onRequireAuth }) {
  const [questions, setQuestions] = useState([])
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [answer, setAnswer] = useState('')
  const [followUp, setFollowUp] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [mineOnly, setMineOnly] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState(emptyForm)
  const [generating, setGenerating] = useState(false)
  const askRef = useRef(null)

  const flash = (msg) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 2500)
  }

  const loadQuestions = async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (filter !== 'all') params.status = filter
      if (search.trim()) params.q = search.trim()
      const data = mineOnly && user ? await api.myQuestions(params) : await api.listQuestions(params)
      setQuestions(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadDetail = async (id) => {
    try {
      const data = await api.getQuestion(id)
      setDetail(data)
      setSelected(id)
      setEditing(false)
      setFollowUp('')
      setEditForm({ title: data.question.title, subject: data.question.subject, description: data.question.description })
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { loadQuestions() }, [filter, mineOnly, search]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (intent === 'ask' && askRef.current) {
      askRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
      const first = askRef.current.querySelector('input')
      if (first) first.focus()
    }
  }, [intent])

  const handleAsk = async (e) => {
    e.preventDefault()
    if (!user) return onRequireAuth()
    setError('')
    setGenerating(true)
    try {
      const created = await api.createQuestion(form)
      setForm(emptyForm)
      await loadQuestions()
      await loadDetail(created._id)
      flash('Question posted. AI answer generated below it.')
    } catch (err) {
      setError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  const handleGenerateAnswer = async (id, followUpText = '') => {
    if (!user) return onRequireAuth()
    setError('')
    setGenerating(true)
    try {
      await api.generateAutoAnswer(id, followUpText ? { followUp: followUpText } : {})
      await loadDetail(id)
      await loadQuestions()
      flash(followUpText ? 'Follow-up answered.' : 'AI answer generated.')
    } catch (err) {
      setError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  const handleFollowUp = async (e) => {
    e.preventDefault()
    if (!detail || !followUp.trim()) return
    const text = followUp.trim()
    setFollowUp('')
    await handleGenerateAnswer(detail.question._id, text)
  }

  const handleAnswer = async (e) => {
    e.preventDefault()
    if (!user) return onRequireAuth()
    if (!detail) return
    setError('')
    try {
      await api.createAnswer(detail.question._id, { body: answer })
      setAnswer('')
      await loadDetail(detail.question._id)
      await loadQuestions()
      flash('Answer posted.')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleResolve = async (id) => {
    try {
      await api.resolveQuestion(id)
      await loadQuestions()
      if (selected === id) await loadDetail(id)
      flash('Question marked as resolved.')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Delete this question and its answers?')) return
    try {
      await api.deleteQuestion(id)
      if (selected === id) { setSelected(null); setDetail(null) }
      await loadQuestions()
      flash('Question deleted.')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleUpdateQuestion = async (e) => {
    e.preventDefault()
    if (!detail) return
    try {
      await api.updateQuestion(detail.question._id, editForm)
      setEditing(false)
      await loadDetail(detail.question._id)
      await loadQuestions()
      flash('Question updated.')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeleteAnswer = async (answerId) => {
    if (!detail) return
    if (!window.confirm('Delete this answer?')) return
    try {
      await api.deleteAnswer(detail.question._id, answerId)
      await loadDetail(detail.question._id)
      flash('Answer deleted.')
    } catch (err) {
      setError(err.message)
    }
  }

  const onSearchSubmit = (e) => {
    e.preventDefault()
    setSearch(searchInput)
  }

  const isOwner = user && detail && user._id === detail.question.askedBy?._id
  const autoAnswer = detail?.answers?.find((a) => a.source === 'auto')
  const facultyAnswers = detail?.answers?.filter((a) => a.source !== 'auto') || []

  return (
    <main className="page questions-page">
      <div className="questions-header">
        <div>
          <p className="eyebrow page-eyebrow">Community knowledge board</p>
          <h1>{intent === 'ask' ? 'Ask a question' : 'Browse questions'}</h1>
          <p className="muted">
            {intent === 'ask'
              ? 'Ask your doubt and get a clear, AI-powered explanation right below it.'
              : 'Browse doubts, get AI explanations, and learn from faculty answers.'}
          </p>
        </div>
        <div className="filter-row">
          <form className="search-form" onSubmit={onSearchSubmit}>
            <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search subject or keyword" />
            <button type="submit" className="secondary-btn search-btn">Search</button>
          </form>
          <label>Filter:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
          {user && (
            <label className="check-label">
              <input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} />
              My questions
            </label>
          )}
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}
      {generating && <p className="notice">Generating a clear AI answer…</p>}

      <div className="questions-layout">
        <section className={`panel ask-panel ${intent === 'ask' ? 'highlight' : ''}`} ref={askRef}>
          <h3>Post a question</h3>
          {!user && <p className="muted small">You need to <button className="link-btn" onClick={onRequireAuth}>log in</button> to post.</p>}
          <form className="form" onSubmit={handleAsk}>
            <label>Title<input name="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Explain normalization in DBMS" /></label>
            <label>Subject<input name="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required placeholder="e.g. DBMS" /></label>
            <label>Description<textarea name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={4} placeholder="Describe your doubt in detail..." /></label>
            <button className="primary-btn" type="submit" disabled={!user || generating}>{generating ? 'Posting…' : 'Post Question'}</button>
          </form>
        </section>

        <section className="panel">
          <h3>{mineOnly ? 'My questions' : 'Recent questions'}</h3>
          {loading ? <p className="muted">Loading questions...</p> : questions.length === 0 ? <p className="muted">No questions found. Try a different search or be the first to ask.</p> : (
            <ul className="question-list">
              {questions.map((q) => (
                <li key={q._id} className={selected === q._id ? 'question-item selected' : 'question-item'} onClick={() => loadDetail(q._id)}>
                  <div className="question-item-top">
                    <span className={`badge ${q.status}`}>{q.status}</span>
                    <span className="subject-tag">{q.subject}</span>
                  </div>
                  <h4>{q.title}</h4>
                  <p className="muted small">by {q.askedBy?.name || 'Unknown'} · {new Date(q.createdAt).toLocaleDateString()}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel detail-panel">
          <h3>Question details</h3>
          {!detail ? <p className="muted">Select a question to view details.</p> : (
            <div className="detail">
              <div className="question-item-top">
                <span className={`badge ${detail.question.status}`}>{detail.question.status}</span>
                <span className="subject-tag">{detail.question.subject}</span>
              </div>

              {!editing ? (
                <>
                  <h2 className="detail-title">{detail.question.title}</h2>
                  <p className="muted small">Asked by {detail.question.askedBy?.name || 'Unknown'} · {new Date(detail.question.createdAt).toLocaleString()}</p>
                  <p className="detail-body">{detail.question.description}</p>
                </>
              ) : (
                <form className="form edit-form" onSubmit={handleUpdateQuestion}>
                  <label>Title<input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} required /></label>
                  <label>Subject<input value={editForm.subject} onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })} required /></label>
                  <label>Description<textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} required rows={4} /></label>
                  <div className="action-row">
                    <button className="primary-btn" type="submit">Save</button>
                    <button type="button" className="secondary-btn" onClick={() => setEditing(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <div className="action-row">
                {user && (isOwner || user.role === 'faculty') && detail.question.status === 'open' && (
                  <button className="secondary-btn" onClick={() => handleResolve(detail.question._id)}>Mark as resolved</button>
                )}
                {isOwner && !editing && <button className="secondary-btn" onClick={() => setEditing(true)}>Edit</button>}
                {isOwner && <button className="danger-btn" onClick={() => handleDeleteQuestion(detail.question._id)}>Delete</button>}
              </div>

              <div className="ai-panel">
                <div className="ai-panel-head">
                  <div>
                    <p className="ai-kicker">QueryNest AI Tutor</p>
                    <p className="muted small">Personalized explanation for this question</p>
                  </div>
                  <span className={`ai-status ${autoAnswer ? 'ready' : detail.question.autoAnswerStatus === 'failed' ? 'failed' : 'pending'}`}>
                    {autoAnswer ? 'Answer ready' : detail.question.autoAnswerStatus === 'failed' ? 'Needs setup' : 'Waiting'}
                  </span>
                </div>

                {!autoAnswer ? (
                  <div className="ai-panel-body ai-empty">
                    <p className="ai-empty-title">
                      {detail.question.autoAnswerStatus === 'failed' ? 'AI answer could not be generated' : 'No AI answer yet'}
                    </p>
                    <p className="muted small">
                      {detail.question.autoAnswerStatus === 'failed'
                        ? 'The AI service returned an error. Confirm backend/.env has a valid AI_API_KEY for the configured provider, restart the backend, then try again.'
                        : 'Generate an instant explanation tailored to this doubt.'}
                    </p>
                    {detail.question.autoAnswerError && (
                      <p className="ai-error-detail">Reason: {detail.question.autoAnswerError}</p>
                    )}
                    {user && isOwner && (
                      <button className="primary-btn ai-generate-btn" onClick={() => handleGenerateAnswer(detail.question._id)} disabled={generating}>
                        {generating ? 'Generating…' : 'Generate AI answer'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="ai-panel-body">
                    <div className="ai-meta-row">
                      <span className="muted small">Generated {new Date(autoAnswer.createdAt).toLocaleString()}</span>
                      {autoAnswer.needsClarification && <span className="ai-clarify-pill">Needs clarification</span>}
                    </div>
                    <div className="ai-answer-scroll" role="region" aria-label="AI answer" tabIndex={0}>
                      <AiAnswerContent body={autoAnswer.body} />
                    </div>
                    {autoAnswer.needsClarification && (
                      <p className="ai-clarify-note">To get a precise answer, add the missing details in a follow-up below.</p>
                    )}
                  </div>
                )}

                {user && isOwner && (
                  <form className="form followup-form ai-followup" onSubmit={handleFollowUp}>
                    <label>Ask a follow-up
                      <textarea value={followUp} onChange={(e) => setFollowUp(e.target.value)} rows={3} placeholder="Add missing details or ask a follow-up question..." />
                    </label>
                    <div className="ai-followup-actions">
                      <button className="secondary-btn" type="submit" disabled={generating || !followUp.trim()}>
                        {generating ? 'Generating…' : 'Send follow-up'}
                      </button>
                      <span className="muted small">Follow-ups use this question's conversation history.</span>
                    </div>
                  </form>
                )}
              </div>

              <h4 className="answers-heading">Faculty answers ({facultyAnswers.length})</h4>
              {facultyAnswers.length === 0 ? <p className="muted">No faculty answers yet. {user?.role === 'faculty' ? 'Be the first to help.' : 'A faculty member can add an answer here.'}</p> : (
                <ul className="answer-list">
                  {facultyAnswers.map((a) => (
                    <li key={a._id} className="answer-item">
                      <div className="answer-top">
                        <p className="answer-meta">
                          <strong>{a.answeredBy?.name || 'Faculty'}</strong>{' '}
                          <span className="muted small">· {a.answeredBy?.role} · {new Date(a.createdAt).toLocaleString()}</span>
                        </p>
                        {user && a.answeredBy?._id === user._id && (
                          <button className="link-btn danger-link" onClick={() => handleDeleteAnswer(a._id)}>Delete</button>
                        )}
                      </div>
                      {a.body.split('\n').map((line, index) => line.trim() ? <p key={index}>{line}</p> : <div key={index} className="answer-spacer" />)}
                    </li>
                  ))}
                </ul>
              )}

              {user?.role === 'faculty' && detail.question.status === 'open' && (
                <form className="form answer-form" onSubmit={handleAnswer}>
                  <label>Your answer<textarea value={answer} onChange={(e) => setAnswer(e.target.value)} required rows={4} placeholder="Write a clear explanation..." /></label>
                  <button className="primary-btn" type="submit">Post Answer</button>
                </form>
              )}
              {user?.role === 'student' && <p className="muted small">AI Tutor answer appears above. Faculty may add a separate answer below.</p>}
              {!user && <p className="muted small"><button className="link-btn" onClick={onRequireAuth}>Log in</button> to ask questions and follow answers.</p>}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default QuestionsPage
