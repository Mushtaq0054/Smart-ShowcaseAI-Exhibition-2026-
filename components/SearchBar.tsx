'use client'

import { useEffect, useRef } from 'react'
import type { Language } from '@/lib/types'

interface Props {
  value: string
  onChange: (val: string) => void
  placeholder: string
  lang: Language
}

export default function SearchBar({ value, onChange, placeholder, lang }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const isUrdu = lang === 'ur'

  // Auto-focus after mount
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="relative">
      <div className={`absolute inset-y-0 flex items-center pointer-events-none ${isUrdu ? 'right-4' : 'left-4'}`}>
        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>

      <input
        ref={inputRef}
        id="project-search"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        dir={isUrdu ? 'rtl' : 'ltr'}
        className={`w-full h-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm ${
          isUrdu ? 'pr-12 pl-12 font-urdu text-right' : 'pl-12 pr-12'
        }`}
      />

      {/* Clear button */}
      {value && (
        <button
          onClick={() => onChange('')}
          className={`absolute inset-y-0 flex items-center px-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors ${
            isUrdu ? 'left-0' : 'right-0'
          }`}
          id="search-clear-btn"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}
