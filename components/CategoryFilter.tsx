'use client'

import { useState, MouseEvent } from 'react'
import type { Language, TranslationKey, CategoryItem, Project } from '@/lib/types'

interface Props {
  selected: string
  onChange: (cat: string) => void
  lang: Language
  t: TranslationKey
  categories?: CategoryItem[]
  projects?: Project[]
}

export default function CategoryFilter({
  selected,
  onChange,
  lang,
  t,
  categories = [],
  projects = []
}: Props) {
  const isUrdu = lang === 'ur'
  const isRoman = lang === 'roman'

  // Filter out hidden projects and projects belonging to hidden categories
  const hiddenCategoryIds = categories.filter(c => c.hidden).map(c => c.id.toLowerCase())
  const activeProjects = projects.filter(p => {
    if (p.hidden) return false
    if (hiddenCategoryIds.includes(p.category.toLowerCase())) return false
    return true
  })

  // Standard fallback default categories
  const baseList = categories.length > 0 ? categories : [
    { id: 'CS', label: 'Computer Science', labelUr: 'کمپیوٹر سائنس', emoji: '🖥️' },
    { id: 'SE', label: 'Software Engineering', labelUr: 'سافٹ ویئر انجینئرنگ', emoji: '💻' },
    { id: 'AI', label: 'Artificial Intelligence', labelUr: 'آرٹیفیشل انٹیلیجنس', emoji: '🤖' },
  ]

  const fullList = [
    { id: 'All', label: 'All', labelUr: 'سب', emoji: '📋', hidden: false },
    ...baseList
  ]

  // Filter out hidden categories
  const activeBaseCategories = baseList.filter(cat => !cat.hidden)
  const visibleCategories = activeBaseCategories.length > 0
    ? fullList.filter(cat => !cat.hidden)
    : []

  // 3D Tilt handler
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget
    const box = card.getBoundingClientRect()
    const x = e.clientX - box.left - box.width / 2
    const y = e.clientY - box.top - box.height / 2
    card.style.transform = `perspective(1000px) rotateX(${-y / 10}deg) rotateY(${x / 10}deg) scale3d(1.03, 1.03, 1.03)`
  }

  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
  }

  // Get Card theme color
  const getTheme = (id: string) => {
    switch (id) {
      case 'All':
        return {
          bg: 'hover:bg-blue-600/5 hover:border-blue-500/50',
          activeBg: 'bg-blue-600/10 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.25)]',
          glow: 'bg-blue-500/10',
          text: 'text-blue-500',
          border: 'border-slate-200 dark:border-slate-700/50'
        }
      case 'CS':
      case 'Computer Science':
        return {
          bg: 'hover:bg-cyan-600/5 hover:border-cyan-500/50',
          activeBg: 'bg-cyan-600/10 border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.25)]',
          glow: 'bg-cyan-500/10',
          text: 'text-cyan-500',
          border: 'border-slate-200 dark:border-slate-700/50'
        }
      case 'SE':
      case 'Software Engineering':
        return {
          bg: 'hover:bg-purple-600/5 hover:border-purple-500/50',
          activeBg: 'bg-purple-600/10 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.25)]',
          glow: 'bg-purple-500/10',
          text: 'text-purple-500',
          border: 'border-slate-200 dark:border-slate-700/50'
        }
      case 'AI':
      case 'Artificial Intelligence':
        return {
          bg: 'hover:bg-emerald-600/5 hover:border-emerald-500/50',
          activeBg: 'bg-emerald-600/10 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.25)]',
          glow: 'bg-emerald-500/10',
          text: 'text-emerald-500',
          border: 'border-slate-200 dark:border-slate-700/50'
        }
      default:
        return {
          bg: 'hover:bg-amber-600/5 hover:border-amber-500/50',
          activeBg: 'bg-amber-600/10 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.25)]',
          glow: 'bg-amber-500/10',
          text: 'text-amber-500',
          border: 'border-slate-200 dark:border-slate-700/50'
        }
    }
  }

  return (
    <div className="py-6">
      <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 ${isUrdu ? 'rtl' : 'ltr'}`}>
        {visibleCategories.map((cat) => {
          const count = cat.id === 'All'
            ? activeProjects.length
            : activeProjects.filter(p => p.category === cat.id).length

          const isSelected = selected === cat.id
          const theme = getTheme(cat.id)

          // Card titles based on language
          let cardTitle = ''
          if (cat.id === 'All') {
            cardTitle = isUrdu ? 'تمام پروجیکٹس' : isRoman ? 'Sab Projects' : 'All Projects'
          } else {
            const baseName = isUrdu ? cat.labelUr : cat.label
            cardTitle = isUrdu ? `${baseName} پروجیکٹس` : `${baseName} Projects`
          }

          // Card counts based on language
          let cardCount = ''
          if (isUrdu) {
            cardCount = `${count} پروجیکٹ${count !== 1 ? 'س' : ''}`
          } else {
            cardCount = `${count} ${count === 1 ? 'Project' : 'Projects'}`
          }

          return (
            <div
              key={cat.id}
              onClick={() => {
                if (isSelected) {
                  onChange('')
                } else {
                  onChange(cat.id)
                }
              }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className={`relative overflow-hidden cursor-pointer rounded-2xl border p-5 md:p-6 transition-all duration-300 ease-out select-none ${
                isSelected ? theme.activeBg : `bg-white dark:bg-slate-800/40 dark:backdrop-blur-md ${theme.border} ${theme.bg}`
              }`}
              style={{
                transformStyle: 'preserve-3d',
                transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
                transition: 'transform 0.5s cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow 0.5s ease, border-color 0.3s'
              }}
            >
              {/* Inner glowing effect */}
              <div className={`absolute -right-12 -top-12 w-24 h-24 rounded-full blur-2xl transition-opacity duration-300 ${isSelected ? 'opacity-100' : 'opacity-0'} ${theme.glow}`} />

              <div className="flex flex-col h-full justify-between space-y-4" style={{ transform: 'translateZ(30px)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-3xl filter drop-shadow-md animate-bounce-slow" style={{ animationDuration: '3s' }}>
                    {cat.emoji}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    isSelected ? 'bg-white/10 text-white' : 'bg-slate-100 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400'
                  }`}>
                    {cardCount}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className={`text-sm md:text-base font-bold tracking-tight transition-colors duration-300 ${
                    isSelected ? 'text-white' : 'text-slate-800 dark:text-slate-100'
                  } ${isUrdu ? 'font-urdu' : ''}`}>
                    {cardTitle}
                  </h3>
                  <p className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 dark:text-slate-500">
                    {cat.id}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
