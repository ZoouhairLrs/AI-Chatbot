import React from 'react'

export default function ChatBubble({ role, children }) {
  const isUser = role === 'user'
  const isFeedback = role === 'feedback'

  const base = 'w-full max-w-2xl px-5 py-3 rounded-2xl text-sm text-center shadow'
  const bg = isFeedback
    ? 'bg-emerald-900/40 text-emerald-200 border border-emerald-800'
    : isUser
      ? 'bg-neutral-800 text-neutral-100 border border-neutral-700'
      : 'bg-neutral-700 text-neutral-100 border border-neutral-600'

  return (
    <div className="flex w-full my-2">
      <div className={`mx-auto ${base} ${bg}`}>{children}</div>
    </div>
  )
}


