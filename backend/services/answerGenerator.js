const DEFAULTS = {
  openai: { url: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini' },
  groq: { url: 'https://api.groq.com/openai/v1/chat/completions', model: 'llama-3.1-8b-instant' },
}

const GROQ_FALLBACK_MODELS = ['llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3-32b']

const resolveConfig = () => {
  const apiKey = (process.env.AI_API_KEY || '').trim()
  let apiUrl = (process.env.AI_API_URL || '').trim()
  let model = (process.env.AI_MODEL || '').trim()
  const isGroq = apiKey.startsWith('gsk_') || apiUrl.includes('groq.com')
  const defaults = isGroq ? DEFAULTS.groq : DEFAULTS.openai

  if (!apiUrl) apiUrl = defaults.url
  if (isGroq && apiUrl.includes('api.openai.com')) apiUrl = defaults.url

  if (!model) model = defaults.model
  if (isGroq && model === DEFAULTS.openai.model) model = defaults.model

  return { apiKey, apiUrl, model, isGroq }
}

const buildSystemPrompt = () => `You are QueryNest AI, an academic doubt-solving assistant for college students and faculty.

Your job is to give precise, relevant, correct answers like a good tutor.

Rules:
- Understand the complete question, not just keywords. Address exactly what the student asked.
- Explain concepts in simple language.
- Include a real-life example when it helps understanding.
- For technical, mathematical, coding, or step-based questions, give a clear step-by-step explanation.
- Support any academic subject.
- Use follow-up conversation context when provided so answers stay consistent and do not repeat unnecessarily.
- Avoid generic, irrelevant, or repeated answers. Be specific to the question.
- If the question is unclear, incomplete, or missing key information needed for a correct answer, ask for clarification. Briefly say what is unclear and list the specific details needed.
- Format the answer in plain text with short headings/labels and numbered steps when useful. Do not use markdown fences.

Return ONLY a valid JSON object (no extra text) with this shape:
{"answer":"your full answer here","needsClarification":false}
Set needsClarification to true when you are asking the student to clarify the question.`

const buildUserPrompt = ({ title, description, subject, followUp }) => {
  const parts = [
    `Subject: ${subject || 'Not specified'}`,
    `Question title: ${title || 'Not specified'}`,
    `Question details: ${description || 'Not specified'}`,
  ]
  if (followUp) parts.push(`Follow-up question from student: ${followUp}`)
  return parts.join('\n')
}

const toHistoryMessages = (history = []) =>
  history
    .filter((m) => m && m.content && (m.role === 'user' || m.role === 'assistant'))
    .slice(-12)
    .map((m) => ({ role: m.role, content: String(m.content) }))

const extractJson = (text) => {
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return null
    try {
      return JSON.parse(match[0])
    } catch {
      return null
    }
  }
}

const callModel = async ({ apiUrl, apiKey, model, messages }) => {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 45000)
  let response
  try {
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 900,
      }),
      signal: controller.signal,
    })
  } catch (error) {
    clearTimeout(timeout)
    if (error.name === 'AbortError') throw new Error('AI service timed out. Please try again.')
    throw new Error(`AI service request failed: ${error.message}`)
  }
  clearTimeout(timeout)

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const msg = data?.error?.message || data?.message || `AI request failed (${response.status})`
    const err = new Error(msg)
    err.status = response.status
    err.code = data?.error?.code
    throw err
  }

  const content = data?.choices?.[0]?.message?.content?.trim()
  if (!content) throw new Error('AI returned an empty response')
  return content
}

const generateAnswer = async ({ title, description, subject, history = [], followUp = '' } = {}) => {
  const { apiKey, apiUrl, model, isGroq } = resolveConfig()

  if (!apiKey) {
    return {
      answer:
        'AI answer is not configured yet. Please add AI_API_KEY (and optionally AI_MODEL, AI_API_URL) to the backend .env file, then try generating the answer again.',
      needsClarification: true,
      topic: null,
      confident: false,
    }
  }

  const messages = [
    { role: 'system', content: buildSystemPrompt() },
    ...toHistoryMessages(history),
    { role: 'user', content: buildUserPrompt({ title, description, subject, followUp }) },
  ]

  const modelsToTry = [model]
  if (isGroq) {
    for (const m of GROQ_FALLBACK_MODELS) {
      if (!modelsToTry.includes(m)) modelsToTry.push(m)
    }
  }

  let content
  let lastError
  for (const m of modelsToTry) {
    try {
      content = await callModel({ apiUrl, apiKey, model: m, messages })
      break
    } catch (error) {
      lastError = error
      const msg = (error.message || '').toLowerCase()
      const modelIssue = msg.includes('model') && (msg.includes('does not exist') || msg.includes('not found') || msg.includes('not supported') || msg.includes('decommissioned') || msg.includes('no access'))
      if (!modelIssue) throw error
    }
  }
  if (!content) throw lastError || new Error('AI request failed')

  const parsed = extractJson(content)
  const answer = (parsed && typeof parsed.answer === 'string' ? parsed.answer : content).trim()
  const needsClarification = Boolean(parsed && parsed.needsClarification)

  return {
    answer,
    needsClarification,
    topic: 'ai',
    confident: !needsClarification,
  }
}

module.exports = { generateAnswer }
