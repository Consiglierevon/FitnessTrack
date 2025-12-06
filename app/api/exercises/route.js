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
    const exercises = await query(
      `SELECT * FROM exercise 
       WHERE user_id IS NULL OR user_id = ?
       ORDER BY name`,
      [user.id]
    )

    return Response.json(exercises)

  } catch (error) {
    console.error('Get exercises error:', error)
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
    const { name, category, description } = data

    if (!name) {
      return Response.json(
        { message: 'Exercise name is required' },
        { status: 400 }
      )
    }

    // Check if exercise exists for this user
    const existing = await query(
      'SELECT id FROM exercise WHERE name = ? AND (user_id IS NULL OR user_id = ?)',
      [name, user.id]
    )

    if (existing.length > 0) {
      return Response.json(
        { message: 'Exercise already exists' },
        { status: 400 }
      )
    }

    const result = await query(
      `INSERT INTO exercise (name, category, description, user_id, created_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [name, category || '', description || '', user.id]
    )

    const newExercise = await query(
      'SELECT * FROM exercise WHERE id = ?',
      [result.insertId]
    )

    return Response.json(newExercise[0], { status: 201 })

  } catch (error) {
    console.error('Create exercise error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}