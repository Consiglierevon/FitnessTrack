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
    const settings = await query(
      'SELECT * FROM usersettings WHERE user_id = ?',
      [user.id]
    )

    if (settings.length === 0) {
      // Create default settings if not exists
      await query(
        `INSERT INTO usersettings 
         (user_id, measurement_unit, theme, notifications_enabled) 
         VALUES (?, 'metric', 'light', 1)`,
        [user.id]
      )

      const newSettings = await query(
        'SELECT * FROM usersettings WHERE user_id = ?',
        [user.id]
      )
      return Response.json(newSettings[0])
    }

    return Response.json(settings[0])

  } catch (error) {
    console.error('Get settings error:', error)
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
    const {
      measurement_unit,
      theme,
      notifications_enabled,
      email_notifications,
      goal_weight,
      goal_body_fat
    } = data

    // Check if settings exist
    const existing = await query(
      'SELECT id FROM usersettings WHERE user_id = ?',
      [user.id]
    )

    let result

    if (existing.length === 0) {
      // Create settings
      result = await query(
        `INSERT INTO usersettings 
         (user_id, measurement_unit, theme, notifications_enabled, 
          email_notifications, goal_weight, goal_body_fat)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          user.id,
          measurement_unit || 'metric',
          theme || 'light',
          notifications_enabled ? 1 : 0,
          email_notifications ? 1 : 0,
          goal_weight || null,
          goal_body_fat || null
        ]
      )
    } else {
      // Update settings - FIXED: Use provided values or keep existing
      result = await query(
        `UPDATE usersettings SET 
         measurement_unit = ?,
         theme = ?,
         notifications_enabled = ?,
         email_notifications = ?,
         goal_weight = ?,
         goal_body_fat = ?
         WHERE user_id = ?`,
        [
          measurement_unit || 'metric',
          theme || 'light',
          notifications_enabled ? 1 : 0,
          email_notifications ? 1 : 0,
          goal_weight || null,
          goal_body_fat || null,
          user.id
        ]
      )
    }

    const updatedSettings = await query(
      'SELECT * FROM usersettings WHERE user_id = ?',
      [user.id]
    )

    return Response.json(updatedSettings[0])

  } catch (error) {
    console.error('Update settings error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}