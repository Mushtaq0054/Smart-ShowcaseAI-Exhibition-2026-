'use client'

import type { Language, TranslationKey } from '@/lib/types'

interface Props {
  lang: Language
  t: TranslationKey
  onSelect: (q: string) => void
}

const QUESTIONS = {
  en: [
    'What is this project about?',
    'Who are the team members?',
    'What technologies were used?',
    'What problem does this solve?',
  ],
  ur: [
    'یہ پروجیکٹ کیا کرتا ہے؟',
    'ٹیم میں کون کون ہے؟',
    'کون سی ٹیکنالوجی استعمال ہوئی؟',
    'کیا مسئلہ حل کیا گیا؟',
  ],
  roman: [
    'Yeh project kya karta hai?',
    'Team mein kaun kaun hai?',
    'Kaun si technology use hui hai?',
    'Kya problem solve kiya gaya hai?',
  ],
}

export default function SuggestedQuestions({ lang, t, onSelect }: Props) {
  const questions = QUESTIONS[lang] || QUESTIONS.en
  const isUrdu = lang === 'ur'

  return (
    <div className={`${isUrdu ? 'text-right' : 'text-left'}`}>
      <p className={`text-xs text-slate-400 dark:text-slate-500 mb-2 ${isUrdu ? 'font-urdu' : ''}`}>
        {t.suggestedTitle}
      </p>
      <div className={`flex flex-wrap gap-2 ${isUrdu ? 'justify-end' : 'justify-start'}`}>
        {questions.map((q, i) => (
          <button
            key={i}
            id={`suggested-q-${i}`}
            onClick={() => onSelect(q)}
            className={`px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800 rounded-xl text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors ${
              isUrdu ? 'font-urdu' : ''
            }`}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  )
}
