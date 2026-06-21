'use client'

import { useState, useEffect } from 'react'
import type { ChatMessage, Language } from '@/lib/types'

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
  lang: Language
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function ChatMessageBubble({ message, lang }: Props) {
  const isUser = message.role === 'user'
  const isUrdu = lang === 'ur'
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices()
    }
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

      if (lang === 'ur') {
        const urduVoice = voices.find(v => v.lang.startsWith('ur-')) || 
                          voices.find(v => v.lang === 'ur') || 
                          voices.find(v => v.lang.startsWith('hi-')) || 
                          voices.find(v => v.lang === 'hi')
        if (urduVoice) utterance.voice = urduVoice
        utterance.rate = 0.9
      } else if (lang === 'roman') {
        // For Roman Urdu, use Hindi or Urdu voice so it pronounces words using Urdu/Hindi phonetic rules!
        const urduVoice = voices.find(v => v.lang.startsWith('ur-')) || 
                          voices.find(v => v.lang === 'ur') || 
                          voices.find(v => v.lang.startsWith('hi-')) || 
                          voices.find(v => v.lang === 'hi')
        if (urduVoice) utterance.voice = urduVoice
        utterance.rate = 0.95
      } else {
        const englishVoice = voices.find(v => v.lang.startsWith('en-US')) || 
                             voices.find(v => v.lang.startsWith('en-GB')) || 
                             voices.find(v => v.lang.startsWith('en-')) || 
                             voices.find(v => v.lang === 'en')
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
        <div className={`bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm text-sm leading-relaxed space-y-2 ${isUrdu ? 'font-urdu text-right rounded-tr-sm rounded-tl-2xl' : ''}`}>
          <div>
            {renderContent(message.content)}
          </div>
          
          {/* TTS Player Action Button Row */}
          <div className={`flex ${isUrdu ? 'justify-start' : 'justify-end'} pt-1.5 border-t border-slate-50 dark:border-slate-700/50 mt-1`}>
            <button
              onClick={handleSpeak}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-700/40 dark:hover:bg-slate-700/80 text-[10px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all active:scale-95 border border-slate-100/50 dark:border-slate-700/30 shadow-sm"
              title={isPlaying ? "Stop Speaking / روکیں" : "Listen / سنیں"}
            >
              <span>{isPlaying ? '⏹️' : '🔊'}</span>
              <span className={isUrdu ? 'font-urdu' : ''}>
                {isPlaying 
                  ? (lang === 'ur' ? 'روکیں' : lang === 'roman' ? 'Rokein' : 'Stop')
                  : (lang === 'ur' ? 'آواز میں سنیں' : lang === 'roman' ? 'Awaaz mein sunein' : 'Text to Speech')
                }
              </span>
            </button>
          </div>
        </div>
        <p className={`text-xs text-slate-400 mt-1 ${isUrdu ? 'text-right' : 'text-left'}`}>
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  )
}
