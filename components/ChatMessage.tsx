'use client'

import { useState, useEffect } from 'react'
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
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const handleSpeak = () => {
    try {
      if (!('speechSynthesis' in window)) return

      if (window.speechSynthesis.speaking && isPlaying) {
        window.speechSynthesis.cancel()
        setIsPlaying(false)
        return
      }

      window.speechSynthesis.cancel() // Stop any previous speech

      const cleanText = message.content
        .replace(/\*\*/g, '')
        .replace(/[-\s]+/g, ' ')
        .trim()

      const utterance = new SpeechSynthesisUtterance(cleanText)
      const voices = window.speechSynthesis.getVoices()

      if (isUrdu) {
        // Fallback to Hindi or other Urdu-compatible Indian/Pakistani languages if Urdu voice is missing
        const urduVoice = voices.find(v => v.lang.startsWith('ur')) || voices.find(v => v.lang.startsWith('hi'))
        if (urduVoice) utterance.voice = urduVoice
        utterance.rate = 0.9
      } else {
        const englishVoice = voices.find(v => v.lang.startsWith('en'))
        if (englishVoice) utterance.voice = englishVoice
        utterance.rate = 1.0
      }

      utterance.onstart = () => setIsPlaying(true)
      utterance.onend = () => setIsPlaying(false)
      utterance.onerror = () => setIsPlaying(false)

      window.speechSynthesis.speak(utterance)
    } catch (e) {
      console.error(e)
    }
  }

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
        <div className={`bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm text-sm leading-relaxed space-y-1 relative group ${isUrdu ? 'font-urdu text-right rounded-tr-sm rounded-tl-2xl' : ''}`}>
          <div className={`${isUrdu ? 'pl-8' : 'pr-8'}`}>
            {renderContent(message.content)}
          </div>
          <button
            onClick={handleSpeak}
            className={`absolute top-2.5 ${isUrdu ? 'left-2.5' : 'right-2.5'} w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-655 text-slate-655 dark:text-slate-300 flex items-center justify-center text-xs opacity-60 hover:opacity-100 transition-all active:scale-95`}
            title={isPlaying ? "Stop / روکیں" : "Listen / سنیں"}
          >
            {isPlaying ? '⏹️' : '🔊'}
          </button>
        </div>
        <p className={`text-xs text-slate-400 mt-1 ${isUrdu ? 'text-right' : 'text-left'}`}>
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  )
}
