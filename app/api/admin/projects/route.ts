export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import {
  getAllProjects,
  createProject,
  updateProject,
  deleteProject,
} from '@/lib/firebase'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import type { Project } from '@/lib/types'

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
    const projects = await getAllProjects()
    return NextResponse.json({ projects })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authError = authCheck(request)
  if (authError) return authError

  try {
    const data = await request.json()
    const id = await createProject(data as Omit<Project, 'id'>)
    return NextResponse.json({ id })
  } catch {
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const authError = authCheck(request)
  if (authError) return authError

  try {
    const body = await request.json()
    if (Array.isArray(body)) {
      for (const item of body) {
        const { id, ...data } = item
        if (id) {
          await updateProject(id, data as Partial<Project>)
        }
      }
      return NextResponse.json({ success: true })
    }

    const { id, ...data } = body
    if (!id) return NextResponse.json({ error: 'Missing project id' }, { status: 400 })
    await updateProject(id, data as Partial<Project>)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const authError = authCheck(request)
  if (authError) return authError

  try {
    const { id } = await request.json()
    if (!id) return NextResponse.json({ error: 'Missing project id' }, { status: 400 })
    await deleteProject(id)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
  }
}
