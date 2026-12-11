import { createHash } from 'node:crypto'
import { readdir,readFile } from 'node:fs/promises'
import pg from 'pg'
import { getMigrations } from 'better-auth/db/migration'
import { authOptions } from '../server/utils/auth-config.ts'
const url=process.env.DATABASE_URL
if(!url) throw new Error('DATABASE_URL is missing')
const pool=new pg.Pool({connectionString:url,max:3})
const client=await pool.connect()
try {
  await client.query('SELECT pg_advisory_lock(408056101)')
  const auth=await getMigrations(authOptions(pool))
  await auth.runMigrations()
  await client.query('CREATE TABLE IF NOT EXISTS kq_migrations (name text PRIMARY KEY, checksum text NOT NULL)')
  const folder=new URL('../db/migrations/',import.meta.url)
  for(const name of (await readdir(folder)).filter(x=>x.endsWith('.sql')).sort()) {
    const source=await readFile(new URL(name,folder),'utf8')
    const checksum=createHash('sha256').update(source).digest('hex')
    const existing=(await client.query('SELECT checksum FROM kq_migrations WHERE name=$1',[name])).rows[0]
    if(existing){if(existing.checksum!==checksum)throw new Error('Applied migration changed: '+name);continue}
    await client.query('BEGIN')
    try {await client.query(source);await client.query('INSERT INTO kq_migrations VALUES ($1,$2)',[name,checksum]);await client.query('COMMIT')}
    catch (err) {await client.query('ROLLBACK');throw err}
    console.log('Applied '+name)
  }
  console.log('Database is up to date.')
} finally {await client.query('SELECT pg_advisory_unlock(408056101)').catch(()=>{});client.release();await pool.end()}
