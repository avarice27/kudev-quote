import test from 'node:test'
import assert from 'node:assert/strict'
import {parseAmount, quoteInput, decisionInput, validDay, formatMoney} from '../shared/quote.ts'
const base = {title:'Web project',studio:'Northline',client:'Orchard',currency:'USD',locale:'en',deliveryDate:'2027-01-31',items:[{label:'Audit',quantity:3,unitMinor:1999}],total:0}
test('server ignores a tampered total and adds in integer minor units',()=>{
  assert.equal(quoteInput.parse(base).snapshot.total,5997)
  assert.equal(parseAmount('19,99','USD'),1999)
  assert.ok(Number.isNaN(parseAmount('3.50','IDR')))
  assert.ok(Number.isNaN(parseAmount('3.555','USD')))
  assert.ok(Number.isNaN(parseAmount('-4','USD')))
  assert.match(formatMoney(5997,'USD','en'),/59\.97/)
})
test('limits amounts and dates and requires line items',()=>{
  assert.equal(validDay('2028-02-29'),true)
  assert.equal(validDay('2027-02-29'),false)
  assert.equal(quoteInput.safeParse({...base,items:[]}).success,false)
  assert.equal(quoteInput.safeParse({...base,items:[{...base.items[0],unitMinor:1.1}]}).success,false)
})
test('review requires a real bearer and written feedback for revisions',()=>{
  assert.equal(decisionInput.safeParse({token:'missing',decision:'approved',name:'Ayu'}).success,false)
  assert.equal(decisionInput.safeParse({token:'f'.repeat(64),decision:'changes_requested',name:'Ayu',note:'   '}).success,false)
  assert.equal(decisionInput.safeParse({token:'f'.repeat(64),decision:'approved',name:'Ayu'}).success,true)
})
