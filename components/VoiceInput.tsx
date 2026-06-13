'use client'

import { useState, useRef, useEffect } from 'react'
import type { Language, TranslationKey } from '@/lib/types'

interface Props {
  lang: Language
  t: TranslationKey
  onTranscript: (text: string) => void
}

export default function VoiceInput({ lang, t, onTranscript }: Props) {
  const [isRecording, setIsRecording] = useState(false)
  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState('')
  const recognitionRef = useRef<any>(null)
  const isUrdu = lang === 'ur'

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition
    if (SpeechRecognition) setSupported(true)
  }, [])

  function startRecording() {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.lang = (lang === 'ur' || lang === 'roman') ? 'ur-PK' : 'en-US'
    recognition.continuous = false
    recognition.interimResults = true

    recognition.onstart = () => {
      setIsRecording(true)
      setListening(isUrdu ? '...سن رہا ہوں' : lang === 'roman' ? 'Sun raha hoon...' : 'Listening...')
    }

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join('')
      setListening(transcript)

      if (event.results[event.results.length - 1].isFinal) {
        onTranscript(transcript + ' ')
        setListening('')
        setIsRecording(false)
      }
    }

    recognition.onerror = () => {
      setIsRecording(false)
      setListening('')
    }

    recognition.onend = () => {
      setIsRecording(false)
      setListening('')
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  function stopRecording() {
    recognitionRef.current?.stop()
    setIsRecording(false)
    setListening('')
  }

  if (!supported) return null

  return (
    <div className="relative">
      <button
        id="voice-input-btn"
        onClick={isRecording ? stopRecording : startRecording}
        className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
          isRecording
            ? 'bg-red-500 hover:bg-red-600 recording-pulse shadow-lg shadow-red-200 dark:shadow-red-900/40'
            : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
        }`}
        title={isUrdu ? 'آواز سے سوال کریں' : lang === 'roman' ? 'Awaaz se sawaal karein' : 'Voice input'}
      >
        {isRecording ? (
          <span className="text-white text-lg">⏹</span>
        ) : (
          <svg className="w-5 h-5 text-slate-600 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>

      {/* Live transcript tooltip */}
      {listening && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 dark:bg-slate-700 text-white text-xs rounded-lg whitespace-nowrap max-w-48 overflow-hidden text-ellipsis shadow-lg z-50">
          {listening}
        </div>
      )}
    </div>
  )
}
