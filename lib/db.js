import mysql from 'mysql2/promise'

let dbConfig

if (process.env.DATABASE_URL) {
  const url = new URL(process.env.DATABASE_URL)
  dbConfig = {
    host: url.hostname,
    port: url.port || 3306,
    user: url.username,
    password: url.password,
    database: url.pathname.replace('/', ''),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  }
} else {
  dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'fitness_tracker',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  }
}

const pool = mysql.createPool(dbConfig)

export async function query(sql, params) {
  const connection = await pool.getConnection()
  try {
    const [results] = await connection.execute(sql, params)
    return results
  } finally {
    connection.release()
  }
}