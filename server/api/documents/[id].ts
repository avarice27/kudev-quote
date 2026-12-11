import { owner } from '../../utils/auth'
import { getDoc, saveDoc } from '../../utils/documents'
import { fail, readJson } from '../../utils/http'
export default defineEventHandler(async event => {
  const who = await owner(event)
  const id = getRouterParam(event,'id')!
  if (event.method === 'GET') return await getDoc(who,id)
  if (event.method === 'PATCH') return await saveDoc(who,await readJson(event),id)
  fail(405,'Method not allowed')
})
