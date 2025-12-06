import { authenticate } from '@/lib/auth'
import { query } from '@/lib/db'

export async function PUT(request) {
  const user = await authenticate(request)
  
  if (!user) {
    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const data = await request.json()
    const { username, email } = data

    // Check if new username/email is taken
    if (username && username !== user.username) {
      const existing = await query(
        'SELECT id FROM user WHERE username = ? AND id != ?',
        [username, user.id]
      )
      if (existing.length > 0) {
        return Response.json(
          { message: 'Username already taken' },
          { status: 400 }
        )
      }
    }

    if (email && email !== user.email) {
      const existing = await query(
        'SELECT id FROM user WHERE email = ? AND id != ?',
        [email, user.id]
      )
      if (existing.length > 0) {
        return Response.json(
          { message: 'Email already registered' },
          { status: 400 }
        )
      }
    }

    // Update user
    const updateFields = []
    const values = []

    if (username) {
      updateFields.push('username = ?')
      values.push(username)
    }
    if (email) {
      updateFields.push('email = ?')
      values.push(email)
    }

    if (updateFields.length > 0) {
      values.push(user.id)
      await query(
        `UPDATE user SET ${updateFields.join(', ')} WHERE id = ?`,
        values
      )
    }

    // Get updated user
    const updatedUser = await query(
      'SELECT id, username, email, created_at FROM user WHERE id = ?',
      [user.id]
    )

    return Response.json(updatedUser[0])

  } catch (error) {
    console.error('Update error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}