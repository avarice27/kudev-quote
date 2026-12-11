<script setup lang="ts">
import {LockKeyhole} from '@lucide/vue'
const {lang}=useWords()
const id=computed(()=>lang.value==='id')
const route=useRoute()
const mode=ref<'signin'|'signup'|'reset'>(route.query.token?'reset':'signin')
const name=ref(''),email=ref(''),password=ref(''),busy=ref(false),error=ref(''),message=ref('')
const forgot=ref(false)
async function submit(){
  busy.value=true;error.value='';message.value=''
  try {
    if(mode.value==='reset'){
      await $fetch('/api/auth/reset-password',{method:'POST',body:{newPassword:password.value,token:String(route.query.token||'')}})
      mode.value='signin';password.value='';message.value=id.value?'Kata sandi diperbarui.':'Password updated. Sign in again.'
      return
    }
    if(forgot.value){
      await $fetch('/api/auth/request-password-reset',{method:'POST',body:{email:email.value,redirectTo:'/login'}})
      message.value=id.value?'Jika akun tersedia, kami akan mengirim tautan.':'If the account exists, a reset link is on its way.'
      return
    }
    if(mode.value==='signup'){
      await $fetch('/api/auth/sign-up/email',{method:'POST',body:{name:name.value,email:email.value,password:password.value,callbackURL:'/app'}})
      const s=await $fetch<{user?:{id:string}}|null>('/api/auth/get-session')
      if(!s?.user){message.value=id.value?'Periksa email untuk verifikasi.':'Check your email to verify your account, then sign in.';mode.value='signin';password.value='';return}
    }else await $fetch('/api/auth/sign-in/email',{method:'POST',body:{email:email.value,password:password.value}})
    await navigateTo('/app')
  }catch(err){
    const code=(err as {statusCode?:number,status?:number}).statusCode||(err as {status?:number}).status
    error.value=code===429?(id.value?'Terlalu banyak percobaan. Coba lagi sebentar.':'Too many attempts. Try again in a minute.'):(id.value?'Tidak berhasil. Periksa data atau coba lagi.':'Couldn’t complete that. Check your details and try again.')
  }finally{busy.value=false}
}
const heading=computed(()=>mode.value==='reset'?(id.value?'Kata sandi baru':'Choose a new password'):forgot.value?(id.value?'Atur ulang kata sandi':'Reset your password'):mode.value==='signup'?(id.value?'Buat akun studio':'Create your studio account'):(id.value?'Masuk ke ruang kerja':'Sign in to your studio'))
</script>
<template>
 <SiteHeader compact />
 <main id="main" class="shell"><div class="auth-wrap panel">
 <span class="demo-icon"><LockKeyhole :size="21" aria-hidden="true"/></span><h1>{{heading}}</h1>
 <p class="muted">{{id?'Klien tidak perlu akun untuk meninjau dokumen.':'Your clients won’t need an account to review a document.'}}</p>
 <form class="stack" @submit.prevent="submit">
   <label v-if="mode==='signup'">{{id?'Nama':'Name'}}<input v-model="name" required maxlength="100" autocomplete="name"></label>
   <label v-if="mode!=='reset'">Email<input v-model="email" type="email" required maxlength="254" autocomplete="email"></label>
   <label v-if="!forgot">{{id?'Kata sandi':'Password'}}<input v-model="password" type="password" required :minlength="mode==='signin'?1:12" maxlength="128" :autocomplete="mode==='signin'?'current-password':'new-password'"></label>
   <p v-if="error" class="error" role="alert">{{error}}</p><p v-if="message" class="success" role="status">{{message}}</p>
   <button class="btn primary" :disabled="busy" type="submit">{{busy?(id?'Memproses…':'Working…'):mode==='reset'||forgot?(id?'Lanjutkan':'Continue'):mode==='signup'?(id?'Daftar':'Create account'):(id?'Masuk':'Sign in')}}</button>
 </form>
 <div v-if="mode!=='reset'" class="authlinks"><button class="text-button" @click="mode=mode==='signin'?'signup':'signin';forgot=false;error='';message=''">{{mode==='signin'?(id?'Buat akun':'Create an account'):(id?'Kembali ke masuk':'Back to sign in')}}</button>
 <button v-if="mode==='signin'" class="text-button" @click="forgot=!forgot;error='';message=''">{{forgot?(id?'Kembali':'Back'):(id?'Lupa kata sandi?':'Forgot password?')}}</button></div>
 </div></main>
</template>
