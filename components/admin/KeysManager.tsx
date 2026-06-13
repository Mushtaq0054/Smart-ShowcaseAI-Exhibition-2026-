'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

interface KeyDisplay {
  id: string
  encryptedKey: string
  label: string
  status: 'active' | 'exhausted' | 'error' | 'standby'
  addedAt: number
  requestCount: number
}

const STATUS_BADGE: Record<string, string> = {
  active: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  standby: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  exhausted: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  error: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
}

export default function KeysManager() {
  const [keys, setKeys] = useState<KeyDisplay[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [rawKey, setRawKey] = useState('')
  const [adding, setAdding] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  async function loadKeys() {
    try {
      const res = await fetch('/api/admin/keys')
      if (res.ok) {
        const data = await res.json()
        setKeys(data.keys || [])
      }
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { loadKeys() }, [])

  async function handleAdd() {
    if (!rawKey.trim()) { toast.error('Please paste a Gemini API key'); return }
    setAdding(true)
    try {
      const res = await fetch('/api/admin/keys', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawKey: rawKey.trim() }),
      })
      const data = await res.json()
      if (res.ok) { toast.success('Key added! Takes effect instantly.'); setRawKey(''); setShowAdd(false); loadKeys() }
      else toast.error(data.error || 'Failed to add key')
    } catch { toast.error('Network error') }
    finally { setAdding(false) }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch('/api/admin/keys', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyId: id }),
      })
      if (res.ok) { toast.success('Key removed'); setDeleteId(null); loadKeys() }
      else toast.error('Failed to remove key')
    } catch { toast.error('Network error') }
  }

  async function resetStatus(id: string) {
    try {
      await fetch('/api/admin/keys', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyId: id, status: 'active' }),
      })
      toast.success('Key reset to active'); loadKeys()
    } catch {}
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
        <div>
          <h2 className="font-bold text-slate-900 dark:text-white">Gemini API Keys ({keys.length})</h2>
          <p className="text-xs text-slate-500 mt-0.5">Keys are AES-256 encrypted before saving. New keys take effect instantly.</p>
        </div>
        <button
          id="add-key-btn"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700"
        >
          + Add Key
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-400">Loading...</div>
      ) : keys.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-slate-400 mb-2">No API keys added yet.</p>
          <p className="text-sm text-slate-500">Get free keys from <a href="https://aistudio.google.com" target="_blank" className="text-blue-600 hover:underline">aistudio.google.com</a></p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {keys.map((k, i) => (
            <div key={k.id} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 gap-2">
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="text-slate-400 text-sm font-mono w-5 flex-shrink-0">{i + 1}</span>
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{k.label}</p>
                  <p className="text-xs text-slate-400 font-mono truncate max-w-[140px] sm:max-w-xs">{k.encryptedKey}</p>
                  <p className="text-xs text-slate-400">{k.requestCount} requests</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${STATUS_BADGE[k.status] || STATUS_BADGE.standby}`}>
                  {k.status}
                </span>
                {(k.status === 'exhausted' || k.status === 'error') && (
                  <button onClick={() => resetStatus(k.id)} className="text-xs text-blue-600 hover:underline">Reset</button>
                )}
                <button onClick={() => setDeleteId(k.id)} className="text-red-400 hover:text-red-600 text-sm">🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Key Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-4">Add Gemini API Key</h3>
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">API Key (paste full key)</label>
                <textarea value={rawKey} onChange={(e) => setRawKey(e.target.value)} rows={3} placeholder="AIzaSy..."
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-transparent text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <p className="text-xs text-slate-400">Get keys from <a href="https://aistudio.google.com" target="_blank" className="text-blue-600 hover:underline">aistudio.google.com</a> → Get API Key</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setShowAdd(false); setRawKey('') }} className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg font-medium text-sm">Cancel</button>
              <button onClick={handleAdd} disabled={adding} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold text-sm hover:bg-blue-700 disabled:opacity-50">
                {adding ? 'Adding...' : 'Add Key'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Remove this key?</h3>
            <p className="text-slate-500 text-sm mb-4">The key will be deleted permanently.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg font-medium text-sm">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium text-sm hover:bg-red-700">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
