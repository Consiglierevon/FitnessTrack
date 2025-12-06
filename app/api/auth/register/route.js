import { query } from '@/lib/db'
import { hashPassword, generateToken } from '@/lib/auth'
import { validateEmail } from '@/lib/utils'

export async function POST(request) {
  try {
    const { username, email, password } = await request.json()

    // Validation
    if (!username || !email || !password) {
      return Response.json(
        { message: 'All fields are required' },
        { status: 400 }
      )
    }

    if (!validateEmail(email)) {
      return Response.json(
        { message: 'Invalid email format' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return Response.json(
        { message: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // Check if email exists
    const existingUsers = await query(
      'SELECT id FROM user WHERE email = ?',
      [email]
    )

    if (existingUsers.length > 0) {
      return Response.json(
        { message: 'Email already registered' },
        { status: 400 }
      )
    }

    // Check if username exists
    const existingUsernames = await query(
      'SELECT id FROM user WHERE username = ?',
      [username]
    )

    if (existingUsernames.length > 0) {
      return Response.json(
        { message: 'Username already taken' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user
    const result = await query(
      `INSERT INTO user (username, email, password, created_at) 
       VALUES (?, ?, ?, NOW())`,
      [username, email, hashedPassword]
    )

    const userId = result.insertId

    // Create default settings
    await query(
      `INSERT INTO usersettings (user_id, measurement_unit, theme, notifications_enabled) 
       VALUES (?, 'metric', 'light', 1)`,
      [userId]
    )

    // Get user without password
    const newUser = await query(
      'SELECT id, username, email, created_at FROM user WHERE id = ?',
      [userId]
    )

    // Generate token
    const token = generateToken(newUser[0])

    return Response.json({
      message: 'Registration successful',
      token,
      user: newUser[0]
    })

  } catch (error) {
    console.error('Registration error:', error)
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}