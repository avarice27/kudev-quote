import { db } from '../utils/db'
export default defineEventHandler(async () => {
  try {await db().query('SELECT id FROM documents LIMIT 1'); return {status:'ok'}}
  catch {throw createError({statusCode:503,statusMessage:'Service unavailable'})}
})
