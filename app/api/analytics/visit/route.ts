export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { incrementVisitorCount, incrementGlobalVisitorCount } from '@/lib/firebase'

export async function POST(request: NextRequest) {
  try {
    const { projectId } = await request.json()
    if (!projectId) {
      return NextResponse.json({ error: 'Missing projectId' }, { status: 400 })
    }
    if (projectId === 'global') {
      await incrementGlobalVisitorCount()
    } else {
      await incrementVisitorCount(projectId)
    }
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to track visit' }, { status: 500 })
  }
}
