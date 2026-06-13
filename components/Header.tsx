'use client'

import type { Language, AdminSettings } from '@/lib/types'
import { translations } from '@/lib/translations'

interface Props {
  lang: Language
  onLangChange: (lang: Language) => void
  settings: AdminSettings | null
}

export default function Header({ lang, onLangChange, settings }: Props) {
  const t = translations[lang]
  const isUrdu = lang === 'ur'

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between min-h-[4rem] py-2 md:py-0 gap-3">
          <div className={`flex flex-col ${isUrdu ? 'items-end font-urdu' : 'items-start'} max-w-full`}>
            <h1 className="font-bold text-slate-900 dark:text-white text-xl sm:text-2xl md:text-3xl leading-tight flex items-center gap-2">
              <span className="text-2xl sm:text-3xl md:text-4xl">🎓</span>
              <span>{settings?.eventName || 'Tech Exhibition 2026'}</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              {settings?.eventTagline || 'Where Innovation Meets Opportunity'}
            </p>
            {settings?.organizerName && (
              <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 md:hidden mt-0.5">
                👤 {settings.organizerName}
              </p>
            )}
          </div>

          {/* Organizer / Center Text */}
          {settings?.organizerName && (
            <div className="hidden md:flex items-center justify-center flex-1 mx-4">
              <span className="text-xs lg:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-700/50 shadow-sm flex items-center gap-1.5 select-none">
                <span className="text-blue-500 animate-pulse">👤</span> {settings.organizerName}
              </span>
            </div>
          )}

          {/* Controls / Separate Language Selection Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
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
                  onClick={() => onLangChange(l)}
                  className={`flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-semibold transition-all duration-200 border ${
                    isActive
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'
                  } ${l === 'ur' ? 'font-urdu' : ''}`}
                >
                  <span className="text-sm">{emoji}</span>
                  <span>{label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}
