import { owner } from '../utils/auth'
import { listDocs, saveDoc } from '../utils/documents'
import { fail, readJson } from '../utils/http'
export default defineEventHandler(async event => {
  const who = await owner(event)
  if (event.method === 'GET') return await listDocs(who)
  if (event.method === 'POST') return await saveDoc(who,await readJson(event))
  fail(405,'Method not allowed')
})
