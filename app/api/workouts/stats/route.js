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
    // Get total workouts
    const [totalResult] = await query(
      'SELECT COUNT(*) as total FROM workout WHERE user_id = ?',
      [user.id]
    )

    // Get workouts this week
    const [weekResult] = await query(
      `SELECT COUNT(*) as count FROM workout 
       WHERE user_id = ? 
       AND YEARWEEK(date, 1) = YEARWEEK(CURDATE(), 1)`,
      [user.id]
    )

    // Get workouts this month
    const [monthResult] = await query(
      `SELECT COUNT(*) as count FROM workout 
       WHERE user_id = ? 
       AND YEAR(date) = YEAR(CURDATE()) 
       AND MONTH(date) = MONTH(CURDATE())`,
      [user.id]
    )

    return Response.json({
      total: totalResult.total,
      thisWeek: weekResult.count,
      thisMonth: monthResult.count
    })

  } catch (error) {
    console.error('Get workout stats error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}