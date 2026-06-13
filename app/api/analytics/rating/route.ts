export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { saveRating } from '@/lib/firebase'

export async function POST(request: NextRequest) {
  try {
    const { projectId, stars } = await request.json()
    if (!projectId || !stars || stars < 1 || stars > 5) {
      return NextResponse.json({ error: 'Invalid rating data' }, { status: 400 })
    }
    await saveRating(projectId, stars)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to save rating' }, { status: 500 })
  }
}
