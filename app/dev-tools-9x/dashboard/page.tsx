'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Project, CategoryItem, AdminSettings } from '@/lib/types'
import toast from 'react-hot-toast'
import AdminProjectModal from '@/components/admin/ProjectModal'
import KeysManager from '@/components/admin/KeysManager'

type Tab = 'projects' | 'keys' | 'settings' | 'analytics'

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('projects')
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editProject, setEditProject] = useState<Project | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [adminCategory, setAdminCategory] = useState<string>('')
  const [settings, setSettings] = useState<AdminSettings>({
    passwordHash: '',
    eventName: '',
    eventTagline: '',
    welcomeMessage: '',
    votingStartTime: null,
    votingEndTime: null,
    votingManualOverride: null,
    featuredProjectId: null,
    language: 'en',
    organizerName: '',
    categories: [],
    websiteVisitorCount: 0
  })
  const [savingSettings, setSavingSettings] = useState(false)
  const router = useRouter()
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  function handleDragStart(e: React.DragEvent, index: number) {
    setDraggedIndex(index)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', index.toString())
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const newProjects = [...projects]
    const draggedItem = newProjects[draggedIndex]
    
    newProjects.splice(draggedIndex, 1)
    newProjects.splice(index, 0, draggedItem)
    
    setDraggedIndex(index)
    setProjects(newProjects)
  }

  async function handleDragEnd() {
    setDraggedIndex(null)
    const reorderedList = projects.map((p, idx) => ({
      id: p.id,
      order: idx + 1
    }))

    try {
      const res = await fetch('/api/admin/projects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reorderedList),
      })
      if (res.ok) {
        toast.success('Order saved successfully!')
      } else {
        toast.error('Failed to save order')
      }
    } catch {
      toast.error('Network error during reordering')
    }
  }

  async function loadProjects() {
    try {
      const res = await fetch('/api/admin/projects')
      if (res.status === 401) { router.push('/dev-tools-9x'); return }
      const data = await res.json()
      setProjects(data.projects || [])
    } catch { toast.error('Failed to load projects') }
    finally { setLoading(false) }
  }

  async function loadSettings() {
    try {
      const res = await fetch('/api/admin/settings')
      if (res.ok) {
        const data = await res.json()
        if (data.settings) {
          setSettings(data.settings)
        }
      }
    } catch {}
  }

  useEffect(() => { loadProjects(); loadSettings() }, [])

  async function handleDelete(id: string) {
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (res.ok) { toast.success('Project deleted'); setDeleteId(null); loadProjects() }
      else toast.error('Failed to delete')
    } catch { toast.error('Network error') }
  }

  async function saveSettings(updates: Partial<AdminSettings>) {
    setSavingSettings(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (res.ok) {
        toast.success('Settings saved!')
        loadSettings()
      } else {
        toast.error('Failed to save settings')
      }
    } catch { toast.error('Network error') }
    finally { setSavingSettings(false) }
  }

  async function toggleProjectVisibility(p: Project) {
    const updatedHidden = !p.hidden
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: p.id, hidden: updatedHidden }),
      })
      if (res.ok) {
        toast.success(updatedHidden ? 'Project hidden' : 'Project made visible')
        loadProjects()
      } else {
        toast.error('Failed to update visibility')
      }
    } catch {
      toast.error('Network error')
    }
  }

  async function handleResetStats(type: 'visitors' | 'chat' | 'votes' | 'ratings') {
    const confirmMsg = `Are you sure you want to reset all ${
      type === 'visitors' 
        ? 'website visitor counts' 
        : type === 'chat' 
          ? 'project chat visitor counts' 
          : type === 'votes' 
            ? 'votes cast' 
            : 'project ratings'
    } to 0? This cannot be undone.`
    
    if (!window.confirm(confirmMsg)) return

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetType: type }),
      })
      if (res.ok) {
        toast.success('Stats reset successfully!')
        loadProjects()
        loadSettings()
      } else {
        toast.error('Failed to reset stats')
      }
    } catch {
      toast.error('Network error')
    }
  }

  async function logout() {
    document.cookie = 'admin_session=; Max-Age=0; path=/'
    router.push('/dev-tools-9x')
  }

  const totalVisitors = projects.reduce((s, p) => s + p.visitorCount, 0)
  const totalVotes = projects.reduce((s, p) => s + p.voteCount, 0)
  const avgRating = projects.length
    ? (projects.reduce((s, p) => s + p.averageRating, 0) / projects.length).toFixed(1)
    : '0'

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'projects', label: 'Projects', icon: '📋' },
    { id: 'keys', label: 'API Keys', icon: '🔑' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
    { id: 'analytics', label: 'Analytics', icon: '📊' },
  ]

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Top nav */}
      <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">🎓 Admin Panel</span>
        </div>
        <div className="flex items-center gap-3">
          <a href="/" target="_blank" className="text-xs sm:text-sm text-blue-600 hover:underline">View Site →</a>
          <button onClick={logout} className="px-3 py-1.5 sm:px-4 sm:py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-xs sm:text-sm font-medium hover:bg-red-100 transition-colors">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
          {[
            { label: 'Website Visitors', value: settings.websiteVisitorCount || 0, icon: '🌐', color: 'blue', resetType: 'visitors' as const },
            { label: 'Project Chat Visitors', value: totalVisitors, icon: '💬', color: 'emerald', resetType: 'chat' as const },
            { label: 'Projects', value: projects.length, icon: '📋', color: 'indigo' },
            { label: 'Votes', value: totalVotes, icon: '🗳️', color: 'purple', resetType: 'votes' as const },
            { label: 'Avg Rating', value: avgRating, icon: '⭐', color: 'amber', resetType: 'ratings' as const },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-100 dark:border-slate-700 shadow-sm relative group">
              <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{s.value}</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{s.icon} {s.label}</p>
              {s.resetType && (
                <button
                  onClick={() => handleResetStats(s.resetType)}
                  className="absolute top-2 right-2 px-1.5 py-0.5 text-[10px] text-red-500 hover:text-red-700 dark:hover:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/80 rounded transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 font-semibold"
                  title={`Reset ${s.label}`}
                >
                  🔄 Reset
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-1 mb-6 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                tab === t.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Projects */}
        {tab === 'projects' && (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-700">
              <h2 className="font-bold text-slate-900 dark:text-white">All Projects ({projects.length})</h2>
              <button
                id="add-project-btn"
                onClick={() => { setEditProject(null); setShowModal(true) }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                + Add Project
              </button>
            </div>

            {/* Admin Category Pills Row */}
            {(() => {
              const adminCategoriesList = settings.categories && settings.categories.length > 0 
                ? settings.categories 
                : [
                    { id: 'CS', label: 'Computer Science', labelUr: 'کمپیوٹر سائنس', emoji: '🖥️' },
                    { id: 'SE', label: 'Software Engineering', labelUr: 'سافٹ ویئر انجینئرنگ', emoji: '💻' },
                    { id: 'AI', label: 'Artificial Intelligence', labelUr: 'آرٹیفیشل انٹیلیجنس', emoji: '🤖' }
                  ]
              
              const filteredAdminProjects = adminCategory 
                ? projects.filter(p => p.category.toLowerCase() === adminCategory.toLowerCase())
                : projects

              return (
                <>
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-700 space-y-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Filter Projects & Manage Categories:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setAdminCategory('')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                          adminCategory === ''
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
                        }`}
                      >
                        📁 All Categories ({projects.length})
                      </button>
                      {adminCategoriesList.map((cat) => {
                        const isSelected = adminCategory.toLowerCase() === cat.id.toLowerCase()
                        const catProjectsCount = projects.filter(p => p.category.toLowerCase() === cat.id.toLowerCase()).length
                        return (
                          <div 
                            key={cat.id}
                            className={`flex items-center gap-1.5 pl-3.5 pr-2 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                              isSelected
                                ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
                            }`}
                          >
                            <button 
                              onClick={() => setAdminCategory(cat.id)}
                              className="flex items-center gap-1 select-none outline-none"
                            >
                              <span>{cat.emoji}</span>
                              <span>{cat.label} ({catProjectsCount})</span>
                            </button>
                            <span className="w-px h-3 bg-slate-350 dark:bg-slate-600 mx-0.5" />
                            <button
                              onClick={async (e) => {
                                e.stopPropagation()
                                const updatedCats = adminCategoriesList.map(c => 
                                  c.id.toLowerCase() === cat.id.toLowerCase() ? { ...c, hidden: !c.hidden } : c
                                )
                                await saveSettings({ ...settings, categories: updatedCats })
                              }}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                cat.hidden 
                                  ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-300'
                                  : 'bg-green-150 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200'
                              }`}
                              title={cat.hidden ? "Show entire Category" : "Hide entire Category"}
                            >
                              {cat.hidden ? '👁️‍🗨️ Hidden' : '👁️ Visible'}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {loading ? (
                    <div className="p-8 text-center text-slate-400">Loading...</div>
                  ) : filteredAdminProjects.length === 0 ? (
                    <div className="p-8 text-center text-slate-450 dark:text-slate-400">
                      No projects found under this view. Click "+ Add Project" to create one.
                    </div>
                  ) : (
                    <>
                      {/* Desktop View */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-50 dark:bg-slate-900/40">
                            <tr>
                              {['', 'Title', 'Category', 'Visibility', 'Visitors', 'Rating', 'Votes', 'Actions'].map((h) => (
                                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {filteredAdminProjects.map((p, idx) => (
                              <tr
                                key={p.id}
                                draggable={adminCategory === ''}
                                onDragStart={(e) => { if (adminCategory !== '') return; handleDragStart(e, idx) }}
                                onDragOver={(e) => { if (adminCategory !== '') return; handleDragOver(e, idx) }}
                                onDragEnd={handleDragEnd}
                                className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors ${
                                  draggedIndex === idx ? 'opacity-40 bg-blue-50 dark:bg-blue-900/10' : ''
                                }`}
                              >
                                <td className="px-4 py-3 text-slate-400 cursor-grab active:cursor-grabbing select-none text-base w-10" title={adminCategory === '' ? "Drag to reorder" : "Clear filter to drag-reorder"}>
                                  {adminCategory === '' ? '☰' : '•'}
                                </td>
                                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white max-w-xs truncate">{p.title}</td>
                                <td className="px-4 py-3">
                                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">{p.category}</span>
                                </td>
                                <td className="px-4 py-3">
                                  <button
                                    onClick={() => toggleProjectVisibility(p)}
                                    className={`px-2 py-0.5 rounded text-xs font-semibold transition-colors ${
                                      p.hidden
                                        ? 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 hover:bg-red-200'
                                        : 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 hover:bg-green-200'
                                    }`}
                                    title="Toggle Visitor Visibility"
                                  >
                                    {p.hidden ? '👁️‍🗨️ Hidden' : '👁️ Visible'}
                                  </button>
                                </td>
                                <td className="px-4 py-3 text-slate-500">{p.visitorCount}</td>
                                <td className="px-4 py-3 text-slate-500">⭐ {p.averageRating || '—'}</td>
                                <td className="px-4 py-3 text-slate-500">{p.voteCount}</td>

                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    <button onClick={() => { setEditProject(p); setShowModal(true) }} className="text-blue-600 hover:underline text-xs font-medium">Edit</button>
                                    <button onClick={() => setDeleteId(p.id)} className="text-red-500 hover:underline text-xs font-medium">Delete</button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile View */}
                      <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-700">
                        {filteredAdminProjects.map((p, idx) => (
                          <div
                            key={p.id}
                            draggable={adminCategory === ''}
                            onDragStart={(e) => { if (adminCategory !== '') return; handleDragStart(e, idx) }}
                            onDragOver={(e) => { if (adminCategory !== '') return; handleDragOver(e, idx) }}
                            onDragEnd={handleDragEnd}
                            className={`p-4 space-y-3 ${
                              draggedIndex === idx ? 'opacity-40 bg-blue-50 dark:bg-blue-900/10' : ''
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-sm line-clamp-2">
                                <span className="text-slate-400 cursor-grab active:cursor-grabbing select-none text-base" title={adminCategory === '' ? "Drag to reorder" : "Clear filter to drag-reorder"}>
                                  {adminCategory === '' ? '☰' : '•'}
                                </span>
                                <span>{p.title}</span>
                              </div>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex-shrink-0">
                                {p.category}
                              </span>
                            </div>

                            {/* Stats */}
                            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/30 p-2 rounded-lg">
                              <span>👁 {p.visitorCount}</span>
                              <span>⭐ {p.averageRating || '—'}</span>
                              <span>🗳️ {p.voteCount}</span>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between pt-1">
                              <button
                                onClick={() => toggleProjectVisibility(p)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                                  p.hidden
                                    ? 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 hover:bg-red-200'
                                    : 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 hover:bg-green-200'
                                }`}
                              >
                                {p.hidden ? '👁️‍🗨️ Hidden' : '👁️ Visible'}
                              </button>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => { setEditProject(p); setShowModal(true) }}
                                  className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-100"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => setDeleteId(p.id)}
                                  className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium hover:bg-red-100"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )
            })()}
          </div>
        )}

        {/* Tab: API Keys */}
        {tab === 'keys' && <KeysManager />}

        {/* Tab: Settings */}
        {tab === 'settings' && (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-6 space-y-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg">Event Settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Event Name</label>
                <input
                  defaultValue={settings.eventName as string || ''}
                  onChange={(e) => setSettings({ ...settings, eventName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Tagline</label>
                <input
                  defaultValue={settings.eventTagline as string || ''}
                  onChange={(e) => setSettings({ ...settings, eventTagline: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Organizer Name (Header Center)</label>
                <input
                  defaultValue={settings.organizerName as string || ''}
                  onChange={(e) => setSettings({ ...settings, organizerName: e.target.value })}
                  placeholder="e.g. Hafiz Mushtaq Ahmad Madni (AI Engineer)"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Voting Start</label>
                <input
                  type="datetime-local"
                  onChange={(e) => setSettings({ ...settings, votingStartTime: new Date(e.target.value).getTime() })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Voting End</label>
                <input
                  type="datetime-local"
                  onChange={(e) => setSettings({ ...settings, votingEndTime: new Date(e.target.value).getTime() })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button onClick={() => saveSettings({ ...settings, votingManualOverride: 'open' })} className="px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 w-full sm:w-auto text-center">
                🟢 Open Voting Now
              </button>
              <button onClick={() => saveSettings({ ...settings, votingManualOverride: 'closed' })} className="px-4 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 w-full sm:w-auto text-center">
                🔴 Close Voting
              </button>
              <button onClick={() => saveSettings({ ...settings, votingManualOverride: null })} className="px-4 py-2.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 w-full sm:w-auto text-center">
                Use Time Window
              </button>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-700 pt-6">
              <h3 className="font-bold text-slate-800 dark:text-white mb-4">Manage Exhibition Categories</h3>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {((settings.categories as CategoryItem[]) || [
                    { id: 'CS', label: 'Computer Science', labelUr: 'کمپیوٹر سائنس', emoji: '🖥️' },
                    { id: 'SE', label: 'Software Engineering', labelUr: 'سافٹ ویئر انجینئرنگ', emoji: '💻' },
                    { id: 'AI', label: 'Artificial Intelligence', labelUr: 'آرٹیفیشل انٹیلیجنس', emoji: '🤖' }
                  ]).map((cat) => (
                    <div key={cat.id} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-750 border border-slate-250 dark:border-slate-650 rounded-lg text-sm text-slate-700 dark:text-slate-300">
                      <span>{cat.emoji}</span>
                      <span className="font-semibold">{cat.id}:</span>
                      <span>{cat.label} ({cat.labelUr})</span>
                      
                      <button
                        onClick={async () => {
                          const currentCats = settings.categories && settings.categories.length > 0 ? settings.categories : [
                            { id: 'CS', label: 'Computer Science', labelUr: 'کمپیوٹر سائنس', emoji: '🖥️' },
                            { id: 'SE', label: 'Software Engineering', labelUr: 'سافٹ ویئر انجینئرنگ', emoji: '💻' },
                            { id: 'AI', label: 'Artificial Intelligence', labelUr: 'آرٹیفیشل انٹیلیجنس', emoji: '🤖' }
                          ]
                          const updatedCats = currentCats.map(c => 
                            c.id === cat.id ? { ...c, hidden: !c.hidden } : c
                          )
                          await saveSettings({ ...settings, categories: updatedCats })
                        }}
                        className={`text-xs px-2 py-0.5 rounded font-semibold transition-colors ${
                          cat.hidden 
                            ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-300'
                            : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200'
                        }`}
                        title={cat.hidden ? "Show Category Card" : "Hide Category Card"}
                      >
                        {cat.hidden ? '👁️‍🗨️ Hidden' : '👁️ Visible'}
                      </button>

                      <button
                        onClick={async () => {
                          const currentCats = settings.categories && settings.categories.length > 0 ? settings.categories : [
                            { id: 'CS', label: 'Computer Science', labelUr: 'کمپیوٹر سائنس', emoji: '🖥️' },
                            { id: 'SE', label: 'Software Engineering', labelUr: 'سافٹ ویئر انجینئرنگ', emoji: '💻' },
                            { id: 'AI', label: 'Artificial Intelligence', labelUr: 'آرٹیفیشل انٹیلیجنس', emoji: '🤖' }
                          ]
                          const updatedCats = currentCats.filter(c => c.id !== cat.id)
                          await saveSettings({ ...settings, categories: updatedCats })
                        }}
                        className="text-red-500 hover:text-red-700 font-bold ml-1 text-base leading-none"
                        title="Delete Category"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {/* Form to Add New Category Card */}
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const form = e.currentTarget
                    const id = (form.elements.namedItem('catId') as HTMLInputElement).value.trim()
                    const label = (form.elements.namedItem('catLabel') as HTMLInputElement).value.trim()
                    const labelUr = (form.elements.namedItem('catLabelUr') as HTMLInputElement).value.trim()
                    const emoji = (form.elements.namedItem('catEmoji') as HTMLInputElement).value.trim()
                    if (!id || !label) {
                      toast.error('ID and English Label are required!')
                      return
                    }
                    const currentCats = settings.categories && settings.categories.length > 0 ? settings.categories : [
                      { id: 'CS', label: 'Computer Science', labelUr: 'کمپیوٹر سائنس', emoji: '🖥️' },
                      { id: 'SE', label: 'Software Engineering', labelUr: 'سافٹ ویئر انجینئرنگ', emoji: '💻' },
                      { id: 'AI', label: 'Artificial Intelligence', labelUr: 'آرٹیفیشل انٹیلیجنس', emoji: '🤖' }
                    ]
                    if (currentCats.some(c => c.id.toLowerCase() === id.toLowerCase())) {
                      toast.error('Category with this ID already exists!')
                      return
                    }
                    const newCat = { id, label, labelUr: labelUr || label, emoji: emoji || '📁', hidden: false }
                    await saveSettings({ ...settings, categories: [...currentCats, newCat] })
                    form.reset()
                  }}
                  className="mt-4 p-4 bg-slate-50 dark:bg-slate-700/30 border border-slate-200 dark:border-slate-700 rounded-xl max-w-2xl space-y-4"
                >
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">➕ Add New Category Card</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">ID (e.g. CS)</label>
                      <input name="catId" required placeholder="CS" className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">English Label</label>
                      <input name="catLabel" required placeholder="Computer Science" className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Urdu Label</label>
                      <input name="catLabelUr" placeholder="کمپیوٹر سائنس" className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-urdu" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Emoji</label>
                      <input name="catEmoji" placeholder="🖥️" className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500" />
                    </div>
                  </div>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors">
                    Add Category Card
                  </button>
                </form>
              </div>
            </div>

            {/* Custom notice messages if all categories are hidden */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-6 space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-white">Multilingual Notice Message (Announcement if all projects/categories are hidden)</h3>
              <p className="text-xs text-slate-500">
                Configure custom notices here. If all exhibition categories are toggled to "Hidden", visitors will be shown these messages according to their selected language preference.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">English Message</label>
                  <textarea
                    value={settings.hiddenCategoriesMessageEn || ''}
                    onChange={(e) => setSettings({ ...settings, hiddenCategoriesMessageEn: e.target.value })}
                    rows={3}
                    placeholder="e.g. The exhibition is temporarily closed or no projects are currently visible."
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Urdu Message (اردو پیغام)</label>
                  <textarea
                    value={settings.hiddenCategoriesMessageUr || ''}
                    onChange={(e) => setSettings({ ...settings, hiddenCategoriesMessageUr: e.target.value })}
                    rows={3}
                    placeholder="مثال: نمائش عارضی طور پر بند ہے یا فی الحال کوئی پروجیکٹ دستیاب نہیں ہے۔"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-urdu"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Roman Urdu Message</label>
                  <textarea
                    value={settings.hiddenCategoriesMessageRoman || ''}
                    onChange={(e) => setSettings({ ...settings, hiddenCategoriesMessageRoman: e.target.value })}
                    rows={3}
                    placeholder="e.g. Exhibition temporary taur par closed hai ya koi project abhi visible nahi hai."
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-700 pt-6">
              <h3 className="font-bold text-slate-800 dark:text-white mb-4">Change Password</h3>
              <PasswordChangeForm />
            </div>
            <button
              onClick={() => saveSettings(settings)}
              disabled={savingSettings}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {savingSettings ? 'Saving...' : 'Save All Settings'}
            </button>
          </div>
        )}

        {/* Tab: Analytics */}
        {tab === 'analytics' && (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-6">Project Analytics</h2>
            <div className="space-y-4">
              {[...projects].sort((a, b) => b.visitorCount - a.visitorCount).map((p) => (
                <div key={p.id} className="flex items-center gap-4">
                  <div className="w-48 truncate text-sm font-medium text-slate-700 dark:text-slate-300">{p.title}</div>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>👁 {p.visitorCount} visitors</span>
                      <span>⭐ {p.averageRating} ({p.totalRatings} ratings)</span>
                      <span>🗳️ {p.voteCount} votes</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${Math.min((p.visitorCount / Math.max(...projects.map(x => x.visitorCount), 1)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {projects.length === 0 && (
                <p className="text-slate-400 text-center py-8">No data yet. Add projects and share the link!</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Project Modal */}
      {showModal && (
        <AdminProjectModal
          project={editProject}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); loadProjects() }}
          categories={settings?.categories || []}
          onSettingsUpdated={loadSettings}
        />
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">Delete Project?</h3>
            <p className="text-slate-500 text-sm mb-6">This cannot be undone. The project and all its data will be deleted.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg font-medium text-sm">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium text-sm hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function PasswordChangeForm() {
  const [newPass, setNewPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleChange() {
    if (!newPass || newPass !== confirm) { toast.error('Passwords do not match'); return }
    if (newPass.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: newPass }),
      })
      if (res.ok) { toast.success('Password updated!'); setNewPass(''); setConfirm('') }
      else toast.error('Failed to update password')
    } catch { toast.error('Network error') }
    finally { setSaving(false) }
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 max-w-lg">
      <input type="password" placeholder="New password" value={newPass} onChange={(e) => setNewPass(e.target.value)}
        className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input type="password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
        className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button onClick={handleChange} disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap">
        {saving ? '...' : 'Update'}
      </button>
    </div>
  )
}
