export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getAdminSettings } from '@/lib/firebase'

export async function GET(request: NextRequest) {
  try {
    const settings = await getAdminSettings()
    const now = Date.now()

    let isOpen = false
    let hasEnded = false

    if (settings?.votingManualOverride === 'open') {
      isOpen = true
    } else if (settings?.votingManualOverride === 'closed') {
      isOpen = false
    } else {
      const start = settings?.votingStartTime
      const end = settings?.votingEndTime
      if (start && end) {
        isOpen = now >= start && now <= end
        hasEnded = now > end
      }
    }

    return NextResponse.json({
      isOpen,
      hasEnded,
      startTime: settings?.votingStartTime ?? null,
      endTime: settings?.votingEndTime ?? null,
      manualOverride: settings?.votingManualOverride ?? null,
    })
  } catch {
    return NextResponse.json({ isOpen: false, hasEnded: false, startTime: null, endTime: null, manualOverride: null })
  }
}
