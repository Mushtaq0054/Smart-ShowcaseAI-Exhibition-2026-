export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getApiKeysDoc, saveApiKeysDoc } from '@/lib/firebase'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { encrypt } from '@/lib/encryption'
import { v4 as uuidv4 } from 'uuid'
import type { ApiKey } from '@/lib/types'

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
    const doc = await getApiKeysDoc()
    const keys = (doc?.keys ?? []).map((k) => ({
      ...k,
      encryptedKey: k.encryptedKey.slice(0, 8) + '...' + k.encryptedKey.slice(-8), // Mask key
    }))
    return NextResponse.json({ keys })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch keys' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authError = authCheck(request)
  if (authError) return authError

  try {
    const { rawKey } = await request.json()
    if (!rawKey || rawKey.trim().length < 15) {
      return NextResponse.json({ error: 'Invalid Gemini API key format. Key must be at least 15 characters.' }, { status: 400 })
    }

    const doc = await getApiKeysDoc()
    const keys = doc?.keys ?? []

    const encryptedKey = encrypt(rawKey)
    const newKey: ApiKey = {
      id: uuidv4(),
      encryptedKey,
      label: `Key ${keys.length + 1} (${rawKey.substring(0, 8)}...)`,
      status: 'active',
      addedAt: Date.now(),
      lastUsed: 0,
      requestCount: 0,
    }

    keys.push(newKey)
    await saveApiKeysDoc({ keys, currentIndex: doc?.currentIndex ?? 0 })

    return NextResponse.json({ success: true, id: newKey.id })
  } catch {
    return NextResponse.json({ error: 'Failed to add key' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const authError = authCheck(request)
  if (authError) return authError

  try {
    const { keyId } = await request.json()
    const doc = await getApiKeysDoc()
    if (!doc) return NextResponse.json({ error: 'No keys found' }, { status: 404 })

    const keys = doc.keys.filter((k) => k.id !== keyId)
    await saveApiKeysDoc({ ...doc, keys })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete key' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const authCheck2 = authCheck(request)
  if (authCheck2) return authCheck2

  try {
    const { keyId, status } = await request.json()
    const doc = await getApiKeysDoc()
    if (!doc) return NextResponse.json({ error: 'No keys found' }, { status: 404 })

    const keys = doc.keys.map((k) =>
      k.id === keyId ? { ...k, status } : k
    )
    await saveApiKeysDoc({ ...doc, keys })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update key status' }, { status: 500 })
  }
}
