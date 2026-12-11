import { owner } from '../../../utils/auth'
import { shareDoc } from '../../../utils/documents'
import { fail, readJson } from '../../../utils/http'
export default defineEventHandler(async event => {
  const who = await owner(event)
  const action = getRouterParam(event,'action')
  if (action !== 'share' && action !== 'withdraw') fail(404,'Not found')
  return await shareDoc(who,getRouterParam(event,'id')!,await readJson(event),action)
})
