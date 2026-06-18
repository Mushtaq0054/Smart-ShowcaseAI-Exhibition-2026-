'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getProjectById } from '@/lib/firebase'
import { buildFirstMessage } from '@/lib/gemini'
import type { Project, ChatMessage, Language } from '@/lib/types'
import { translations } from '@/lib/translations'
import ChatMessageBubble from '@/components/ChatMessage'
import TypingIndicator from '@/components/TypingIndicator'
import VoiceInput from '@/components/VoiceInput'
import SuggestedQuestions from '@/components/SuggestedQuestions'
import StarRating from '@/components/StarRating'
import Link from 'next/link'

export default function ProjectChatPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isPendingResponse, setIsPendingResponse] = useState(false)
  const [lang, setLang] = useState<Language>('en')
  const [dark, setDark] = useState(true)
  const [showSuggested, setShowSuggested] = useState(true)
  const [showRating, setShowRating] = useState(false)
  const [rated, setRated] = useState(false)
  const [aiMessageCount, setAiMessageCount] = useState(0)
  const [error, setError] = useState('')
  const [visitTracked, setVisitTracked] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const t = translations[lang]
  const isUrdu = lang === 'ur'

  // Load preferences and project
  useEffect(() => {
    async function loadProject() {
      try {
        const p = await getProjectById(projectId)
        if (!p) {
          router.push('/')
          return
        }
        setProject(p)

        // Determine language from query string, local storage, or fallback
        const searchParams = new URLSearchParams(window.location.search)
        const urlLang = searchParams.get('lang') as Language | null
        const savedLang = urlLang || (localStorage.getItem('lang') as Language) || 'en'
        const finalLang: Language = (savedLang === 'en' || savedLang === 'ur' || savedLang === 'roman') ? savedLang : 'en'

        setLang(finalLang)
        localStorage.setItem('lang', finalLang)
        setDark(true)
        document.documentElement.classList.add('dark')
        if (finalLang === 'ur') {
          document.body.setAttribute('dir', 'rtl')
        } else {
          document.body.removeAttribute('dir')
        }

        // Auto-send first message in the correct language
        const firstMsg: ChatMessage = {
          role: 'model',
          content: buildFirstMessage(p, finalLang),
          timestamp: Date.now(),
        }
        setMessages([firstMsg])
        setAiMessageCount(1)
      } catch {
        setError('Failed to load project. Please go back and try again.')
      } finally {
        setLoading(false)
      }
    }
    loadProject()
  }, [projectId, router])

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  // Show rating after 3rd AI message
  useEffect(() => {
    if (aiMessageCount >= 3 && !rated) {
      setShowRating(true)
    }
  }, [aiMessageCount, rated])

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || isTyping) return

      // Track visit on the first sent message (start of chat)
      if (!visitTracked && projectId) {
        setVisitTracked(true)
        fetch('/api/analytics/visit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectId }),
        }).catch(() => {})
      }

      setShowSuggested(false)
      setInput('')

      const userMsg: ChatMessage = {
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
      }

      setMessages((prev) => [...prev, userMsg])
      setIsTyping(true)
      setIsPendingResponse(true)
      setError('')

      try {
        const history = messages.map((m) => ({ role: m.role, content: m.content }))
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId,
            message: trimmed,
            conversationHistory: [...history, { role: 'user', content: trimmed }],
            language: lang,
          }),
        })

        if (!res.ok) throw new Error('API error')

        const data = await res.json()
        setIsPendingResponse(false)

        // Typewriter animation
        const fullReply = data.reply
        const aiMsgId = Date.now()
        const aiMsg: ChatMessage & { tempId?: number } = {
          role: 'model',
          content: '',
          timestamp: Date.now(),
          tempId: aiMsgId,
        }
        setMessages((prev) => [...prev, aiMsg])
        setAiMessageCount((c) => c + 1)

        let currentText = ''
        const chars = Array.from(fullReply)
        let index = 0

        await new Promise<void>((resolve) => {
          const interval = setInterval(() => {
            if (index < chars.length) {
              currentText += chars[index]
              setMessages((prev) =>
                prev.map((m) =>
                  m.role === 'model' && (m as any).tempId === aiMsgId
                    ? { ...m, content: currentText }
                    : m
                )
              )
              index++
            } else {
              clearInterval(interval)
              resolve()
            }
          }, 15)
        })
      } catch {
        setIsPendingResponse(false)
        const errMsg: ChatMessage = {
          role: 'model',
          content: isUrdu
            ? 'معذرت، کچھ غلط ہوگیا۔ دوبارہ کوشش کریں۔'
            : 'Sorry, something went wrong. Please try again.',
          timestamp: Date.now(),
        }
        setMessages((prev) => [...prev, errMsg])
      } finally {
        setIsPendingResponse(false)
        setIsTyping(false)
        inputRef.current?.focus()
      }
    },
    [isTyping, messages, projectId, isUrdu, lang, visitTracked]
  )

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  function handleLangChange(newLang: Language) {
    setLang(newLang)
    localStorage.setItem('lang', newLang)
    if (newLang === 'ur') {
      document.body.setAttribute('dir', 'rtl')
    } else {
      document.body.removeAttribute('dir')
    }
    // Update welcome message if it's the only message in chat
    if (messages.length === 1 && messages[0].role === 'model' && project) {
      setMessages([
        {
          role: 'model',
          content: buildFirstMessage(project, newLang),
          timestamp: messages[0].timestamp,
        },
      ])
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">{t.loading}</p>
        </div>
      </div>
    )
  }

  if (error && !project) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center p-8">
          <p className="text-red-500 text-lg mb-4">{error}</p>
          <Link href="/" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">
            {t.homeButton}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-transparent transition-colors duration-300">
      {/* Top Navbar */}
      <nav className="flex-shrink-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-2 shadow-sm">
        <Link
          href="/"
          id="home-btn"
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-semibold text-slate-700 dark:text-slate-200 flex-shrink-0 ${isUrdu ? 'font-urdu' : ''}`}
        >
          <span>{isUrdu ? '→' : '←'}</span>
          <span className="hidden sm:inline ml-0.5">{isUrdu ? 'ہوم' : 'Home'}</span>
        </Link>

        <h2 className={`font-bold text-slate-900 dark:text-white text-xs sm:text-base truncate text-center flex-1 min-w-0 ${isUrdu ? 'font-urdu' : ''}`}>
          {project?.title}
        </h2>

        {/* Controls / Segmented Language Selection */}
        <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800/80 p-0.5 rounded-xl border border-slate-200/30 dark:border-slate-700/30 flex-shrink-0">
          {(['en', 'ur', 'roman'] as Language[]).map((l) => {
            const isActive = lang === l
            let label = ''
            let emoji = ''
            if (l === 'en') {
              label = 'English'
              emoji = '🇬🇧'
            } else if (l === 'ur') {
              label = 'اردو'
              emoji = '🇵🇰'
            } else if (l === 'roman') {
              label = 'Roman Urdu'
              emoji = '✍️'
            }

            return (
              <button
                key={l}
                onClick={() => handleLangChange(l)}
                className={`flex items-center gap-0.5 px-1.5 py-1 sm:px-2 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                } ${l === 'ur' ? 'font-urdu' : ''}`}
              >
                <span className="text-xs sm:text-sm">{emoji}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 scrollbar-thin">
        {messages.map((msg, i) => (
          <ChatMessageBubble key={i} message={msg} isUrdu={isUrdu} />
        ))}
        {isPendingResponse && <TypingIndicator isUrdu={isUrdu} text={t.thinking} />}

        {/* Star rating widget */}
        {showRating && !rated && project && (
          <div className="flex justify-center my-4">
            <StarRating
              projectId={project.id}
              lang={lang}
              onRated={() => { setRated(true); setShowRating(false) }}
              t={t}
            />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested questions */}
      {showSuggested && project && (
        <div className="flex-shrink-0 px-4 pb-2">
          <SuggestedQuestions lang={lang} t={t} onSelect={sendMessage} />
        </div>
      )}

      {/* Input Area */}
      <div className="flex-shrink-0 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 p-3 sm:p-4">
        <div className="max-w-3xl mx-auto flex items-end gap-2">
          {/* Voice Input */}
          <VoiceInput
            lang={lang}
            t={t}
            onTranscript={(text) => setInput((prev) => prev + text)}
          />

          {/* Text input */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.inputPlaceholder}
              rows={1}
              dir={isUrdu ? 'rtl' : 'ltr'}
              className={`w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 text-sm max-h-32 ${
                isUrdu ? 'font-urdu text-right' : ''
              }`}
              style={{ height: 'auto', minHeight: '48px' }}
              onInput={(e) => {
                const el = e.currentTarget
                el.style.height = 'auto'
                el.style.height = Math.min(el.scrollHeight, 128) + 'px'
              }}
            />
          </div>

          {/* Send button */}
          <button
            id="send-btn"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isTyping}
            className="flex-shrink-0 w-12 h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-blue-200 dark:hover:shadow-blue-900/40 flex items-center justify-center"
          >
            <svg className="w-5 h-5 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
