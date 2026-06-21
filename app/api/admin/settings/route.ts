export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getAdminSettings, updateAdminSettings, getAllProjects, updateProject, resetAllVotes } from '@/lib/firebase'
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

    // Handle Grand Opening Activation
    if (body.grandOpening) {
      const settings = await getAdminSettings()
      if (settings?.categories) {
        const updatedCats = settings.categories.map(c => ({ ...c, hidden: false }))
        await updateAdminSettings({ ...settings, categories: updatedCats })
      }
      const projects = await getAllProjects()
      await Promise.all(projects.map(p => updateProject(p.id, { hidden: false })))
      return NextResponse.json({ success: true, message: 'Grand Opening Activated! All categories and projects are now visible.' })
    }

    // Handle Grand Opening Practice Hide All
    if (body.practiceHideAll) {
      const settings = await getAdminSettings()
      if (settings?.categories) {
        const updatedCats = settings.categories.map(c => ({ ...c, hidden: true }))
        await updateAdminSettings({ ...settings, categories: updatedCats })
      }
      const projects = await getAllProjects()
      await Promise.all(projects.map(p => updateProject(p.id, { hidden: true })))
      return NextResponse.json({ success: true, message: 'All categories and projects have been hidden for testing!' })
    }

    // Handle statistics reset requests
    if (body.resetType) {
      if (body.resetType === 'visitors') {
        await updateAdminSettings({ websiteVisitorCount: 0 })
        return NextResponse.json({ success: true, message: 'Website visitor count reset' })
      }
      if (body.resetType === 'chat') {
        const projects = await getAllProjects()
        await Promise.all(projects.map(p => updateProject(p.id, { visitorCount: 0 })))
        return NextResponse.json({ success: true, message: 'Project chat visitor counts reset' })
      }
      if (body.resetType === 'votes') {
        await resetAllVotes()
        return NextResponse.json({ success: true, message: 'All votes reset' })
      }
      if (body.resetType === 'ratings') {
        const projects = await getAllProjects()
        await Promise.all(projects.map(p => updateProject(p.id, { averageRating: 0, totalRatings: 0 })))
        return NextResponse.json({ success: true, message: 'All project ratings reset' })
      }
      return NextResponse.json({ error: 'Invalid reset type' }, { status: 400 })
    }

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
