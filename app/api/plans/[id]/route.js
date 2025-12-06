import { authenticate } from '@/lib/auth'
import { query } from '@/lib/db'

export async function DELETE(request, { params }) {
  const user = await authenticate(request)
  
  if (!user) {
    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const { id } = params

    const result = await query(
      'DELETE FROM workoutplan WHERE id = ? AND user_id = ?',
      [id, user.id]
    )

    if (result.affectedRows === 0) {
      return Response.json(
        { message: 'Plan not found' },
        { status: 404 }
      )
    }

    return Response.json({ message: 'Plan deleted successfully' })

  } catch (error) {
    console.error('Delete plan error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}