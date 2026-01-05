import { NextResponse } from 'next/server'
import { whopSdk } from '@/lib/whop-sdk'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params
    
    // Fetch user data from Whop
    const user = await whopSdk.users.getUser({ userId: userId })
    
    // Return the user data we need for forms
    // Note: Whop SDK doesn't provide email in public profile
    return NextResponse.json({
      id: user.id,
      username: user.username || userId,
      email: '', // Email is not available in public profile
      name: user.name || '',
      profilePicture: user.profilePicture?.sourceUrl || null,
    })
  } catch (error) {
    console.error('Error fetching user:', error)
    // Return basic data if fetch fails
    const { userId } = await params
    return NextResponse.json({
      id: userId,
      username: userId,
      email: '',
      name: '',
      profilePicture: null,
    })
  }
}
