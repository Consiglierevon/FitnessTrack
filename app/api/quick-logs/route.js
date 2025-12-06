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
    const limit = searchParams.get('limit') || 50
    const date = searchParams.get('date')

    let queryStr = `
      SELECT ql.*, e.name as exercise_name 
      FROM quicklog ql
      LEFT JOIN exercise e ON ql.exercise_id = e.id
      WHERE ql.user_id = ?
    `
    const params = [user.id]

    if (date) {
      queryStr += ' AND DATE(ql.created_at) = ?'
      params.push(date)
    }

    queryStr += ' ORDER BY ql.created_at DESC LIMIT ?'
    params.push(parseInt(limit))

    const logs = await query(queryStr, params)

    return Response.json(logs)

  } catch (error) {
    console.error('Get quick logs error:', error)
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
    const { exercise_id, sets, reps, weight, notes } = data

    if (!exercise_id) {
      return Response.json(
        { message: 'Exercise is required' },
        { status: 400 }
      )
    }

    const result = await query(
      `INSERT INTO quicklog 
       (user_id, exercise_id, sets, reps, weight, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        user.id,
        exercise_id,
        sets || 0,
        reps || 0,
        weight || 0,
        notes || ''
      ]
    )

    const newLog = await query(
      `SELECT ql.*, e.name as exercise_name 
       FROM quicklog ql
       LEFT JOIN exercise e ON ql.exercise_id = e.id
       WHERE ql.id = ?`,
      [result.insertId]
    )

    return Response.json(newLog[0], { status: 201 })

  } catch (error) {
    console.error('Create quick log error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}