export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getAdminSettings } from '@/lib/firebase'
import { setAdminSession, checkRateLimit, recordFailedAttempt, clearFailedAttempts } from '@/lib/auth'

export async function POST(request: NextRequest) {
  // Get IP for rate limiting
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1'

  // Check rate limit
  const rateCheck = checkRateLimit(ip)
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed attempts. Try again in ${Math.ceil((rateCheck.remainingSeconds ?? 0) / 60)} minutes.`,
      },
      { status: 429 }
    )
  }

  try {
    const { password } = await request.json()

    if (!password) {
      return NextResponse.json({ error: 'Password required' }, { status: 400 })
    }

    // Get admin settings from Firebase
    const settings = await getAdminSettings()
    const storedHash = settings?.passwordHash || process.env.ADMIN_PASSWORD_HASH || ''

    if (!storedHash) {
      return NextResponse.json(
        { error: 'Admin not configured. Please run: npm run setup-admin' },
        { status: 500 }
      )
    }

    const isValid = await bcrypt.compare(password, storedHash)

    if (!isValid) {
      recordFailedAttempt(ip)
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
    }

    clearFailedAttempts(ip)
    setAdminSession()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
