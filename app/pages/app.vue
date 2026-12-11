<script setup lang="ts">
import { Check, Clock3, FileText, Link2, Plus, Printer, Search, X } from '@lucide/vue'
import { expired, formatMoney, parseAmount, type Doc, type Locale } from '../../shared/quote'
useSeoMeta({robots:'noindex,nofollow'})
const {lang,t}=useWords()
const docs=ref<Doc[]>([]), selected=ref<Doc>(), loading=ref(true), busy=ref(false)
const error=ref(''),notice=ref(''), search=ref(''), filter=ref(''), shareUrl=ref(''), days=ref(14)
const tab=ref<'list'|'edit'|'document'>('list')
const columns=['project','client','status','total','updated']
const counts=[['draft',FileText],['sent',Clock3],['approved',Check]] as const
const currentState=(d:Doc)=>expired(d)?'expired':d.state
const results=computed(()=>docs.value.filter(d=>(!filter.value||currentState(d)===filter.value)&&[d.snapshot.client,d.snapshot.title].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())))
const related=computed(()=>docs.value.filter(x=>x.parentId===selected.value?.id))
type Draft={title:string;studio:string;client:string;note:string;locale:Locale;currency:'USD'|'IDR';deliveryDate:string;parentId:string|null;id?:string;items:{label:string;quantity:number;price:string}[]}
const newDraft=():Draft=>({title:'',studio:'',client:'',note:'',locale:lang.value,currency:lang.value==='id'?'IDR':'USD',deliveryDate:'',parentId:null,items:[{label:'',quantity:1,price:''}]})
const form=ref<Draft>(newDraft())
const total=computed(()=>form.value.items.reduce((s,i)=>s+parseAmount(i.price,form.value.currency)*i.quantity,0))
const refLabel=(d:Doc)=> (d.parentId?'CO–':'QT–')+d.id.slice(0,8).toUpperCase()
function resetMessages(){error.value='';notice.value=''}
function back(){resetMessages();tab.value='list';shareUrl.value='';window.scrollTo(0,0)}
function open(d:Doc){resetMessages();selected.value=d;tab.value='document';shareUrl.value='';days.value=14;window.scrollTo(0,0)}
function edit(d?:Doc, copy=false) {
  resetMessages()
  form.value=d?{...d.snapshot,parentId:d.parentId,id:copy?undefined:d.id,items:d.snapshot.items.map(i=>({label:i.label,quantity:i.quantity,price:String(i.unitMinor/(d.snapshot.currency==='USD'?100:1))}))}:newDraft()
  tab.value='edit';window.scrollTo(0,0)
}
function example(){
 edit();const d=form.value;d.title=t('exampleTitle');d.studio=t('exampleStudio');d.client=t('exampleClient');d.note=t('exampleNote')
 d.items=[{label:t('exampleOne'),quantity:1,price:lang.value==='id'?'3500000':'450'},{label:t('exampleTwo'),quantity:1,price:lang.value==='id'?'750000':'90'}]
}
function changeOrder(d:Doc){
 edit();Object.assign(form.value,{parentId:d.id,client:d.snapshot.client,studio:d.snapshot.studio,locale:d.snapshot.locale,currency:d.snapshot.currency})
}
function saveList(d:Doc){docs.value=[d,...docs.value.filter(x=>x.id!==d.id)]}
const statusOf=(err:unknown)=>(err as {statusCode?:number,status?:number})?.statusCode||(err as {status?:number})?.status
function showError(e:unknown){const status=statusOf(e);error.value=t(status===422?'invalid':status===409?'lock':'generic')}
async function save(){
 resetMessages();busy.value=true
 const d=form.value
 try {
   if(!Number.isFinite(total.value)){error.value=t('invalid');return}
   const items=d.items.map(i=>({label:i.label,quantity:i.quantity,unitMinor:parseAmount(i.price,d.currency)}))
   const result=await $fetch<Doc>(d.id?'/api/documents/'+d.id:'/api/documents',{method:d.id?'PATCH':'POST',body:{...d,items}})
   saveList(result);open(result);notice.value=t('saved')
 }catch(e){showError(e)}finally{busy.value=false}
}
async function linkAction(action:'share'|'withdraw'){
 const d=selected.value;if(!d)return
 if(action==='share'&&d.state==='sent'&&!window.confirm(t('replaceNote')))return
 if(action==='withdraw'&&!window.confirm(t('withdrawNote')))return
 resetMessages();busy.value=true
 try {
   const r=await $fetch<{document:Doc;path?:string}>('/api/documents/'+d.id+'/'+action,{method:'POST',body:{days:days.value}})
   saveList(r.document);selected.value=r.document;shareUrl.value=r.path?new URL(r.path,window.location.origin).href:''
 }catch(e){showError(e)}finally{busy.value=false}
}
async function copyLink(){
 try{await navigator.clipboard.writeText(shareUrl.value);notice.value=t('copied')}
 catch{document.querySelector<HTMLInputElement>('#share-link')?.select();notice.value=t('copyFailed')}
}
async function refresh(){
 error.value=''
 try {docs.value=await $fetch<Doc[]>('/api/documents')}
 catch(e){if(statusOf(e)===401){await navigateTo('/login');return}showError(e)}
 finally{loading.value=false}
}
async function logout(){
 try {await $fetch('/api/auth/sign-out',{method:'POST'});await navigateTo('/login')}
 catch(e){showError(e)}
}
function date(s:string){return new Intl.DateTimeFormat(lang.value==='id'?'id-ID':'en-US',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(s))}
const print=()=>window.print()
onMounted(refresh)
</script>
<template>
 <SiteHeader workspace @logout="logout"/>
 <main id="main" class="shell work">
  <p v-if="loading" class="panel loading" role="status">{{lang==='id'?'Memuat ruang kerja…':'Loading workspace…'}}</p>
  <template v-else-if="tab==='list'">
   <div class="workspace-hero"><div><p class="kicker"><span class="dot"></span>{{t('label')}}</p><h1>{{t('workspace')}}</h1><p>{{t('intro')}}</p></div><button class="btn primary" @click="edit()"><Plus :size="18" aria-hidden="true"/>{{t('newQuote')}}</button></div>
   <div class="metrics"><button v-for="[state,Symbol] in counts" :key="state" class="panel metric" :aria-pressed="state===filter" @click="filter=filter===state?'':state"><span class="demo-icon"><component :is="Symbol" :size="19" aria-hidden="true"/></span><span><strong>{{docs.filter(d=>currentState(d)===state).length}}</strong><small>{{t(state)}}</small></span></button></div>
   <p v-if="error" class="error" role="alert">{{error}} <button class="text-button" @click="refresh">{{t('retry')}}</button></p>
   <section class="panel records"><div class="section-head"><h2>{{t('quotes')}}</h2><div class="filters"><label class="search"><Search :size="17" aria-hidden="true"/><input v-model="search" type="search" :aria-label="t('search')" :placeholder="t('search')"></label><select v-model="filter" :aria-label="t('status')"><option value="">{{t('all')}}</option><option v-for="s in ['draft','sent','approved','changes_requested','withdrawn','expired']" :key="s" :value="s">{{t(s)}}</option></select></div></div>
   <div v-if="!docs.length&&!error" class="empty"><span class="demo-icon"><FileText :size="25" aria-hidden="true"/></span><h3>{{t('zero')}}</h3><p>{{t('zeroBody')}}</p><div class="actions center"><button class="btn primary" @click="edit()">{{t('newQuote')}}</button><button class="btn quiet" @click="example">{{t('tryExample')}}</button></div></div>
   <p v-else-if="!results.length&&!error" class="empty">{{t('noMatch')}}</p>
   <div v-else-if="results.length" class="tablewrap"><table><thead><tr><th v-for="k in columns" :key="k">{{t(k)}}</th></tr></thead><tbody>
   <tr v-for="d in results" :key="d.id"><td><button class="text-button docname" @click="open(d)">{{d.snapshot.title}}</button><small>{{t(d.parentId?'change':'quote')}} · {{refLabel(d)}}</small></td><td>{{d.snapshot.client}}</td><td><span :class="['pill',currentState(d)]">{{t(currentState(d))}}</span></td><td class="money">{{formatMoney(d.snapshot.total,d.snapshot.currency,lang)}}</td><td>{{date(d.updatedAt)}}</td></tr>
   </tbody></table></div></section>
  </template>
  <div v-else-if="tab==='edit'" class="editor-shell">
    <button class="text-button" @click="back">{{t('back')}}</button><h1>{{t(form.id?'edit':form.parentId?'newChange':'newQuote')}}</h1>
    <form class="panel editor stack" @submit.prevent="save">
    <div class="fields"><label>{{t('title')}}<input v-model="form.title" required maxlength="110"></label><label>{{t('studio')}}<input v-model="form.studio" required maxlength="100" :readonly="Boolean(form.parentId)"></label><label>{{t('recipient')}}<input v-model="form.client" required maxlength="100" :readonly="Boolean(form.parentId)"></label><label>{{t('delivery')}}<input v-model="form.deliveryDate" type="date" min="2000-01-01" max="2200-12-31"></label>
    <label>{{t('language')}}<select v-model="form.locale"><option value="en">English</option><option value="id">Bahasa Indonesia</option></select></label>
    <label>{{t('currency')}}<select v-model="form.currency" :disabled="Boolean(form.parentId)"><option value="USD">USD</option><option value="IDR">IDR</option></select></label></div>
    <div class="section-head item-head"><h2>{{t('scope')}}</h2><button class="btn quiet" type="button" :disabled="form.items.length>=25" @click="form.items.push({label:'',quantity:1,price:''})"><Plus :size="16" aria-hidden="true"/>{{t('addItem')}}</button></div>
    <div class="item-row" v-for="(item,i) in form.items" :key="i">
      <label>{{t('item')}} {{i+1}}<input v-model="item.label" required maxlength="160"></label>
      <label>{{t('quantity')}}<input v-model.number="item.quantity" type="number" required min="1" max="1000" step="1"></label>
      <label>{{t('price')}}<input v-model="item.price" required inputmode="decimal" :placeholder="form.currency==='USD'?'0.00':'0'"></label>
      <button class="btn icon" type="button" :aria-label="t('remove')" :disabled="form.items.length===1" @click="form.items.splice(i,1)"><X :size="18" aria-hidden="true"/></button>
    </div>
    <div class="sum"><span>{{t('total')}}</span><strong>{{Number.isFinite(total)?formatMoney(total,form.currency,lang):'—'}}</strong></div>
    <label>{{t('note')}}<textarea v-model="form.note" :placeholder="t('notePlaceholder')" rows="4" maxlength="2000"></textarea></label>
    <p v-if="error" class="error" role="alert">{{error}}</p><button class="btn primary right" :disabled="busy" type="submit">{{t('save')}}</button>
    </form>
  </div>
  <template v-else-if="selected">
    <div class="above noprint"><button class="text-button" @click="back">{{t('back')}}</button><button class="btn quiet" @click="print"><Printer :size="17" aria-hidden="true"/>{{t('pdf')}}</button></div>
    <div class="detail">
      <QuotePaper :doc="selected"/>
      <aside class="noprint">
        <p v-if="error" class="error" role="alert">{{error}}</p><p v-if="notice" class="success" role="status">{{notice}}</p>
        <section v-if="['draft','sent'].includes(selected.state)" class="panel side stack">
          <h2>{{t('shareTitle')}}</h2><p class="muted">{{lang==='id'?'Klien tidak perlu akun. Bagikan tautan hanya kepada penerima yang dimaksud.':'No client account needed. Share the link only with the intended reviewer.'}}</p>
          <label>{{t('duration')}}<select v-model="days"><option v-for="n in [7,14,30]" :key="n" :value="n">{{n}} {{t('days')}}</option></select></label>
          <template v-if="shareUrl"><label>{{t('shareTitle')}}<input id="share-link" :value="shareUrl" readonly @focus="($event.target as HTMLInputElement).select()"></label><button class="btn primary" @click="copyLink"><Link2 :size="17" aria-hidden="true"/>{{t('copy')}}</button></template>
          <button v-else class="btn primary" :disabled="busy" @click="linkAction('share')"><Link2 :size="17" aria-hidden="true"/>{{t(selected.state==='draft'?'issue':'replace')}}</button>
          <button v-if="selected.state==='sent'" class="btn quiet" :disabled="busy" @click="linkAction('withdraw')">{{t('withdraw')}}</button>
        </section>
        <section class="panel side stack">
          <h2>{{selected.parentId?t('change'):t('quote')}}</h2>
          <button v-if="selected.state==='draft'" class="btn quiet" @click="edit(selected)">{{t('edit')}}</button>
          <button v-else class="btn quiet" @click="edit(selected,true)">{{t('duplicate')}}</button>
          <button v-if="selected.state==='approved'&&!selected.parentId" class="btn primary" @click="changeOrder(selected)"><Plus :size="17" aria-hidden="true"/>{{t('newChange')}}</button>
          <template v-if="selected.parentId"><button v-for="parent in docs.filter(d=>d.id===selected?.parentId)" :key="parent.id" class="text-button" @click="open(parent)">{{t('parent')}}: {{parent.snapshot.title}}</button></template>
        </section>
        <section v-if="!selected.parentId&&selected.state==='approved'" class="panel side stack"><h2>{{t('related')}}</h2><p v-if="!related.length" class="muted">{{t('noRelated')}}</p><div v-for="d in related" :key="d.id" class="related"><button class="text-button" @click="open(d)">{{d.snapshot.title}}</button><span :class="['pill',currentState(d)]">{{t(currentState(d))}}</span></div></section>
      </aside>
    </div>
  </template>
 </main>
</template>
