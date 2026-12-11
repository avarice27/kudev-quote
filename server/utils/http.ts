import type { H3Event } from 'h3'
import { authOrigin } from './auth-config'
export function fail(code: number, statusMessage: string): never {
  throw createError({statusCode:code,statusMessage})
}
export async function readJson(event: H3Event) {
  if (getHeader(event,'origin') !== authOrigin()) fail(403,'Origin not allowed')
  if (!/^application\/json(?:;|$)/i.test(getHeader(event, 'content-type') || '')) fail(415,'JSON required')
  const max = 40000
  if (Number(getHeader(event,'content-length') || 0) > max) fail(413,'Request too large')
  const value = await readRawBody(event, false)
  if (!value?.length) fail(400,'Missing body')
  if (value.length > max) fail(413,'Request too large')
  try { return JSON.parse(value.toString('utf8')) }
  catch { return fail(400, 'Invalid JSON') }
}
