'use client'

import Link from 'next/link'
import type { Project, Language, TranslationKey } from '@/lib/types'

interface Props {
  project: Project
  lang: Language
}

export default function FeaturedBanner({ project, lang }: Props) {
  const isUrdu = lang === 'ur'

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 dark:from-blue-800 dark:via-indigo-900 dark:to-slate-900 p-6 sm:p-8 shadow-xl fade-in">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />

      <div className={`relative z-10 ${isUrdu ? 'text-right' : 'text-left'}`}>
        {/* Badge */}
        <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-400/20 border border-amber-400/40 rounded-full text-amber-300 text-sm font-bold mb-4">
          ⭐ {isUrdu ? 'نمائش کا نمایاں پروجیکٹ' : 'Featured Project of the Exhibition'}
        </span>

        {/* Title */}
        <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-2 ${isUrdu ? 'font-urdu' : ''}`}>
          {project.title}
        </h2>

        {/* Supervisor & Team */}
        <p className="text-blue-200 text-sm mb-3">
          {project.supervisor && (
            <>
              🎓 {lang === 'ur' ? `سپروائزر: ${project.supervisor}` : `Supervisor: ${project.supervisor}`}
              <span className="mx-2">•</span>
            </>
          )}
          👥 {project.teamMembers.map((m) => m.name).join(' • ')}
        </p>

        {/* Description */}
        <p className={`text-blue-100 max-w-2xl leading-relaxed mb-6 ${isUrdu ? 'font-urdu' : ''}`}>
          {project.shortDescription}
        </p>

        {/* CTA */}
        <Link
          href={`/project/${project.id}`}
          id="featured-chat-btn"
          className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-700 rounded-xl font-bold text-sm hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
        >
          🤖 {isUrdu ? 'ابھی بات کریں' : 'Chat Now'}
        </Link>
      </div>
    </div>
  )
}
