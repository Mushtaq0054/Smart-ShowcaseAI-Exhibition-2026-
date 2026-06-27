'use client'

import Link from 'next/link'
import type { Project, Language, TranslationKey } from '@/lib/types'

interface Props {
  project: Project
  lang: Language
  t: TranslationKey
  onAskClick: (projectId: string) => void
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-slate-200 dark:text-slate-600'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function ProjectCard({ project, lang, t, onAskClick }: Props) {
  const isUrdu = lang === 'ur'

  return (
    <div className="card-hover fade-in bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden flex flex-col">
      {/* Top accent bar */}
      <div
        className={`h-1.5 w-full ${
          project.category === 'AI'
            ? 'bg-gradient-to-r from-purple-500 to-blue-500'
            : 'bg-gradient-to-r from-blue-500 to-emerald-500'
        }`}
      />

      <div className="p-5 flex flex-col flex-1">
        {/* Category badge */}
        <div className="flex items-center justify-between mb-3">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
              project.category === 'AI'
                ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
            }`}
          >
            {project.category === 'AI' ? '🤖' : '💻'} {project.category}
          </span>
          {project.isFeatured && (
            <span className="text-amber-500 text-sm font-bold">⭐ Featured</span>
          )}
        </div>

        {/* Title */}
        <h3
          className={`font-bold text-slate-900 dark:text-white text-lg leading-tight mb-2 ${
            isUrdu ? 'font-urdu text-right text-xl' : ''
          }`}
        >
          {project.title}
        </h3>

        {/* Description */}
        <p
          className={`text-slate-500 dark:text-slate-400 text-sm leading-relaxed line-clamp-2 mb-3 flex-1 ${
            isUrdu ? 'font-urdu text-right' : ''
          }`}
        >
          {project.shortDescription}
        </p>

        {/* Supervisor */}
        {project.supervisor && (
          <div className="mb-2.5">
            <span className={`block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1 ${isUrdu ? 'text-right font-urdu' : 'text-left'}`}>
              🎓 {t.supervisor}
            </span>
            <div className={`flex flex-wrap ${isUrdu ? 'flex-row-reverse justify-start' : 'justify-start'}`}>
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50/50 dark:bg-blue-950/20 rounded-full text-xs font-medium text-blue-600 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 animate-pulse" />
                {project.supervisor}
              </span>
            </div>
          </div>
        )}

        {/* Team members */}
        <div className="mb-4">
          <span className={`block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5 ${isUrdu ? 'text-right font-urdu' : 'text-left'}`}>
            👥 {t.teamMembers}
          </span>
          <div className={`flex flex-wrap gap-1.5 ${isUrdu ? 'flex-row-reverse justify-start' : 'justify-start'}`}>
            {project.teamMembers.slice(0, 3).map((m, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                {m.name}
              </span>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-end text-xs text-slate-400 dark:text-slate-500 mb-4 border-t border-slate-50 dark:border-slate-700 pt-3">
          <div className="flex items-center gap-1">
            <StarDisplay rating={project.averageRating} />
            {project.averageRating > 0 && (
              <span className="ml-1 font-medium text-slate-500">{project.averageRating}</span>
            )}
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={() => onAskClick(project.id)}
          className={`block w-full text-center px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold text-sm transition-all duration-200 shadow-sm hover:shadow-blue-200 dark:hover:shadow-blue-900/50 ${
            isUrdu ? 'font-urdu text-base' : ''
          }`}
          id={`chat-btn-${project.id}`}
        >
          🤖 {t.chatButton}
        </button>
      </div>
    </div>
  )
}
