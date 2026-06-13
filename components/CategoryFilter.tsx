'use client'

import { useState } from 'react'
import type { Language, TranslationKey, CategoryItem } from '@/lib/types'

interface Props {
  selected: string
  onChange: (cat: string) => void
  lang: Language
  t: TranslationKey
  categories?: CategoryItem[]
}

export default function CategoryFilter({ selected, onChange, lang, t, categories = [] }: Props) {
  const [tooltip, setTooltip] = useState('')
  const isUrdu = lang === 'ur'

  // Standard fallback default categories
  const baseList = categories.length > 0 ? categories : [
    { id: 'CS', label: 'CS', labelUr: 'CS', emoji: '🖥️' },
    { id: 'SE', label: 'SE', labelUr: 'SE', emoji: '💻' },
    { id: 'AI', label: 'AI', labelUr: 'AI', emoji: '🤖' },
  ]

  const fullList = [
    { id: 'All', label: 'All', labelUr: 'سب', emoji: '📋', locked: false },
    ...baseList.map(c => ({ ...c, locked: false }))
  ]

  return (
    <div className={`flex flex-wrap gap-2 ${isUrdu ? 'justify-end' : 'justify-start'}`}>
      {fullList.map((cat) => (
        <div key={cat.id} className="relative">
          <button
            id={`category-${cat.id}`}
            onClick={() => {
              if (cat.locked) {
                setTooltip(cat.id)
                setTimeout(() => setTooltip(''), 2000)
                return
              }
              onChange(cat.id)
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              cat.locked
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-60'
                : selected === cat.id
                ? 'bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-blue-900/40 scale-105'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20'
            }`}
          >
            <span>{cat.emoji}</span>
            <span className={isUrdu && cat.id === 'Mechanical' ? 'font-urdu' : ''}>
              {isUrdu ? cat.labelUr : cat.label}
            </span>
          </button>

          {/* Coming Soon tooltip */}
          {tooltip === cat.id && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-slate-900 dark:bg-slate-700 text-white text-xs rounded-lg whitespace-nowrap z-50 shadow-lg">
              {t.comingSoon}
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 dark:bg-slate-700 rotate-45" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
