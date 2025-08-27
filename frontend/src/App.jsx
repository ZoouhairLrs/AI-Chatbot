import React, { useEffect, useMemo, useState } from 'react'
import ChatBubble from './components/ChatBubble.jsx'
import { askBackend } from './services/api.js'

const QUESTIONS = [
  { id: 'q1', text: 'What are the main causes of climate change?' },
  { id: 'q2', text: 'What are the benefits of AI in education?' },
]

export default function App() {
  const DEBUG = import.meta.env.VITE_DEBUG === 'true'
  const [messages, setMessages] = useState([
    { id: 'm0', role: 'bot', text: QUESTIONS[0].text },
  ])
  const [current, setCurrent] = useState(0)
  const [input, setInput] = useState('')
  const [scores, setScores] = useState({})
  const [loading, setLoading] = useState(false)
  const [finished, setFinished] = useState(false)
  const [open, setOpen] = useState(false)

  const progress = useMemo(() => {
    const answered = Object.keys(scores).length
    return answered === 0 ? 0 : answered === 1 ? 50 : 100
  }, [scores])

  const totalScore = useMemo(() => {
    return Object.values(scores).reduce((a, b) => a + b, 0)
  }, [scores])

  const badge = useMemo(() => {
    if (Object.keys(scores).length < QUESTIONS.length) return null
    const avg = totalScore / QUESTIONS.length
    if (avg < 3) return '🌱 Keep Learning'
    if (avg < 5) return '🔥 Good Learner'
    return '🏆 Excellent Answer'
  }, [scores, totalScore])

  useEffect(() => {
    if (!DEBUG) return
    console.debug('[Chat] messages', messages)
    console.debug('[Chat] scores', scores)
    console.debug('[Chat] current index', current)
  }, [messages, scores, current, DEBUG])

  async function handleSend(e) {
    e.preventDefault()
    if (!input.trim() || loading || finished) return

    const question = QUESTIONS[current]
    const userText = input.trim()
    setInput('')
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: 'user', text: userText },
    ])

    try {
      setLoading(true)
      const res = await askBackend({ questionId: question.id, answer: userText })
      setScores((prev) => ({ ...prev, [question.id]: res.score }))
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: 'feedback', text: `Score: ${res.score}/5 — ${res.feedback}` },
      ])
      const next = current + 1
      if (next < QUESTIONS.length) {
        setCurrent(next)
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), role: 'bot', text: QUESTIONS[next].text },
        ])
      } else {
        setFinished(true)
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: 'feedback', text: `Error: ${err.message}` },
      ])
    } finally {
      setLoading(false)
    }
  }

  function handleRestart() {
    setMessages([{ id: 'm0', role: 'bot', text: QUESTIONS[0].text }])
    setCurrent(0)
    setInput('')
    setScores({})
    setFinished(false)
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {/* Floating Circular Chat Button */}
      <button
        aria-label="Open Chatbot"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-neutral-200 text-neutral-900 shadow-xl border border-neutral-300 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
          <path d="M7 8.25h10.5M7 12h7.5M21 12c0 4.556-4.477 8.25-10 8.25-.906 0-1.782-.107-2.612-.307-.315-.077-.473-.116-.62-.13a2.25 2.25 0 0 0-1.15.225c-.33.154-.641.386-1.263.85-.87.66-1.305.99-1.63.95a.75.75 0 0 1-.52-.283C2.06 21.92 2.41 21 3.11 19.16A8.25 8.25 0 0 1 2 12C2 7.444 6.477 3.75 12 3.75S21 7.444 21 12Z" />
        </svg>
      </button>

      {/* Modal Overlay */}
      <div className={`fixed inset-0 z-30 ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}>
        {/* Backdrop */}
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/60 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Centered Chat Panel with animation */}
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div
            className={`w-full max-w-3xl bg-neutral-900 rounded-2xl shadow-2xl border border-neutral-800 flex flex-col h-[85vh] transform transition-all duration-200 ${open ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'}`}
            role="dialog"
            aria-modal="true"
          >
            <header className="p-4 border-b border-neutral-800 flex items-center justify-between">
              <h1 className="text-lg font-semibold text-neutral-100">EdTech Chatbot</h1>
              <div className="flex items-center gap-3">
                <div className="w-40">
                  <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
                    <div className="bg-neutral-200 h-2 transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-xxs text-neutral-400 mt-1">{progress}%</p>
                </div>
                {badge && (
                  <span className="text-base">{badge}</span>
                )}
                <button
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="h-9 w-9 rounded-full border border-neutral-700 bg-neutral-800 text-neutral-200 hover:bg-neutral-700 flex items-center justify-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                    <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </header>

            <main className="flex-1 overflow-y-auto p-6">

              {/* Loading animation for first answer */}
              {loading && current === 0 && (
                <div className="flex w-full my-2 justify-center items-center">
                  <div className="mx-auto w-full max-w-2xl px-5 py-3 rounded-2xl text-sm text-center shadow bg-blue-900/40 text-blue-200 border border-blue-800 flex flex-col items-center">
                    <div className="mb-2 animate-spin h-8 w-8 border-4 border-blue-400 border-t-transparent rounded-full"></div>
                    <span>Evaluating your answer...</span>
                  </div>
                </div>
              )}


              {messages.map((m, idx) => {
                // Extract score if feedback
                let score = undefined
                if (m.role === 'feedback') {
                  const match = m.text.match(/Score: (\d+)\/5/)
                  if (match) score = Number(match[1])
                }
                return <ChatBubble key={m.id} role={m.role} score={score}>{m.text}</ChatBubble>
              })}

              {/* Typing indicator for bot */}
              {loading && !finished && (
                <div className="flex w-full my-2 items-end justify-start">
                  <div className="flex-shrink-0 mr-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center shadow-lg">
                      <span className="text-white text-lg font-bold">🤖</span>
                    </div>
                  </div>
                  <div className="mx-0 w-full max-w-2xl px-5 py-3 rounded-2xl text-sm text-left shadow-lg bg-blue-900/60 text-neutral-100 border border-blue-800 backdrop-blur-md animate-pulse flex items-center gap-2">
                    <span className="inline-block w-2 h-2 bg-neutral-300 rounded-full animate-bounce"></span>
                    <span className="inline-block w-2 h-2 bg-neutral-300 rounded-full animate-bounce delay-100"></span>
                    <span className="inline-block w-2 h-2 bg-neutral-300 rounded-full animate-bounce delay-200"></span>
                    <span className="ml-2">Bot is typing...</span>
                  </div>
                </div>
              )}

              {finished && (
                <div className="mt-6 w-full max-w-2xl mx-auto rounded-2xl border border-neutral-800 bg-neutral-900 p-5 text-center">
                  <h2 className="text-lg font-semibold mb-2">Results</h2>
                  <p className="text-neutral-300 mb-1">Average Score: {(totalScore / QUESTIONS.length).toFixed(1)} / 5</p>
                  <p className="text-neutral-300 mb-4">Badge: {badge}</p>
                  <button onClick={handleRestart} className="px-4 py-2 rounded-xl bg-neutral-200 text-neutral-900 hover:bg-white">Restart</button>
                </div>
              )}
            </main>

            {!finished && (
              <form onSubmit={handleSend} className="p-4 border-t border-neutral-800 flex gap-2 items-center bg-gradient-to-r from-neutral-900/80 to-blue-900/60">
                <input
                  type="text"
                  className="flex-1 rounded-xl border border-neutral-700 bg-neutral-800/80 text-neutral-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-neutral-500 shadow-lg"
                  placeholder={current < QUESTIONS.length ? 'Type your answer...' : 'All questions completed'}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={current >= QUESTIONS.length || loading}
                />
                <button
                  type="submit"
                  disabled={current >= QUESTIONS.length || loading}
                  className="bg-gradient-to-br from-blue-400 to-blue-700 text-white px-5 py-2 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 mr-1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                  {loading ? 'Sending...' : current < QUESTIONS.length - 1 ? 'Send' : 'Finish'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


