'use client'

import { useState } from 'react'
import type { Project, CategoryItem } from '@/lib/types'
import toast from 'react-hot-toast'

interface Props {
  project: Project | null
  onClose: () => void
  onSaved: () => void
  categories?: CategoryItem[]
  onSettingsUpdated?: () => void
}

const EMPTY: Omit<Project, 'id' | 'createdAt' | 'visitorCount' | 'averageRating' | 'totalRatings' | 'voteCount' | 'isFeatured'> = {
  title: '', shortDescription: '', fullDescription: '', teamMembers: [{ name: '', role: '' }],
  category: 'SE', technologies: [], problemStatement: '', solution: '', features: '',
  futurePlans: '', demoLink: '', imageUrl: '', hidden: false, supervisor: ''
}

export default function AdminProjectModal({ project, onClose, onSaved, categories = [], onSettingsUpdated }: Props) {
  const fallbackCats = [
    { id: 'CS', label: 'CS', labelUr: 'CS', emoji: '🖥️' },
    { id: 'SE', label: 'SE', labelUr: 'SE', emoji: '💻' },
    { id: 'AI', label: 'AI', labelUr: 'AI', emoji: '🤖' },
  ]
  const allCats = categories.length > 0 ? categories : fallbackCats

  const [form, setForm] = useState(project ? {
    title: project.title, shortDescription: project.shortDescription, fullDescription: project.fullDescription,
    teamMembers: project.teamMembers, category: project.category, technologies: project.technologies,
    problemStatement: project.problemStatement, solution: project.solution, features: project.features,
    futurePlans: project.futurePlans, demoLink: project.demoLink, imageUrl: project.imageUrl,
    hidden: project.hidden || false, supervisor: project.supervisor || ''
  } : { ...EMPTY, category: allCats[0]?.id || 'SE' })

  const [techInput, setTechInput] = useState(project ? project.technologies.join(', ') : '')
  const [saving, setSaving] = useState(false)

  // Add category state
  const [showAddCat, setShowAddCat] = useState(false)
  const [catForm, setCatForm] = useState({ id: '', label: '', labelUr: '', emoji: '📁' })
  const [addingCat, setAddingCat] = useState(false)

  function setTeamMember(i: number, field: 'name' | 'role', val: string) {
    const members = [...form.teamMembers]
    members[i] = { ...members[i], [field]: val }
    setForm({ ...form, teamMembers: members })
  }

  function addMember() {
    setForm({ ...form, teamMembers: [...form.teamMembers, { name: '', role: '' }] })
  }

  function removeMember(i: number) {
    setForm({ ...form, teamMembers: form.teamMembers.filter((_, idx) => idx !== i) })
  }

  async function handleSave() {
    if (!form.title || !form.shortDescription || !form.fullDescription) {
      toast.error('Please fill in Title, Short Description, and Full Description')
      return
    }
    setSaving(true)
    const payload = {
      ...form,
      technologies: techInput.split(',').map((t) => t.trim()).filter(Boolean),
      teamMembers: form.teamMembers.filter((m) => m.name.trim()),
    }
    try {
      const res = await fetch('/api/admin/projects', {
        method: project ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project ? { id: project.id, ...payload } : payload),
      })
      if (res.ok) { toast.success(project ? 'Project updated!' : 'Project added!'); onSaved() }
      else toast.error('Failed to save project')
    } catch { toast.error('Network error') }
    finally { setSaving(false) }
  }

  async function handleAddCategory() {
    const id = catForm.id.trim().toUpperCase()
    const label = catForm.label.trim()
    const labelUr = catForm.labelUr.trim()
    const emoji = catForm.emoji.trim()

    if (!id || !label || !labelUr) {
      toast.error('Please fill in Category Code, English Name, and Urdu Name')
      return
    }

    setAddingCat(true)
    try {
      const updatedCategories = [...allCats]
      if (updatedCategories.some(c => c.id === id)) {
        toast.error('Category Code already exists')
        setAddingCat(false)
        return
      }

      const newCatItem: CategoryItem = { id, label, labelUr, emoji }
      updatedCategories.push(newCatItem)

      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: updatedCategories }),
      })

      if (res.ok) {
        toast.success('Category added!')
        setForm({ ...form, category: id })
        setShowAddCat(false)
        setCatForm({ id: '', label: '', labelUr: '', emoji: '📁' })
        if (onSettingsUpdated) {
          onSettingsUpdated()
        }
      } else {
        toast.error('Failed to save category')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setAddingCat(false)
    }
  }

  const inputClass = "w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
  const labelClass = "block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1"

  return (
    <div className="fixed inset-0 bg-black/60 z-50 overflow-y-auto flex justify-center items-start p-2 sm:p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl my-2 sm:my-8 relative">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
          <h2 className="font-bold text-slate-900 dark:text-white text-lg">{project ? '✏️ Edit Project' : '➕ Add New Project'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">×</button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className={labelClass}>Project Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="e.g. Smart Attendance System" />
          </div>
          <div>
            <label className={labelClass}>Short Description * (shown on card, 1-2 lines)</label>
            <input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className={inputClass} placeholder="Brief project overview" />
          </div>
          <div>
            <label className={labelClass}>Full Description * (this is what AI uses — be very detailed!)</label>
            <textarea value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} rows={4} className={inputClass} placeholder="Explain everything about this project in detail. The more detail, the smarter the AI will be." />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={labelClass}>Category</label>
              <button 
                type="button" 
                onClick={() => setShowAddCat(true)} 
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
              >
                + Add New Category
              </button>
            </div>
            <select 
              value={form.category} 
              onChange={(e) => setForm({ ...form, category: e.target.value })} 
              className={`${inputClass} bg-white dark:bg-slate-800 text-slate-900 dark:text-white`}
            >
              {allCats.map((c) => (
                <option key={c.id} value={c.id} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                  {c.emoji} {c.label} ({c.labelUr})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Technologies Used (comma separated)</label>
            <input value={techInput} onChange={(e) => setTechInput(e.target.value)} className={inputClass} placeholder="React, Firebase, Python, OpenCV" />
          </div>
          <div>
            <label className={labelClass}>Problem Statement *</label>
            <textarea value={form.problemStatement} onChange={(e) => setForm({ ...form, problemStatement: e.target.value })} rows={2} className={inputClass} placeholder="What problem does this project solve?" />
          </div>
          <div>
            <label className={labelClass}>Solution & Features *</label>
            <textarea value={form.solution} onChange={(e) => setForm({ ...form, solution: e.target.value })} rows={3} className={inputClass} placeholder="How does it solve the problem? What are the key features?" />
          </div>
          <div>
            <label className={labelClass}>Future Plans</label>
            <textarea value={form.futurePlans} onChange={(e) => setForm({ ...form, futurePlans: e.target.value })} rows={2} className={inputClass} placeholder="What improvements are planned?" />
          </div>
          <div>
            <label className={labelClass}>Demo Link (optional)</label>
            <input value={form.demoLink} onChange={(e) => setForm({ ...form, demoLink: e.target.value })} className={inputClass} placeholder="https://..." />
          </div>

          <div className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-900/40 rounded-lg border border-slate-100 dark:border-slate-700/60">
            <input 
              type="checkbox" 
              id="project-hidden-checkbox"
              checked={form.hidden} 
              onChange={(e) => setForm({ ...form, hidden: e.target.checked })} 
              className="w-4 h-4 text-blue-600 border-slate-300 dark:border-slate-650 rounded focus:ring-blue-500 bg-transparent cursor-pointer"
            />
            <label htmlFor="project-hidden-checkbox" className="text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
              Hide this project from visitors (پراجیکٹ چھپائیں)
            </label>
          </div>

          {/* Supervisor */}
          <div>
            <label className={labelClass}>Supervisor (سپروائزر)</label>
            <input 
              type="text" 
              value={form.supervisor || ''} 
              onChange={(e) => setForm({ ...form, supervisor: e.target.value })} 
              className={inputClass} 
              placeholder="e.g. Dr. John Doe / Prof. Ali Khan" 
            />
          </div>

          {/* Team Members */}
          <div>
            <label className={labelClass}>Team Members *</label>
            <div className="space-y-2">
              {form.teamMembers.map((m, i) => (
                <div key={i} className="flex flex-col sm:flex-row gap-2 border border-slate-100 dark:border-slate-700/50 p-2.5 rounded-xl sm:border-none sm:p-0">
                  <div className="flex gap-2 w-full">
                    <input value={m.name} onChange={(e) => setTeamMember(i, 'name', e.target.value)} className={inputClass} placeholder="Name" />
                    <input value={m.role} onChange={(e) => setTeamMember(i, 'role', e.target.value)} className={inputClass} placeholder="Role" />
                    {form.teamMembers.length > 1 && (
                      <button onClick={() => removeMember(i)} className="px-2 text-red-400 hover:text-red-600 sm:hidden">×</button>
                    )}
                  </div>
                  {form.teamMembers.length > 1 && (
                    <button onClick={() => removeMember(i)} className="hidden sm:block px-2 text-red-400 hover:text-red-600">×</button>
                  )}
                </div>
              ))}
              <button onClick={addMember} className="text-sm text-blue-600 hover:underline">+ Add member</button>
            </div>
          </div>
        </div>

        <div className="flex gap-3 p-5 border-t border-slate-100 dark:border-slate-700">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-sm">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-50">
            {saving ? 'Saving...' : project ? 'Update Project' : 'Add Project'}
          </button>
        </div>

        {/* Add Category Modal (Nested) */}
        {showAddCat && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">✨ Add New Category</h3>
              
              <div>
                <label className={labelClass}>Category Code (ID) *</label>
                <input 
                  value={catForm.id} 
                  onChange={(e) => setCatForm({ ...catForm, id: e.target.value })} 
                  className={inputClass} 
                  placeholder="e.g. MECH, CIVIL, EE" 
                />
              </div>

              <div>
                <label className={labelClass}>Name (English) *</label>
                <input 
                  value={catForm.label} 
                  onChange={(e) => setCatForm({ ...catForm, label: e.target.value })} 
                  className={inputClass} 
                  placeholder="e.g. Mechanical Engineering" 
                />
              </div>

              <div>
                <label className={labelClass}>Name (Urdu) *</label>
                <input 
                  value={catForm.labelUr} 
                  onChange={(e) => setCatForm({ ...catForm, labelUr: e.target.value })} 
                  className={inputClass} 
                  placeholder="e.g. مکینیکل انجینئرنگ" 
                />
              </div>

              <div>
                <label className={labelClass}>Emoji *</label>
                <input 
                  value={catForm.emoji} 
                  onChange={(e) => setCatForm({ ...catForm, emoji: e.target.value })} 
                  className={inputClass} 
                  placeholder="e.g. ⚙️, ⚡, 🏗️" 
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddCat(false)} 
                  className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={handleAddCategory} 
                  disabled={addingCat}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-50"
                >
                  {addingCat ? 'Adding...' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
