import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { quoteInput, shareInput, decisionInput, tokenInput, type Doc, type Snapshot } from '../../shared/quote'
import { db } from './db'
import { fail } from './http'
const digest = (token: string) => createHash('sha256').update(token).digest('hex')
const SELECT = 'id, parent_id AS "parentId", snapshot, state, created_at AS "createdAt", updated_at AS "updatedAt", sent_at AS "sentAt", expires_at AS "expiresAt", decided_at AS "decidedAt", decision_name AS "decisionName", decision_note AS "decisionNote"'
export async function listDocs(owner: string) {
  const r = await db().query<Doc>('SELECT ' + SELECT + ' FROM documents WHERE owner_id=$1 ORDER BY updated_at DESC,id DESC LIMIT 250',[owner])
  return r.rows
}
export async function getDoc(owner: string, id: string) {
  if (!z.uuid().safeParse(id).success) fail(404,'Document not found')
  const r = await db().query<Doc>('SELECT ' + SELECT + ' FROM documents WHERE owner_id=$1 AND id=$2',[owner,id])
  return r.rows[0] || fail(404,'Document not found')
}
async function checkParent(owner: string, parentId: string, snapshot: Snapshot) {
  const parent = await getDoc(owner, parentId)
  if (parent.parentId || parent.state !== 'approved') fail(409,'Approve the original quote first')
  if (parent.snapshot.currency !== snapshot.currency || parent.snapshot.client !== snapshot.client || parent.snapshot.studio !== snapshot.studio) fail(422,'The change order must match the original studio, client and currency')
}
export async function saveDoc(owner: string, raw: unknown, id?: string) {
  const parsed = quoteInput.safeParse(raw)
  if (!parsed.success) fail(422,'Check required fields, dates and amounts')
  const { snapshot, parentId } = parsed.data
  if (id) {
    const original = await getDoc(owner,id)
    if (parentId !== original.parentId) fail(422,'The original quote cannot be changed')
    if (original.parentId) await checkParent(owner,original.parentId,snapshot)
    const res=await db().query<Doc>(`UPDATE documents SET snapshot=$3,updated_at=clock_timestamp()
      WHERE owner_id=$1 AND id=$2 AND state='draft' RETURNING ${SELECT}`,[owner,id,snapshot])
    return res.rows[0] || fail(409,'A shared document cannot be edited')
  }
  if (parentId) await checkParent(owner,parentId,snapshot)
  return (await db().query<Doc>(`INSERT INTO documents (owner_id,id,parent_id,snapshot) VALUES ($1,$2,$3,$4) RETURNING ${SELECT}`,[owner,randomUUID(),parentId,snapshot])).rows[0]
}
export async function shareDoc(owner: string, id: string, raw: unknown, action: 'share'|'withdraw') {
  await getDoc(owner,id)
  if (action === 'withdraw') {
    const res = await db().query<Doc>(`UPDATE documents SET token_hash=NULL,updated_at=clock_timestamp(),
      state=CASE WHEN state='sent' THEN 'withdrawn' ELSE state END WHERE owner_id=$1 AND id=$2 AND token_hash IS NOT NULL RETURNING ${SELECT}`,[owner,id])
    return {document:res.rows[0] || fail(409,'There is no review link to close')}
  }
  const parsed = shareInput.safeParse(raw)
  if (!parsed.success) fail(422,'Choose 7, 14, or 30 days')
  const token = randomBytes(32).toString('hex')
  const r = await db().query<Doc>(`UPDATE documents SET state='sent',sent_at=COALESCE(sent_at,clock_timestamp()), updated_at=clock_timestamp(),
      expires_at=clock_timestamp()+($4::int*interval '1 day'),token_hash=$3
      WHERE owner_id=$1 AND id=$2 AND state IN ('draft','sent') RETURNING ${SELECT}`,[owner,id,digest(token),parsed.data.days])
  if (!r.rows[0]) fail(409,'This document is no longer awaiting a review')
  return {document:r.rows[0], path:'/review#' + token}
}
export async function lookupReview(raw: unknown) {
  const parsed = z.object({token:tokenInput}).safeParse(raw)
  if (!parsed.success) fail(404,'This review link is not valid')
  const r = await db().query<Doc>(`SELECT ${SELECT} FROM documents WHERE token_hash=$1 AND expires_at > clock_timestamp() LIMIT 1`,[digest(parsed.data.token)])
  return r.rows[0] || fail(404,'This review link is expired or no longer valid')
}
export async function decideReview(raw: unknown) {
  const parsed = decisionInput.safeParse(raw)
  if (!parsed.success) fail(422,'Enter a name and provide feedback when requesting changes')
  const v = parsed.data
  const r = await db().query<Doc>(`UPDATE documents SET state=$2, decision_name=$3, decision_note=$4, decided_at=clock_timestamp(),updated_at=clock_timestamp()
    WHERE token_hash=$1 AND state='sent' AND expires_at>clock_timestamp() RETURNING ${SELECT}`,[digest(v.token),v.decision,v.name,v.note])
  return r.rows[0] || fail(409,'This review is closed or the link is no longer valid')
}
