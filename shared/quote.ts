import { z } from 'zod'
export const Currency = z.enum(['IDR', 'USD'])
export const Language = z.enum(['id', 'en'])
export const State = z.enum(['draft', 'sent', 'approved', 'changes_requested', 'withdrawn'])
export const validDay = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '2000-01-01' || value > '2200-12-31') return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value
}
export const quoteInput = z.object({
  title: z.string().trim().min(1).max(110),
  studio: z.string().trim().min(1).max(100),
  client: z.string().trim().min(1).max(100),
  note: z.string().trim().max(2000).default(''),
  locale: Language,
  currency: Currency,
  deliveryDate: z.string().refine(d => d === '' || validDay(d)),
  parentId: z.uuid().nullable().optional(),
  items: z.array(z.object({ label: z.string().trim().min(1).max(160), quantity: z.number().int().min(1).max(1000), unitMinor: z.number().int().min(0).max(1e12) })).min(1).max(25)
}).transform(({parentId, ...snapshot}) => ({
  parentId: parentId ?? null,
  snapshot: { ...snapshot, total: snapshot.items.reduce((sum,item) => sum + item.quantity * item.unitMinor, 0) }
})).refine(data => Number.isSafeInteger(data.snapshot.total))
export const shareInput = z.object({days: z.union([z.literal(7),z.literal(14),z.literal(30)])})
export const tokenInput = z.hex().length(64)
export const decisionInput = z.object({
  token: tokenInput,
  decision: z.enum(['approved', 'changes_requested']),
  name: z.string().trim().min(1).max(100),
  note: z.string().trim().max(1000).default('')
}).refine(data => data.decision !== 'changes_requested' || data.note.length > 0, {path: ['note']})
export type Snapshot = z.output<typeof quoteInput>['snapshot']
export type Doc = { id: string; parentId: string | null; snapshot: Snapshot; state: z.infer<typeof State>; createdAt: string; updatedAt: string; sentAt: string | null; expiresAt: string | null; decidedAt: string | null; decisionName: string | null; decisionNote: string | null }
export type Locale = z.infer<typeof Language>
export function parseAmount(amount: string, currency: z.infer<typeof Currency>) {
  const s = amount.trim()
  const match = currency === 'USD' ? s.match(/^(\d{1,12})(?:[.,](\d{1,2}))?$/) : s.match(/^(\d{1,13})$/)
  if (!match) return NaN
  const num = currency === 'USD' ? Number(match[1])*100 + Number((match[2] || '').padEnd(2,'0')) : Number(match[1])
  return num <= 1e12 ? num : NaN
}
export const expired = (doc: Doc) => doc.state === 'sent' && !!doc.expiresAt && Date.parse(doc.expiresAt) <= Date.now()
export function formatMoney(n: number, currency: z.infer<typeof Currency>, locale: Locale) {
  return new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {style:'currency', currency, currencyDisplay:'code', maximumFractionDigits:currency === 'IDR' ? 0 : 2}).format(n / (currency === 'USD' ? 100 : 1))
}
