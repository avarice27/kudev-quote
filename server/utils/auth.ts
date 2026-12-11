import { betterAuth } from 'better-auth'
import type { H3Event } from 'h3'
import { authOptions } from './auth-config'
import { db } from './db'
let auth: ReturnType<typeof makeAuth> | undefined
function makeAuth() { return betterAuth(authOptions(db())) }
export const getAuth = () => auth ||= makeAuth()
export async function owner(event: H3Event) {
  const session = await getAuth().api.getSession({ headers: new Headers(Object.entries(getRequestHeaders(event)).filter((pair): pair is [string, string] => typeof pair[1] === "string")) })
  if (!session?.user.id) throw createError({statusCode:401,statusMessage:'Sign in required'})
  return session.user.id
}
