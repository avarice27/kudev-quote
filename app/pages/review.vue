<script setup lang="ts">
import { Printer, ShieldCheck } from '@lucide/vue'
import type { Doc } from '../../shared/quote'
const {lang,t}=useWords()
const data=ref<Doc>(), token=ref(''), loading=ref(true), busy=ref(false), error=ref(''), name=ref(''), note=ref(''), ack=ref(false)
onMounted(async()=>{
  token.value=window.location.hash.slice(1)
  try {
    if(!/^[a-f0-9]{64}$/.test(token.value))throw new Error('Missing link')
    data.value=await $fetch<Doc>('/api/review/lookup',{method:'POST',body:{token:token.value}})
    lang.value=data.value.snapshot.locale
  } catch {error.value=t('missing')} finally {loading.value=false}
})
async function decide(state:'approved'|'changes_requested'){
  error.value=''
  if(state==='approved'&&!ack.value){error.value=t('agreement');return}
  if(state==='changes_requested'&&!note.value.trim()){error.value=t('requestNote');return}
  busy.value=true
  try{data.value=await $fetch<Doc>('/api/review/decision',{method:'POST',body:{token:token.value,decision:state,name:name.value,note:note.value}})}
  catch(err){const status=(err as {statusCode?:number}).statusCode;error.value=t(status===409?'lock':status===422?'invalid':'generic')}
  finally{busy.value=false}
}
const print=()=>window.print()
</script>
<template>
 <SiteHeader compact />
 <main id="main" class="shell review-shell"><p v-if="loading" class="panel loading" role="status">{{lang==='id'?'Memuat dokumen…':'Loading document…'}}</p>
  <p v-else-if="!data" class="error" role="alert">{{error}}</p>
  <template v-else>
  <div class="above noprint"><span class="kicker"><ShieldCheck :size="18" aria-hidden="true"/> {{t('review')}}</span><button class="btn quiet" @click="print"><Printer :size="17" aria-hidden="true"/>{{t('pdf')}}</button></div>
  <QuotePaper :doc="data" :language="lang"/>
  <form v-if="data.state==='sent'" class="panel review-form stack noprint" @submit.prevent="(e)=>decide((e.submitter as HTMLButtonElement)?.value==='changes_requested'?'changes_requested':'approved')">
   <h2>{{t('decision')}}</h2><label>{{t('name')}}<input v-model="name" required maxlength="100" autocomplete="name"></label>
   <label>{{t('feedback')}}<textarea v-model="note" rows="3" maxlength="1000"></textarea></label>
   <label class="check"><input v-model="ack" type="checkbox">{{t('agreement')}}</label>
   <p v-if="error" class="error" role="alert">{{error}}</p>
   <div class="actions"><button class="btn primary" value="approved" type="submit" :disabled="busy">{{t('approve')}}</button><button class="btn quiet" value="changes_requested" type="submit" :disabled="busy">{{t('request')}}</button></div>
  </form>
  <p v-else class="success noprint" role="status">{{t('done')}}</p>
  </template>
 </main>
</template>
