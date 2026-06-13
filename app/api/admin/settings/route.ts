export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getAdminSettings, updateAdminSettings } from '@/lib/firebase'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import bcrypt from 'bcryptjs'

function authCheck(req: NextRequest) {
  if (!isAdminAuthenticatedFromRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return null
}

export async function GET(request: NextRequest) {
  const authError = authCheck(request)
  if (authError) return authError

  try {
    const settings = await getAdminSettings()
    // Never return passwordHash to client
    if (settings) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash: _, ...safeSettings } = settings
      return NextResponse.json({ settings: safeSettings })
    }
    return NextResponse.json({ settings: null })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const authError = authCheck(request)
  if (authError) return authError

  try {
    const body = await request.json()

    // If changing password
    if (body.newPassword) {
      const hash = await bcrypt.hash(body.newPassword, 10)
      await updateAdminSettings({ passwordHash: hash })
      return NextResponse.json({ success: true, message: 'Password updated' })
    }

    // Remove newPassword from update if present
    const { newPassword: _, currentPassword: __, ...updateData } = body
    await updateAdminSettings(updateData)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}
