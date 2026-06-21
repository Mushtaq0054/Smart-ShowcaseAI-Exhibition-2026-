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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 sm:py-0 min-h-[4rem] gap-2">
          <div className={`flex flex-col ${isUrdu ? 'items-end font-urdu' : 'items-start'} w-full sm:w-auto`}>
            <h1 className="font-bold text-slate-900 dark:text-white text-base sm:text-xl md:text-2xl leading-tight flex items-center gap-1.5 truncate">
              <span className="text-xl sm:text-2xl">🎓</span>
              <span className="truncate">{settings?.eventName || 'Tech Project Exhibition 2026'}</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              {settings?.eventTagline || 'Where Innovation Meets Opportunity'}
            </p>
            {settings?.organizerName && (
              <p className="text-[9px] font-medium text-slate-400 dark:text-slate-500 md:hidden mt-0.5 truncate max-w-full">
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
          <div className="flex items-center gap-1.5 sm:gap-2 justify-end w-full sm:w-auto flex-shrink-0 mt-1 sm:mt-0">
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
                  className={`flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[9px] sm:text-xs font-semibold transition-all duration-200 border ${isActive
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'
                    } ${l === 'ur' ? 'font-urdu' : ''}`}
                >
                  <span className="hidden sm:inline text-xs sm:text-sm">{emoji}</span>
                  <span className="inline">{label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}
