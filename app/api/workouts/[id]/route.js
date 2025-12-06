import { authenticate } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(request, { params }) {
  const user = await authenticate(request)
  
  if (!user) {
    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const { id } = params

    const workouts = await query(
      `SELECT w.*, e.name as exercise_name 
       FROM workout w
       LEFT JOIN exercise e ON w.exercise_id = e.id
       WHERE w.id = ? AND w.user_id = ?`,
      [id, user.id]
    )

    if (workouts.length === 0) {
      return Response.json(
        { message: 'Workout not found' },
        { status: 404 }
      )
    }

    return Response.json(workouts[0])

  } catch (error) {
    console.error('Get workout error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request, { params }) {
  const user = await authenticate(request)
  
  if (!user) {
    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const { id } = params
    const data = await request.json()

    // Check if workout exists and belongs to user
    const existing = await query(
      'SELECT id FROM workout WHERE id = ? AND user_id = ?',
      [id, user.id]
    )

    if (existing.length === 0) {
      return Response.json(
        { message: 'Workout not found' },
        { status: 404 }
      )
    }

    const {
      name,
      exercise_id,
      date,
      sets,
      reps,
      weight,
      duration,
      notes
    } = data

    // Build update query dynamically
    const updateFields = []
    const values = []

    if (name !== undefined) {
      updateFields.push('name = ?')
      values.push(name)
    }
    if (exercise_id !== undefined) {
      updateFields.push('exercise_id = ?')
      values.push(exercise_id || null)
    }
    if (date !== undefined) {
      updateFields.push('date = ?')
      values.push(date)
    }
    if (sets !== undefined) {
      updateFields.push('sets = ?')
      values.push(sets || 0)
    }
    if (reps !== undefined) {
      updateFields.push('reps = ?')
      values.push(reps || 0)
    }
    if (weight !== undefined) {
      updateFields.push('weight = ?')
      values.push(weight || 0)
    }
    if (duration !== undefined) {
      updateFields.push('duration = ?')
      values.push(duration || 0)
    }
    if (notes !== undefined) {
      updateFields.push('notes = ?')
      values.push(notes || '')
    }

    if (updateFields.length === 0) {
      return Response.json(
        { message: 'No fields to update' },
        { status: 400 }
      )
    }

    values.push(id, user.id)

    await query(
      `UPDATE workout SET ${updateFields.join(', ')}, updated_at = NOW()
       WHERE id = ? AND user_id = ?`,
      values
    )

    const updatedWorkout = await query(
      `SELECT w.*, e.name as exercise_name 
       FROM workout w
       LEFT JOIN exercise e ON w.exercise_id = e.id
       WHERE w.id = ?`,
      [id]
    )

    return Response.json(updatedWorkout[0])

  } catch (error) {
    console.error('Update workout error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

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
      'DELETE FROM workout WHERE id = ? AND user_id = ?',
      [id, user.id]
    )

    if (result.affectedRows === 0) {
      return Response.json(
        { message: 'Workout not found' },
        { status: 404 }
      )
    }

    return Response.json({ message: 'Workout deleted successfully' })

  } catch (error) {
    console.error('Delete workout error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}