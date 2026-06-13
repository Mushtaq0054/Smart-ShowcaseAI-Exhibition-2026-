export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getProjectById, logQuestion } from '@/lib/firebase'
import { buildSystemPrompt, callGeminiWithRotation } from '@/lib/gemini'
import type { ChatMessage } from '@/lib/types'

export async function POST(request: NextRequest) {
  let language: 'en' | 'ur' | 'roman' = 'en'
  try {
    const body = await request.json()
    const { projectId, message, conversationHistory, language: lang = 'en' } = body as {
      projectId: string
      message: string
      conversationHistory: ChatMessage[]
      language?: 'en' | 'ur' | 'roman'
    }
    language = lang

    if (!projectId || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Fetch project from Firebase
    const project = await getProjectById(projectId)
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Build AI system prompt with this project's data
    const systemPrompt = buildSystemPrompt(project, language)

    // Call Gemini with key rotation
    const reply = await callGeminiWithRotation(systemPrompt, conversationHistory, language)

    // Log question to analytics (non-blocking)
    logQuestion(projectId, message).catch(() => {})

    return NextResponse.json({ reply })
  } catch (error: unknown) {
    const err = error as { message?: string }
    if (err.message === 'NO_KEYS') {
      const reply = language === 'ur'
        ? 'Gemini API keys کنفیگر نہیں ہیں۔ براہ کرم ایڈمن پینل میں کیز شامل کریں۔'
        : language === 'roman'
        ? 'Gemini API keys configured nahi hain. Please admin panel mein keys add karein.'
        : 'API keys not configured. Admin please add Gemini API keys in the admin panel.'
      return NextResponse.json({ reply }, { status: 200 })
    }
    console.error('Chat API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
