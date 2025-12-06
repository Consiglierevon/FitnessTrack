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
    const plans = await query(
      `SELECT * FROM workoutplan 
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [user.id]
    )

    return Response.json(plans)

  } catch (error) {
    console.error('Get plans error:', error)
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
    const { name, description, duration_weeks, frequency_per_week, goal } = data

    if (!name) {
      return Response.json(
        { message: 'Plan name is required' },
        { status: 400 }
      )
    }

    const result = await query(
      `INSERT INTO workoutplan 
       (user_id, name, description, duration_weeks, frequency_per_week, goal, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        user.id,
        name,
        description || '',
        duration_weeks || 4,
        frequency_per_week || 3,
        goal || ''
      ]
    )

    const newPlan = await query(
      'SELECT * FROM workoutplan WHERE id = ?',
      [result.insertId]
    )

    return Response.json(newPlan[0], { status: 201 })

  } catch (error) {
    console.error('Create plan error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}