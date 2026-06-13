'use client'

import { useState } from 'react'
import type { Language, TranslationKey } from '@/lib/types'

interface Props {
  projectId: string
  lang: Language
  t: TranslationKey
  onRated: () => void
}

export default function StarRating({ projectId, lang, t, onRated }: Props) {
  const [hovered, setHovered] = useState(0)
  const [selected, setSelected] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const isUrdu = lang === 'ur'

  async function submitRating(stars: number) {
    if (submitting || submitted) return
    setSelected(stars)
    setSubmitting(true)

    try {
      await fetch('/api/analytics/rating', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, stars }),
      })
      setSubmitted(true)
      setTimeout(() => onRated(), 2000)
    } catch {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center px-6 py-4 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-2xl">
        <p className="text-2xl mb-1">🎉</p>
        <p className={`text-green-700 dark:text-green-300 font-semibold text-sm ${isUrdu ? 'font-urdu' : ''}`}>
          {t.thankYouVote}
        </p>
      </div>
    )
  }

  return (
    <div className="px-6 py-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800 rounded-2xl text-center max-w-xs w-full">
      <p className={`text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 ${isUrdu ? 'font-urdu' : ''}`}>
        ⭐ {t.rateProject}
      </p>
      <div className="flex justify-center gap-1 mb-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            id={`star-${star}`}
            onClick={() => submitRating(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            disabled={submitting}
            className="text-3xl transition-transform hover:scale-110 disabled:cursor-not-allowed"
          >
            {star <= (hovered || selected) ? '⭐' : '☆'}
          </button>
        ))}
      </div>
    </div>
  )
}
