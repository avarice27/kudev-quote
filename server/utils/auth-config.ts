import type { BetterAuthOptions } from 'better-auth'
import type { Pool } from 'pg'
export function authOrigin() {
  const configured = process.env.BETTER_AUTH_URL || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000')
  if (!configured) throw new Error('BETTER_AUTH_URL is missing')
  return new URL(configured).origin
}
function escapeHtml(s: string) {return s.replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]!)}
async function sendAuthEmail(email: string, subject: string, url: string) {
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) throw new Error('Email delivery is not configured')
  const response = await fetch('https://api.resend.com/emails', {
    method:'POST', headers:{ Authorization:'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type':'application/json' },
    body: JSON.stringify({from:process.env.MAIL_FROM,to:[email],subject,
      html:'<p>KudevQuote</p><p><a href="' + escapeHtml(url) + '">' + escapeHtml(subject) + '</a></p><p>If you didn’t request this, you can ignore this message.</p>'}),
    signal: AbortSignal.timeout(7500)
  })
  if (!response.ok) throw new Error('Email provider rejected the request')
}
export function authOptions(pool: Pool) {
  const baseURL = authOrigin()
  const local = ['localhost','127.0.0.1','[::1]'].includes(new URL(baseURL).hostname)
  if (!local && !baseURL.startsWith('https:')) throw new Error('Hosted BETTER_AUTH_URL must use HTTPS')
  const emailReady = !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM)
  const disableSignUp = process.env.ALLOW_SIGNUP === 'false' || (!local && !emailReady)
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret || secret.length < 32) throw new Error('Set a random BETTER_AUTH_SECRET of at least 32 characters')
  return {
    appName: 'KudevQuote', baseURL, secret, database: pool, trustedOrigins:[baseURL],
    telemetry: { enabled:false },
    advanced: { useSecureCookies: !local, ...(process.env.VERCEL ? {ipAddress: {ipAddressHeaders:['x-vercel-forwarded-for']}} : {}) },
    rateLimit: { enabled: true, storage: 'database' as const, window: 60, max: 80 },
    emailAndPassword: {
      enabled: true, disableSignUp, minPasswordLength: 12, maxPasswordLength: 128,
      requireEmailVerification: !local, revokeSessionsOnPasswordReset: true,
      ...(emailReady ? {sendResetPassword: async ({user,url}) => await sendAuthEmail(user.email,'Reset your KudevQuote password',url)} : {})
    },
    emailVerification: emailReady ? {
      sendOnSignUp: true, expiresIn: 60 * 60, autoSignInAfterVerification: false,
      sendVerificationEmail: async ({user,url}) => await sendAuthEmail(user.email,'Verify your KudevQuote email',url)
    } : undefined
  } satisfies BetterAuthOptions
}
