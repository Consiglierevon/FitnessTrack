import { authenticate } from '@/lib/auth'
import { query } from '@/lib/db'
import { hashPassword, verifyPassword } from '@/lib/auth'

export async function PUT(request) {
  const user = await authenticate(request)
  
  if (!user) {
    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const { currentPassword, newPassword } = await request.json()

    if (!currentPassword || !newPassword) {
      return Response.json(
        { message: 'Both passwords are required' },
        { status: 400 }
      )
    }

    if (newPassword.length < 6) {
      return Response.json(
        { message: 'New password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // Get current password
    const users = await query(
      'SELECT password FROM user WHERE id = ?',
      [user.id]
    )

    const currentHashedPassword = users[0].password

    // Verify current password
    const isValid = await verifyPassword(currentPassword, currentHashedPassword)
    if (!isValid) {
      return Response.json(
        { message: 'Current password is incorrect' },
        { status: 400 }
      )
    }

    // Hash new password
    const newHashedPassword = await hashPassword(newPassword)

    // Update password
    await query(
      'UPDATE user SET password = ? WHERE id = ?',
      [newHashedPassword, user.id]
    )

    return Response.json({ message: 'Password updated successfully' })

  } catch (error) {
    console.error('Password change error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}