import { authenticate } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(request) {
  const user = await authenticate(request)
  
  if (!user) {
    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit') || 20
    const offset = searchParams.get('offset') || 0

    const workouts = await query(
      `SELECT w.*, e.name as exercise_name 
       FROM workout w
       LEFT JOIN exercise e ON w.exercise_id = e.id
       WHERE w.user_id = ?
       ORDER BY w.date DESC
       LIMIT ? OFFSET ?`,
      [user.id, parseInt(limit), parseInt(offset)]
    )

    // Get total count
    const [countResult] = await query(
      'SELECT COUNT(*) as total FROM workout WHERE user_id = ?',
      [user.id]
    )

    return Response.json({
      workouts,
      total: countResult.total,
      limit: parseInt(limit),
      offset: parseInt(offset)
    })

  } catch (error) {
    console.error('Get workouts error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  const user = await authenticate(request)
  
  if (!user) {
    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const data = await request.json()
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

    if (!name || !date) {
      return Response.json(
        { message: 'Name and date are required' },
        { status: 400 }
      )
    }

    const result = await query(
      `INSERT INTO workout 
       (user_id, name, exercise_id, date, sets, reps, weight, duration, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        user.id,
        name,
        exercise_id || null,
        date,
        sets || 0,
        reps || 0,
        weight || 0,
        duration || 0,
        notes || ''
      ]
    )

    const newWorkout = await query(
      `SELECT w.*, e.name as exercise_name 
       FROM workout w
       LEFT JOIN exercise e ON w.exercise_id = e.id
       WHERE w.id = ?`,
      [result.insertId]
    )

    return Response.json(newWorkout[0], { status: 201 })

  } catch (error) {
    console.error('Create workout error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}