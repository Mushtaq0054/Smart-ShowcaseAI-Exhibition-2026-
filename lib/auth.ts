import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

const SESSION_COOKIE = 'admin_session'
const SESSION_VALUE = 'authenticated'
const MAX_AGE = 60 * 60 * 24 // 24 hours

export function setAdminSession(): void {
  cookies().set(SESSION_COOKIE, SESSION_VALUE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: MAX_AGE,
    path: '/',
  })
}

export function clearAdminSession(): void {
  cookies().delete(SESSION_COOKIE)
}

export function isAdminAuthenticated(): boolean {
  const cookieStore = cookies()
  const session = cookieStore.get(SESSION_COOKIE)
  return session?.value === SESSION_VALUE
}

export function isAdminAuthenticatedFromRequest(request: NextRequest): boolean {
  const session = request.cookies.get(SESSION_COOKIE)
  return session?.value === SESSION_VALUE
}

// Rate limiting store (in-memory, resets on server restart)
const loginAttempts: Map<string, { count: number; blockedUntil: number }> = new Map()

export function checkRateLimit(ip: string): { allowed: boolean; remainingSeconds?: number } {
  const now = Date.now()
  const record = loginAttempts.get(ip)

  if (record && record.blockedUntil > now) {
    const remainingSeconds = Math.ceil((record.blockedUntil - now) / 1000)
    return { allowed: false, remainingSeconds }
  }

  return { allowed: true }
}

export function recordFailedAttempt(ip: string): void {
  const now = Date.now()
  const record = loginAttempts.get(ip) ?? { count: 0, blockedUntil: 0 }
  const newCount = record.count + 1

  if (newCount >= 5) {
    loginAttempts.set(ip, { count: newCount, blockedUntil: now + 15 * 60 * 1000 })
  } else {
    loginAttempts.set(ip, { count: newCount, blockedUntil: 0 })
  }
}

export function clearFailedAttempts(ip: string): void {
  loginAttempts.delete(ip)
}
