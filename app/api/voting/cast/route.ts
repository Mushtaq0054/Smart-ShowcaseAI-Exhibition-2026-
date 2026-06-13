export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { castVote, hasVotedByIp, getAdminSettings } from '@/lib/firebase'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      '127.0.0.1'

    // Check if voting is open
    const settings = await getAdminSettings()
    const now = Date.now()

    let isOpen = false
    if (settings?.votingManualOverride === 'open') {
      isOpen = true
    } else if (settings?.votingManualOverride === 'closed') {
      isOpen = false
    } else {
      const start = settings?.votingStartTime
      const end = settings?.votingEndTime
      if (start && end) {
        isOpen = now >= start && now <= end
      }
    }

    if (!isOpen) {
      return NextResponse.json({ error: 'Voting is not currently open' }, { status: 403 })
    }

    // Check IP duplicate
    const alreadyVoted = await hasVotedByIp(ip)
    if (alreadyVoted) {
      return NextResponse.json({ error: 'Already voted from this IP' }, { status: 409 })
    }

    const { projectId } = await request.json()
    if (!projectId) {
      return NextResponse.json({ error: 'Missing projectId' }, { status: 400 })
    }

    await castVote({
      projectId,
      ip,
      deviceHash: uuidv4(),
      timestamp: Date.now(),
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to cast vote' }, { status: 500 })
  }
}
