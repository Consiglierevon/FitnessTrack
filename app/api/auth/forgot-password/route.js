import { query } from '@/lib/db'

export async function POST(request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return Response.json(
        { message: 'Email is required' },
        { status: 400 }
      )
    }

    // Check if user exists
    const users = await query(
      'SELECT id, email FROM user WHERE email = ?',
      [email]
    )

    if (users.length === 0) {
      // Don't reveal if user exists for security
      return Response.json({
        message: 'If your email exists in our system, you will receive a reset link'
      })
    }

    // In a real app, you would:
    // 1. Generate a reset token
    // 2. Save it to database with expiration
    // 3. Send email with reset link
    // 4. For now, just return success

    return Response.json({
      message: 'If your email exists in our system, you will receive a reset link'
    })

  } catch (error) {
    console.error('Forgot password error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}