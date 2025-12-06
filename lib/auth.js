import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this'

export async function hashPassword(password) {
  return await bcrypt.hash(password, 12)
}

export async function verifyPassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword)
}

export function generateToken(user) {
  return jwt.sign(
    { 
      userId: user.id, 
      email: user.email,
      username: user.username
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    console.error('Token verification error:', error.message)
    return null
  }
}

export async function authenticate(request) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return null
    }
    
    const token = authHeader.replace('Bearer ', '')
    if (!token) {
      return null
    }
    
    const decoded = verifyToken(token)
    if (!decoded) {
      return null
    }
    
    const { query } = await import('./db.js')
    
    // Get user
    const users = await query(
      'SELECT id, email, username, created_at FROM user WHERE id = ?', 
      [decoded.userId]
    )
    
    if (users.length === 0) {
      return null
    }
    
    const user = users[0]
    
    // Get user settings including theme
    const settings = await query(
      'SELECT theme FROM usersettings WHERE user_id = ?',
      [user.id]
    )
    
    if (settings.length > 0) {
      user.theme = settings[0].theme || 'light'
    } else {
      user.theme = 'light' 
    }
    
    return user
    
  } catch (error) {
    console.error('Authentication error:', error)
    return null
  }
}