import mysql from 'mysql2/promise'

let pool: mysql.Pool | null = null

export function getDb(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'studyai',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: '+00:00',
    })
  }
  return pool
}

// Helper: run a query and return rows
export async function query<T = any>(sql: string, params?: any[]): Promise<T[]> {
  const db = getDb()
  const [rows] = await db.execute(sql, params)
  return rows as T[]
}

// Helper: run a query and return first row or null
export async function queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
  const rows = await query<T>(sql, params)
  return rows[0] ?? null
}

// Helper: run INSERT/UPDATE/DELETE and return ResultSetHeader
export async function execute(sql: string, params?: any[]): Promise<mysql.ResultSetHeader> {
  const db = getDb()
  const [result] = await db.execute(sql, params)
  return result as mysql.ResultSetHeader
}

// Generate a UUID v4
export function generateId(): string {
  return crypto.randomUUID()
}
