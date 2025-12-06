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
      'DELETE FROM bodymeasurement WHERE id = ? AND user_id = ?',
      [id, user.id]
    )

    if (result.affectedRows === 0) {
      return Response.json(
        { message: 'Measurement not found' },
        { status: 404 }
      )
    }

    return Response.json({ message: 'Measurement deleted successfully' })

  } catch (error) {
    console.error('Delete measurement error:', error)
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

    Object.keys(data).forEach(key => {
      if (key !== 'id' && data[key] !== undefined) {
        updateFields.push(`${key} = ?`)
        values.push(data[key])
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