import { NextRequest, NextResponse } from 'next/server'
import { whopSdk } from '@/lib/whop-sdk'

/**
 * Generic notification endpoint that can be reused across the app
 *
 * Supports sending notifications to:
 * - Specific experiences (all members)
 * - Company teams (all team members)
 * - Individual users
 *
 * @example
 * // Send to all experience members
 * POST /api/notifications/send
 * {
 *   "title": "New Update!",
 *   "content": "Check out our latest feature",
 *   "experienceId": "exp_123",
 *   "senderUserId": "user_456",
 *   "restPath": "/updates"
 * }
 *
 * @example
 * // Send to company team
 * POST /api/notifications/send
 * {
 *   "title": "New Member Joined",
 *   "content": "Welcome to the team!",
 *   "companyTeamId": "team_123",
 *   "senderUserId": "user_456"
 * }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      title,
      content,
      experienceId,
      companyTeamId,
      senderUserId,
      restPath
    } = body

    // Validation
    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      )
    }

    if (!experienceId && !companyTeamId) {
      return NextResponse.json(
        { error: 'Either experienceId or companyTeamId is required' },
        { status: 400 }
      )
    }

    // Send the notification
    await whopSdk.notifications.sendPushNotification({
      title,
      content,
      experienceId,
      companyTeamId,
      senderUserId,
      restPath: restPath || '',
    })

    return NextResponse.json({
      success: true,
      message: 'Notification sent successfully'
    })
  } catch (error) {
    console.error('Failed to send notification:', error)
    return NextResponse.json(
      {
        error: 'Failed to send notification',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
