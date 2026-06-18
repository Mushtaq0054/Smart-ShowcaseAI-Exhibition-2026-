'use client'

import { useEffect, useState, useCallback } from 'react'
import { getAllProjects, getAdminSettings } from '@/lib/firebase'
import type { Project, AdminSettings, Language } from '@/lib/types'
import { translations } from '@/lib/translations'
import ProjectCard from '@/components/ProjectCard'
import SearchBar from '@/components/SearchBar'
import CategoryFilter from '@/components/CategoryFilter'
import VotingSection from '@/components/VotingSection'
import Header from '@/components/Header'

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [filtered, setFiltered] = useState<Project[]>([])
  const [settings, setSettings] = useState<AdminSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [lang, setLang] = useState<Language>('en')
  const [dark, setDark] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('')
  const [error, setError] = useState('')
  const [selectedProjectForLangModal, setSelectedProjectForLangModal] = useState<string | null>(null)

  const t = translations[lang]

  // Load language/dark mode preferences
  useEffect(() => {
    const savedLang = (localStorage.getItem('lang') as Language) || 'en'
    setLang(savedLang)
    setDark(true)
    document.documentElement.classList.add('dark')
    if (savedLang === 'ur') {
      document.body.setAttribute('dir', 'rtl')
    } else {
      document.body.removeAttribute('dir')
    }
  }, [])

  // Track global website visitor once per session
  useEffect(() => {
    const hasVisited = sessionStorage.getItem('website_visited')
    if (!hasVisited) {
      sessionStorage.setItem('website_visited', 'true')
      fetch('/api/analytics/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: 'global' }),
      }).catch(() => {})
    }
  }, [])

  // Load data
  useEffect(() => {
    async function load() {
      try {
        const [allProjects, adminSettings] = await Promise.all([
          getAllProjects(),
          getAdminSettings(),
        ])
        setProjects(allProjects)
        setFiltered(allProjects)
        setSettings(adminSettings)
      } catch {
        setError('Failed to load projects. Please refresh the page.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Filter logic
  const applyFilters = useCallback(
    (q: string, cat: string) => {
      if (!cat) {
        setFiltered([])
        return
      }
      let result = projects
      if (cat !== 'All') {
        result = result.filter((p) => p.category === cat)
      }
      if (q.trim()) {
        const lower = q.toLowerCase()
        result = result.filter(
          (p) =>
            p.title.toLowerCase().includes(lower) ||
            p.shortDescription.toLowerCase().includes(lower) ||
            p.teamMembers.some((m) => m.name.toLowerCase().includes(lower)) ||
            p.category.toLowerCase().includes(lower)
        )
      }
      setFiltered(result)
    },
    [projects]
  )

  useEffect(() => {
    applyFilters(search, category)
  }, [search, category, applyFilters])

  function handleLangChange(newLang: Language) {
    setLang(newLang)
    localStorage.setItem('lang', newLang)
    if (newLang === 'ur') {
      document.body.setAttribute('dir', 'rtl')
    } else {
      document.body.removeAttribute('dir')
    }
  }


  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">⚠️</div>
          <p className="text-red-500 text-lg font-medium mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            {t.retry}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <Header lang={lang} onLangChange={handleLangChange} settings={settings} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">


        {/* Search + Filters */}
        <div className="pt-8 pb-4 space-y-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder={t.searchPlaceholder}
            lang={lang}
          />
          <CategoryFilter
            selected={category}
            onChange={setCategory}
            lang={lang}
            t={t}
            categories={settings?.categories}
            projects={projects}
          />
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton rounded-2xl h-72" />
            ))}
          </div>
        ) : !category ? (
          <div className="text-center py-16 px-4 bg-white dark:bg-slate-800/20 dark:backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-3xl mt-4 max-w-2xl mx-auto shadow-sm space-y-4">
            <div className="text-5xl animate-bounce-slow" style={{ animationDuration: '4s' }}>🚀</div>
            <h3 className={`text-xl font-bold text-slate-850 dark:text-slate-100 ${lang === 'ur' ? 'font-urdu' : ''}`}>
              {lang === 'ur' 
                ? 'پروجیکٹس کو دیکھنے کے لیے کوئی ایک کیٹیگری منتخب کریں' 
                : lang === 'roman' 
                ? 'Projects explore karne ke liye koi ek category select karein' 
                : 'Select a category card above to explore student projects'
              }
            </h3>
            <p className={`text-sm text-slate-500 dark:text-slate-400 ${lang === 'ur' ? 'font-urdu' : ''}`}>
              {lang === 'ur'
                ? 'اوپر دیے گئے 3D کارڈز میں سے کسی ایک پر کلک کریں اور طلباء کی تخلیقات دریافت کریں۔'
                : lang === 'roman'
                ? 'Upar diye gaye 3D cards mein se kisi ek par click karein aur students ki innovations check karein.'
                : 'Click on any of the 3D category cards above to discover the innovations built by our talented students.'
              }
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-slate-500 dark:text-slate-400 text-xl font-medium">
              {category !== 'All' && (category === 'Software Engineering' || category === 'SE' || category === 'Artificial Intelligence' || category === 'AI')
                ? (lang === 'ur' ? 'اس کیٹیگری میں کوئی پروجیکٹ نہیں ملا' : lang === 'roman' ? 'Is category mein koi project nahi mila' : 'No projects found in this category')
                : t.noResults
              }
            </p>
            <button
              onClick={() => { setSearch(''); setCategory('') }}
              className="mt-4 px-6 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
            >
              {t.retry}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} lang={lang} t={t} onAskClick={setSelectedProjectForLangModal} />
            ))}
          </div>
        )}

        {/* Voting Section */}
        {!loading && projects.length > 0 && (
          <VotingSection projects={projects} lang={lang} t={t} settings={settings} />
        )}
      </main>

      {/* Language Selection Modal */}
      {selectedProjectForLangModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all duration-300">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-sm shadow-2xl p-6 relative border border-slate-100 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-200">
            {/* Close button */}
            <button
              onClick={() => setSelectedProjectForLangModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 text-2xl font-bold transition-colors leading-none"
            >
              ×
            </button>

            {/* Title / Header */}
            <div className="text-center mb-6">
              <span className="text-3xl mb-2 block">💬</span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Choose Language
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-urdu">
                زبان منتخب کریں
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                Language select karein
              </p>
            </div>

            {/* Language buttons stack */}
            <div className="space-y-3">
              <button
                onClick={() => {
                  window.location.href = `/project/${selectedProjectForLangModal}?lang=en`
                }}
                className="w-full py-3 bg-slate-50 dark:bg-slate-700/50 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200/50 dark:border-slate-600 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 text-slate-850 dark:text-white"
              >
                <span>🇬🇧</span> English
              </button>

              <button
                onClick={() => {
                  window.location.href = `/project/${selectedProjectForLangModal}?lang=ur`
                }}
                className="w-full py-3 bg-slate-50 dark:bg-slate-700/50 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200/50 dark:border-slate-600 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 text-slate-850 dark:text-white font-urdu"
              >
                <span>🇵🇰</span> اردو (Urdu)
              </button>

              <button
                onClick={() => {
                  window.location.href = `/project/${selectedProjectForLangModal}?lang=roman`
                }}
                className="w-full py-3 bg-slate-50 dark:bg-slate-700/50 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-605 dark:hover:text-blue-400 border border-slate-200/50 dark:border-slate-650 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 text-slate-850 dark:text-white"
              >
                <span>✍️</span> Roman Urdu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
