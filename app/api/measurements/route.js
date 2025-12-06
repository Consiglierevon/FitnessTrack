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
    const limit = searchParams.get('limit') || 100

    const measurements = await query(
      `SELECT * FROM bodymeasurement 
       WHERE user_id = ?
       ORDER BY date DESC
       LIMIT ?`,
      [user.id, parseInt(limit)]
    )

    return Response.json(measurements)

  } catch (error) {
    console.error('Get measurements error:', error)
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
      date,
      weight,
      height,
      chest,
      waist,
      hips,
      bicep_left,
      bicep_right,
      thigh_left,
      thigh_right
    } = data

    if (!date) {
      return Response.json(
        { message: 'Date is required' },
        { status: 400 }
      )
    }

    const result = await query(
      `INSERT INTO bodymeasurement 
       (user_id, date, weight, height, chest, waist, hips, 
        bicep_left, bicep_right, thigh_left, thigh_right, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        user.id,
        date,
        weight || null,
        height || null,
        chest || null,
        waist || null,
        hips || null,
        bicep_left || null,
        bicep_right || null,
        thigh_left || null,
        thigh_right || null
      ]
    )

    const newMeasurement = await query(
      'SELECT * FROM bodymeasurement WHERE id = ?',
      [result.insertId]
    )

    return Response.json(newMeasurement[0], { status: 201 })

  } catch (error) {
    console.error('Create measurement error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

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
    const { id, ...updateData } = data

    if (!id) {
      return Response.json(
        { message: 'Measurement ID is required' },
        { status: 400 }
      )
    }

    // Check if measurement exists and belongs to user
    const existing = await query(
      'SELECT id FROM bodymeasurement WHERE id = ? AND user_id = ?',
      [id, user.id]
    )

    if (existing.length === 0) {
      return Response.json(
        { message: 'Measurement not found' },
        { status: 404 }
      )
    }

    // Build update query
    const updateFields = []
    const values = []

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        updateFields.push(`${key} = ?`)
        values.push(updateData[key])
      }
    })

    if (updateFields.length === 0) {
      return Response.json(
        { message: 'No fields to update' },
        { status: 400 }
      )
    }

    values.push(id, user.id)

    await query(
      `UPDATE bodymeasurement SET ${updateFields.join(', ')} 
       WHERE id = ? AND user_id = ?`,
      values
    )

    const updatedMeasurement = await query(
      'SELECT * FROM bodymeasurement WHERE id = ?',
      [id]
    )

    return Response.json(updatedMeasurement[0])

  } catch (error) {
    console.error('Update measurement error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}