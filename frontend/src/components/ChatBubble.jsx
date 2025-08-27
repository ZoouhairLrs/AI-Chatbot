

import React from 'react'

const avatarBot = (
  <div className="flex-shrink-0 mr-2">
    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center shadow-lg">
      <span className="text-white text-lg font-bold">🤖</span>
    </div>
  </div>
)
const avatarUser = (
  <div className="flex-shrink-0 ml-2">
    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-neutral-400 to-neutral-700 flex items-center justify-center shadow-lg">
      <span className="text-white text-lg font-bold">🧑</span>
    </div>
  </div>
)

export default function ChatBubble({ role, children, score }) {
  const isUser = role === 'user'
  const isFeedback = role === 'feedback'

  let bg = ''
  if (isFeedback && typeof score === 'number') {
    if (score < 3) bg = 'bg-red-900/40 text-red-200 border border-red-800 backdrop-blur-md'
    else if (score < 5) bg = 'bg-yellow-900/40 text-yellow-200 border border-yellow-800 backdrop-blur-md'
    else bg = 'bg-green-900/40 text-green-200 border border-green-800 backdrop-blur-md'
  } else if (isUser) {
    bg = 'bg-neutral-800/60 text-neutral-100 border border-neutral-700 backdrop-blur-md'
  } else {
    bg = 'bg-blue-900/60 text-neutral-100 border border-blue-800 backdrop-blur-md'
  }

  const base = 'w-full max-w-2xl px-5 py-3 rounded-2xl text-sm text-left shadow-lg transition-all duration-300 animate-fadein'

  return (
    <div className={`flex w-full my-2 items-end ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && avatarBot}
      <div className={`mx-0 ${base} ${bg}`}>{children}</div>
      {isUser && avatarUser}
    </div>
  )
}


