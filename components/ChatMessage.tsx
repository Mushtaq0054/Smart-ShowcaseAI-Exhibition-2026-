'use client'

import type { ChatMessage } from '@/lib/types'

// Simple markdown-like rendering without react-markdown dependency
function renderContent(text: string) {
  // Convert **bold** to strong, bullet points, etc.
  const lines = text.split('\n')
  return lines.map((line, i) => {
    // Bold
    const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Bullet
    if (line.startsWith('  - ') || line.startsWith('- ')) {
      return (
        <li key={i} className="ml-4" dangerouslySetInnerHTML={{ __html: formatted.replace(/^[-\s]+/, '') }} />
      )
    }
    if (line.trim() === '') return <br key={i} />
    return <p key={i} dangerouslySetInnerHTML={{ __html: formatted }} />
  })
}

interface Props {
  message: ChatMessage
  isUrdu: boolean
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function ChatMessageBubble({ message, isUrdu }: Props) {
  const isUser = message.role === 'user'

  if (isUser) {
    return (
      <div className={`flex justify-end mb-3 message-user ${isUrdu ? 'flex-row-reverse justify-start' : ''}`}>
        <div className="max-w-[80%] sm:max-w-[65%]">
          <div className={`bg-blue-600 text-white px-4 py-3 rounded-2xl rounded-br-sm text-sm leading-relaxed ${isUrdu ? 'font-urdu text-right rounded-2xl rounded-bl-sm' : ''}`}>
            {message.content}
          </div>
          <p className={`text-xs text-slate-400 mt-1 ${isUrdu ? 'text-left' : 'text-right'}`}>
            {formatTime(message.timestamp)}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex items-start gap-2 mb-3 message-ai ${isUrdu ? 'flex-row-reverse' : ''}`}>
      {/* AI Avatar */}
      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-sm shadow-sm">
        🤖
      </div>
      <div className="max-w-[80%] sm:max-w-[65%]">
        <div className={`bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm text-sm leading-relaxed space-y-1 ${isUrdu ? 'font-urdu text-right rounded-tr-sm rounded-tl-2xl' : ''}`}>
          {renderContent(message.content)}
        </div>
        <p className={`text-xs text-slate-400 mt-1 ${isUrdu ? 'text-right' : 'text-left'}`}>
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  )
}
