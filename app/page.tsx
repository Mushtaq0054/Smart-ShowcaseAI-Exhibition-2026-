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

  const baseCategories = settings?.categories && settings.categories.length > 0 
    ? settings.categories 
    : [
        { id: 'CS', label: 'Computer Science', labelUr: 'کمپیوٹر سائنس', emoji: '🖥️' },
        { id: 'SE', label: 'Software Engineering', labelUr: 'سافٹ ویئر انجینئرنگ', emoji: '💻' },
        { id: 'AI', label: 'Artificial Intelligence', labelUr: 'آرٹیفیشل انٹیلیجنس', emoji: '🤖' }
      ]
  const allCategoriesHidden = baseCategories.filter(c => !c.hidden).length === 0

  const handleCategoryChange = (cat: string) => {
    setCategory(cat)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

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

      const hiddenCategoryIds = settings?.categories?.filter(c => c.hidden).map(c => c.id.toLowerCase()) || []

      let result = projects.filter(p => {
        if (p.hidden) return false
        if (hiddenCategoryIds.includes(p.category.toLowerCase())) return false
        return true
      })

      if (cat !== 'All') {
        result = result.filter((p) => p.category === cat)
      }
      if (q.trim()) {
        const lower = q.toLowerCase()
        result = result.filter(
          (p) =>
            p.title.toLowerCase().includes(lower) ||
            p.shortDescription.toLowerCase().includes(lower) ||
            p.supervisor?.toLowerCase().includes(lower) ||
            p.teamMembers.some((m) => m.name.toLowerCase().includes(lower)) ||
            p.category.toLowerCase().includes(lower)
        )
      }
      setFiltered(result)
    },
    [projects, settings]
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
    <div className="min-h-screen bg-transparent transition-colors duration-300">
      <Header lang={lang} onLangChange={handleLangChange} settings={settings} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">


        {/* Sticky Back Bar (Visible only when category is selected) */}
        {category && (
          <div className="sticky top-[4.2rem] sm:top-[4rem] z-40 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-md py-3.5 border-b border-slate-200/60 dark:border-slate-800/60 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 flex items-center justify-between gap-4 mb-4 shadow-sm transition-all duration-300">
            <button
              onClick={() => handleCategoryChange('')}
              className={`flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-blue-500/25 active:scale-95 transition-all ${
                lang === 'ur' ? 'font-urdu flex-row-reverse' : ''
              }`}
            >
              <span>{lang === 'ur' ? '←' : '←'}</span>
              <span>
                {lang === 'ur' 
                  ? 'کیٹیگریز پر واپس جائیں' 
                  : lang === 'roman' 
                  ? 'Categories par wapas' 
                  : 'Back to Categories'}
              </span>
            </button>
            <div className={`flex items-center gap-2 ${lang === 'ur' ? 'font-urdu flex-row-reverse' : ''}`}>
              <span className="text-lg sm:text-xl">
                {settings?.categories?.find(c => c.id === category)?.emoji || (category === 'All' ? '📋' : '📁')}
              </span>
              <span className="font-bold text-slate-800 dark:text-white text-sm sm:text-base">
                {lang === 'ur' 
                  ? (settings?.categories?.find(c => c.id === category)?.labelUr || (category === 'All' ? 'تمام پروجیکٹس' : category))
                  : (settings?.categories?.find(c => c.id === category)?.label || (category === 'All' ? 'All Projects' : category))}
              </span>
            </div>
          </div>
        )}

        {/* Search + Filters */}
        {!allCategoriesHidden && (
          <div className={`${category ? 'pt-4 pb-4' : 'pt-8 pb-4 space-y-4'}`}>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder={t.searchPlaceholder}
              lang={lang}
            />
            {!category && (
              <CategoryFilter
                selected={category}
                onChange={handleCategoryChange}
                lang={lang}
                t={t}
                categories={settings?.categories}
                projects={projects}
              />
            )}
          </div>
        )}

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton rounded-2xl h-72" />
            ))}
          </div>
        ) : allCategoriesHidden ? (
          <div className="text-center py-20 px-6 bg-white/80 dark:bg-slate-800/20 dark:backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-3xl mt-4 max-w-2xl mx-auto shadow-sm space-y-4 animate-in fade-in duration-300">
            <div className="text-5xl animate-pulse">🔒</div>
            <h3 className={`text-xl font-bold text-slate-850 dark:text-slate-100 ${lang === 'ur' ? 'font-urdu' : ''}`}>
              {lang === 'ur' ? 'نمائش کا پیغام' : lang === 'roman' ? 'Exhibition Notice' : 'Exhibition Notice'}
            </h3>
            <p className={`text-base text-slate-600 dark:text-slate-350 leading-relaxed whitespace-pre-line ${lang === 'ur' ? 'font-urdu' : ''}`}>
              {lang === 'ur'
                ? (settings?.hiddenCategoriesMessageUr || 'نمائش عارضی طور پر بند ہے یا فی الحال کوئی پروجیکٹ دستیاب نہیں ہے۔ براہ کرم بعد میں دوبارہ چیک کریں!')
                : lang === 'roman'
                ? (settings?.hiddenCategoriesMessageRoman || 'Exhibition temporary taur par closed hai ya koi project abhi visible nahi hai. Please baad mein check karein!')
                : (settings?.hiddenCategoriesMessageEn || 'The exhibition is temporarily closed or no projects are currently visible. Please check back later!')
              }
            </p>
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
              onClick={() => { setSearch(''); handleCategoryChange('') }}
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
