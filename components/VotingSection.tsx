'use client'

import { useState, useEffect, useRef } from 'react'
import type { Project, Language, TranslationKey, VotingStatus } from '@/lib/types'
import toast from 'react-hot-toast'

interface Props {
  projects: Project[]
  lang: Language
  t: TranslationKey
  settings: { votingStartTime: number | null; votingEndTime: number | null; votingManualOverride: 'open' | 'closed' | null } | null
}

export default function VotingSection({ projects, lang, t, settings }: Props) {
  const [status, setStatus] = useState<VotingStatus | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState<'list' | 'confirm' | 'success' | 'error' | 'closed'>('list')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [hasVoted, setHasVoted] = useState(false)
  const [message, setMessage] = useState('')
  const isUrdu = lang === 'ur'
  const intervalRef = useRef<NodeJS.Timeout>()

  // Check localStorage for already voted
  useEffect(() => {
    const voted = localStorage.getItem('voted')
    if (voted) {
      setHasVoted(true)
    }
  }, [])

  // Poll voting status
  useEffect(() => {
    async function fetchStatus() {
      try {
        const res = await fetch('/api/voting/status')
        const data = await res.json()
        setStatus(data)
      } catch {}
    }

    fetchStatus()
    intervalRef.current = setInterval(fetchStatus, 10000) // Check every 10 sec
    return () => clearInterval(intervalRef.current)
  }, [])

  async function submitVote() {
    if (!selectedProject || submitting) return
    setSubmitting(true)

    try {
      const res = await fetch('/api/voting/cast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: selectedProject.id }),
      })

      if (res.status === 409) {
        setHasVoted(true)
        localStorage.setItem('voted', selectedProject.id)
        setStep('success')
        if (lang === 'ur') {
          setMessage('آپ پہلے ہی ووٹ دے چکے ہیں')
        } else if (lang === 'roman') {
          setMessage('Aap pehle hi vote de chuke hain')
        } else {
          setMessage('You have already voted')
        }
        return
      }

      if (!res.ok) {
        const data = await res.json()
        setStep('error')
        setMessage(data.error || 'Failed to submit vote')
        return
      }

      setHasVoted(true)
      localStorage.setItem('voted', selectedProject.id)
      setStep('success')
      if (lang === 'ur') {
        setMessage('شکریہ! آپ کا ووٹ کامیابی سے درج ہو گیا ہے۔')
      } else if (lang === 'roman') {
        setMessage('Shukriya! Aap ka vote kamyabi se register ho gaya hai.')
      } else {
        setMessage('Thank you! Your vote has been cast successfully.')
      }
    } catch {
      setStep('error')
      setMessage('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleOpenModal = () => {
    if (hasVoted) {
      setStep('success')
      if (lang === 'ur') {
        setMessage('آپ پہلے ہی ووٹ دے چکے ہیں')
      } else if (lang === 'roman') {
        setMessage('Aap pehle hi vote de chuke hain')
      } else {
        setMessage('You have already voted')
      }
    } else if (status && !status.isOpen) {
      setStep('closed')
    } else {
      setStep('list')
      setSelectedProject(null)
    }
    setIsOpen(true)
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes floatWiggle {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(-6px); }
        }
        .animate-wiggle-left {
          animation: floatWiggle 1.5s ease-in-out infinite;
        }
      `}} />

      {/* Floating Button Area */}
      <div className="fixed bottom-8 right-8 z-[90] flex items-center gap-2">
        {/* Helper Pointing Finger */}
        <div className="bg-slate-900/95 dark:bg-slate-800/95 text-white text-xs px-3.5 py-2 rounded-xl shadow-2xl border border-slate-700/60 backdrop-blur-sm animate-wiggle-left flex items-center gap-1.5 font-semibold text-right select-none">
          <span className={isUrdu ? 'font-urdu' : ''}>
            {isUrdu ? 'اپنا ووٹ یہاں ڈالیں' : 'Cast Your Vote'}
          </span>
          <span className="text-sm">👉</span>
        </div>

        {/* Circular Floating Button */}
        <button
          id="floating-vote-btn"
          onClick={handleOpenModal}
          className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-2xl hover:shadow-blue-500/50 flex flex-col items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 border-2 border-white/20 relative group"
        >
          {/* Pulsing ring */}
          <span className="absolute inset-0 rounded-full bg-blue-500/30 animate-ping group-hover:animate-none" />
          <span className="text-xl">🗳️</span>
          <span className={`text-[10px] font-extrabold tracking-wider uppercase -mt-0.5 ${isUrdu ? 'font-urdu' : ''}`}>
            {isUrdu ? 'ووٹ' : 'Vote'}
          </span>
        </button>
      </div>

      {/* Vote Selection Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          {step === 'success' && <ConfettiShower />}
          <div 
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col relative z-10"
            dir={isUrdu ? 'rtl' : 'ltr'}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className={`font-bold text-white text-base ${isUrdu ? 'font-urdu' : ''}`}>
                🗳️ {isUrdu ? 'ووٹنگ پینل' : 'Voting Panel'}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto max-h-[350px]">
              
              {/* STEP: LIST PROJECTS */}
              {step === 'list' && (
                <div className="space-y-4">
                  <div className="text-center mb-4">
                    <h4 className={`text-lg font-bold text-white ${isUrdu ? 'font-urdu' : ''}`}>
                      {isUrdu ? 'بہترین پروجیکٹ کو ووٹ دیں!' : 'Vote for the Best Project!'}
                    </h4>
                    <p className={`text-xs text-slate-400 mt-1 ${isUrdu ? 'font-urdu' : ''}`}>
                      {isUrdu ? 'نیچے دیے گئے پروجیکٹس میں سے کسی ایک کو منتخب کریں:' : 'Select one of the projects below to cast your vote:'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {projects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelectedProject(p)
                          setStep('confirm')
                        }}
                        className="w-full p-3.5 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 hover:border-blue-500/50 text-right transition-all flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-400 flex items-center justify-center text-sm font-bold border border-blue-500/20 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            🖥️
                          </span>
                          <span className={`text-sm font-semibold text-slate-200 group-hover:text-white text-left ${isUrdu ? 'font-urdu' : ''}`}>
                            {p.title}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                          {p.category}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP: CONFIRM VOTE */}
              {step === 'confirm' && selectedProject && (
                <div className="text-center py-4 space-y-4">
                  <div className="text-6xl animate-bounce">🤔</div>
                  <h4 className={`text-lg font-bold text-white px-2 ${isUrdu ? 'font-urdu' : ''}`}>
                    {isUrdu 
                      ? `کیا آپ واقعی "${selectedProject.title}" کو ووٹ دینا چاہتے ہیں؟` 
                      : `Are you sure you want to vote for "${selectedProject.title}"?`
                    }
                  </h4>
                  <p className={`text-xs text-slate-400 ${isUrdu ? 'font-urdu' : ''}`}>
                    {isUrdu ? 'ووٹ دینے کے بعد آپ اسے تبدیل نہیں کر سکتے۔' : 'Once submitted, your vote cannot be changed.'}
                  </p>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={submitVote}
                      disabled={submitting}
                      className={`flex-1 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors ${isUrdu ? 'font-urdu' : ''}`}
                    >
                      {submitting ? '...' : (isUrdu ? 'جی ہاں، ووٹ دیں' : 'Yes, Vote')}
                    </button>
                    <button
                      onClick={() => setStep('list')}
                      disabled={submitting}
                      className={`flex-1 py-3 rounded-xl font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors ${isUrdu ? 'font-urdu' : ''}`}
                    >
                      {isUrdu ? 'جی نہیں، واپس جائیں' : 'No, Go Back'}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP: SUCCESS */}
              {step === 'success' && (
                <div className="text-center py-6 space-y-4 animate-fade-in">
                  <div className="text-5xl">✅</div>
                  <h4 className={`text-lg font-bold text-white ${isUrdu ? 'font-urdu' : ''}`}>
                    {message}
                  </h4>
                  <p className={`text-xs text-slate-400 ${isUrdu ? 'font-urdu' : ''}`}>
                    {isUrdu ? 'ہماری نمائش کا حصہ بننے کے لیے شکریہ۔' : 'Thank you for participating in our exhibition.'}
                  </p>
                  <button
                    onClick={() => setIsOpen(false)}
                    className={`w-full mt-4 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors ${isUrdu ? 'font-urdu' : ''}`}
                  >
                    {isUrdu ? 'بند کریں' : 'Close'}
                  </button>
                </div>
              )}

              {/* STEP: ERROR */}
              {step === 'error' && (
                <div className="text-center py-6 space-y-4">
                  <div className="text-5xl">⚠️</div>
                  <h4 className={`text-lg font-bold text-red-500 ${isUrdu ? 'font-urdu' : ''}`}>
                    {message}
                  </h4>
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => setStep('list')}
                      className={`flex-1 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors ${isUrdu ? 'font-urdu' : ''}`}
                    >
                      {isUrdu ? 'دوبارہ کوشش کریں' : 'Try Again'}
                    </button>
                    <button
                      onClick={() => setIsOpen(false)}
                      className={`flex-1 py-3 rounded-xl font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors ${isUrdu ? 'font-urdu' : ''}`}
                    >
                      {isUrdu ? 'بند کریں' : 'Close'}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP: CLOSED */}
              {step === 'closed' && (() => {
                const now = Date.now()
                const start = status?.startTime
                const end = status?.endTime
                const override = status?.manualOverride

                let isNotStartedYet = false
                if (override === 'closed') {
                  isNotStartedYet = false
                } else if (start && now < start) {
                  isNotStartedYet = true
                } else if (!start && !override) {
                  isNotStartedYet = true
                }

                let title = ''
                let description = ''

                if (isNotStartedYet) {
                  if (lang === 'ur') {
                    title = 'ووٹنگ ابھی شروع نہیں ہوئی'
                    description = 'ابھی ووٹ کاسٹ کرنے کا وقت شروع نہیں ہوا۔ برائے مہربانی انتظار کریں۔'
                  } else if (lang === 'roman') {
                    title = 'Voting Start Nahi Hui'
                    description = 'Abhi vote cast karne ka time start nahi hua. Baraye meherbani wait kijiyega.'
                  } else {
                    title = 'Voting Not Started'
                    description = 'Voting has not started yet. Please wait.'
                  }
                } else {
                  if (lang === 'ur') {
                    title = 'ووٹنگ بند ہو چکی ہے'
                    description = 'برائے مہربانی انتظار کریں، ووٹنگ سسٹم بند ہو چکا ہے۔'
                  } else if (lang === 'roman') {
                    title = 'Voting Close Hai'
                    description = 'Baraye meherbani wait karein, vote casting system close hai.'
                  } else {
                    title = 'Voting Closed'
                    description = 'Please wait, the voting system is closed.'
                  }
                }

                return (
                  <div className="text-center py-6 space-y-4">
                    <div className="text-5xl">{isNotStartedYet ? '⏳' : '🔒'}</div>
                    <h4 className={`text-lg font-bold text-white ${isUrdu ? 'font-urdu' : ''}`}>
                      {title}
                    </h4>
                    <p className={`text-xs text-slate-400 ${isUrdu ? 'font-urdu' : ''}`}>
                      {description}
                    </p>
                    <button
                      onClick={() => setIsOpen(false)}
                      className={`w-full mt-4 py-3 rounded-xl font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors ${isUrdu ? 'font-urdu' : ''}`}
                    >
                      {isUrdu ? 'بند کریں' : 'Close'}
                    </button>
                  </div>
                )
              })()}

            </div>
          </div>
        </div>
      )}
    </>
  )
}

function ConfettiShower() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    interface Particle {
      x: number
      y: number
      size: number
      color: string
      speedX: number
      speedY: number
      rotation: number
      rotationSpeed: number
    }

    const colors = ['#f43f5e', '#3b82f6', '#10b981', '#eab308', '#a855f7', '#ff7849']
    const particles: Particle[] = []

    for (let i = 0; i < 150; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() * 80 - 40),
        y: canvas.height + Math.random() * 30,
        size: 6 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: Math.random() * 14 - 7,
        speedY: -12 - Math.random() * 18,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: Math.random() * 0.2 - 0.1
      })
    }

    let animationId: number
    const gravity = 0.4

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particles.forEach((p) => {
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size)
        ctx.restore()

        p.x += p.speedX
        p.y += p.speedY
        p.speedY += gravity
        p.rotation += p.rotationSpeed
      })

      animationId = requestAnimationFrame(draw)
    }

    draw()

    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth
        canvasRef.current.height = window.innerHeight
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 pointer-events-none w-full h-full z-[105]" 
    />
  )
}

