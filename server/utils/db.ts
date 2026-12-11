import pg from 'pg'
let pool: pg.Pool | undefined
export function db() {
  if (!pool) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing')
    pool = new pg.Pool({connectionString: process.env.DATABASE_URL, max: 4, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 8_000})
  }
  return pool
}
