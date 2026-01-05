import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { whopSdk } from '@/lib/whop-sdk'

export async function GET(request: Request) {
  try {
    const headersList = await headers()
    // Prefer explicit bearer from client if provided
    const auth = request.headers.get('authorization') || ''
    if (auth.startsWith('Bearer ')) {
      const token = auth.slice('Bearer '.length)
      const h = new Headers(headersList)
      h.set('x-whop-user-token', token)
      const { userId } = await whopSdk.verifyUserToken(h)
      return NextResponse.json({ userId })
    }
    const { userId } = await whopSdk.verifyUserToken(headersList)
    return NextResponse.json({ userId })
  } catch (error) {
    console.warn('Failed to verify user token in /api/whoami', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
