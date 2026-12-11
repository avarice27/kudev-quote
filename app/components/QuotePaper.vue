<script setup lang="ts">
import type { Doc,Locale } from '../../shared/quote'
import { formatMoney,expired } from '../../shared/quote'
const props=defineProps<{doc:Doc;language?:Locale}>()
const {lang}=useWords()
const locale=computed(()=>props.language||lang.value)
const t=(key:string)=>(words[locale.value] as Record<string,string>)[key]||key
const format=(n:number)=>formatMoney(n,props.doc.snapshot.currency,locale.value)
const state=computed(()=>expired(props.doc)?'expired':props.doc.state)
function date(value:string,withTime=false){
return new Intl.DateTimeFormat(locale.value==='id'?'id-ID':'en-US',withTime?{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}:{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value.length===10?value+'T00:00:00Z':value))+(withTime?' UTC':'')
}
</script>
<template>
 <article class="panel paper">
   <div class="paper-brand"><img src="/mark.svg" width="40" height="40" alt=""><div><strong>{{doc.snapshot.studio}}</strong><small>{{t(doc.parentId?'change':'quote')}} · {{doc.id.slice(0,8).toUpperCase()}}</small></div><span :class="['pill',state]">{{t(state)}}</span></div>
   <h1>{{doc.snapshot.title}}</h1>
   <div class="docmeta"><div><small>{{t('client')}}</small><strong>{{doc.snapshot.client}}</strong></div><div v-if="doc.snapshot.deliveryDate"><small>{{t('dateTitle')}}</small><strong>{{date(doc.snapshot.deliveryDate)}}</strong></div><div v-if="doc.expiresAt&&doc.state==='sent'"><small>{{t('until')}}</small><strong>{{date(doc.expiresAt,true)}}</strong></div></div>
   <h2>{{t('scope')}}</h2>
   <div class="tablewrap"><table class="line-table"><thead><tr><th>{{t('item')}}</th><th>{{t('quantity')}}</th><th>{{t('price')}}</th><th>{{t('total')}}</th></tr></thead><tbody>
    <tr v-for="(item,i) in doc.snapshot.items" :key="i"><td>{{item.label}}</td><td>{{item.quantity}}</td><td>{{format(item.unitMinor)}}</td><td>{{format(item.quantity*item.unitMinor)}}</td></tr>
   </tbody></table></div>
   <div class="sum"><span>{{t('total')}}</span><strong>{{format(doc.snapshot.total)}}</strong></div>
   <section v-if="doc.snapshot.note" class="note"><h2>{{t('note')}}</h2><p>{{doc.snapshot.note}}</p></section>
   <section v-if="doc.decidedAt" class="decision"><h2>{{t('decision')}}: {{t(doc.state)}}</h2><p>{{doc.decisionName}} · {{date(doc.decidedAt,true)}}</p><p v-if="doc.decisionNote">{{doc.decisionNote}}</p></section>
 </article>
</template>
