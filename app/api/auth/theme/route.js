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
    const { theme } = await request.json()

    if (!theme || !['light', 'dark'].includes(theme)) {
      return Response.json(
        { message: 'Invalid theme. Must be "light" or "dark"' },
        { status: 400 }
      )
    }

    await query(
      'UPDATE user SET theme = ? WHERE id = ?',
      [theme, user.id]
    )

    const [updatedUser] = await query(
      'SELECT id, email, username, theme, created_at FROM user WHERE id = ?',
      [user.id]
    )

    return Response.json(updatedUser)

  } catch (error) {
    console.error('Theme update error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}