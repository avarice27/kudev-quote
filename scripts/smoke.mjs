import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
const origin = process.env.BETTER_AUTH_URL || 'http://127.0.0.1:4317'
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname)) throw new Error('Run smoke tests only against isolated local data.')
async function call(path,{method='GET',body,cookie,expect=200}={}){
   console.log(method,path)
   const r=await fetch(origin+path,{signal:AbortSignal.timeout(12000),method,headers:{Origin:origin,...(cookie?{Cookie:cookie}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},body:body===undefined?undefined:JSON.stringify(body)})
   const raw=await r.text();let data;try{data=JSON.parse(raw)}catch{data=raw}
   assert.equal(r.status,expect,path+' '+String(typeof data==='string'?data.slice(0,120):data?.message||''))
   return {data,cookie:r.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ')}
}
const tag=randomBytes(4).toString('hex')
const credentials = v=>({email:v+tag+'@example.test',name:'Studio '+v,password:'Smoke-test-strong-passphrase-897!'})
const user=async v=>(await call('/api/auth/sign-up/email',{method:'POST',body:credentials(v)})).cookie
const sample={title:'Orchard booking site',studio:'Northline',client:'Orchard Coffee',currency:'IDR',locale:'id',deliveryDate:'2027-01-15',note:'Includes one revision.',items:[{label:'Web build',quantity:1,unitMinor:1234567}],total:1}
await call('/api/health')
await call('/api/documents',{expect:401})
const alice=await user('alice'); assert.ok(alice)
const bob=await user('bob'); assert.ok(bob)
assert.equal((await call('/api/documents',{cookie:bob})).data.length,0)
const draft=(await call('/api/documents',{cookie:alice,method:'POST',body:sample})).data
assert.equal(draft.snapshot.total,1234567)
const p='/api/documents/'+draft.id
await call(p,{cookie:bob,expect:404})
const issue=async p=> {
 const result=await call(p+'/share',{cookie:alice,method:'POST',body:{days:7}})
 return result.data.path.split('#')[1]
}
const stale=await issue(p);const token=await issue(p)
await call('/api/review/lookup',{method:'POST',body:{token:stale},expect:404})
const pub=(await call('/api/review/lookup',{method:'POST',body:{token}})).data
assert.equal(pub.snapshot.locale,'id');assert.equal(pub.snapshot.total,1234567);assert.ok(!('owner_id' in pub))
await call(p,{cookie:alice,method:'PATCH',body:sample,expect:409})
const decided=await call('/api/review/decision',{method:'POST',body:{token,name:'Sample client',decision:'approved'}})
assert.equal(decided.data.state,'approved')
await call('/api/review/decision',{method:'POST',body:{token,name:'Another name',decision:'approved'},expect:409})
const extra=(await call('/api/documents',{cookie:alice,method:'POST',body:{...sample,parentId:draft.id,title:'Additional project form'}})).data
const extraPath='/api/documents/'+extra.id
const extraToken=await issue(extraPath)
await call('/api/review/decision',{method:'POST',body:{token:extraToken,name:'Sample client',decision:'changes_requested'},expect:422})
const feedback=await call('/api/review/decision',{method:'POST',body:{token:extraToken,name:'Sample client',decision:'changes_requested',note:'Please clarify who supplies the design.'}})
assert.equal(feedback.data.state,'changes_requested')
await call(extraPath+'/withdraw',{cookie:alice,method:'POST',body:{}})
await call('/api/review/lookup',{method:'POST',body:{token:extraToken},expect:404})
assert.equal((await call(p,{cookie:alice})).data.state,'approved')
const signedIn=await call('/api/auth/sign-in/email',{method:'POST',body:credentials('alice')});assert.ok(signedIn.cookie)
console.log('PASS: signup/sign-in, ownership isolation, exact IDR total, immutable quote, link rotation, one guest approval, separate change order, revision feedback and link withdrawal.')
