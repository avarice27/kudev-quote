<script setup lang="ts">
import { Check, ClipboardCheck, FileText, Layers3, Link2 } from '@lucide/vue'
const {lang}=useWords()
const isId=computed(()=>lang.value==='id')
const steps=computed(()=>isId.value?[
  ['Buat penawaran','Atur lingkup, rincian, harga, dan jadwal dalam satu dokumen.'],
  ['Bagikan tautan','Klien bisa menyetujui atau meminta revisi tanpa membuat akun.'],
  ['Setujui pekerjaan tambahan','Catat perubahan lingkup dan biaya baru tanpa mengubah penawaran lama.']
]:[
  ['Write the quote','Put the scope, line items, price, and delivery date in one place.'],
  ['Share a review link','Clients approve or request changes in their browser, without an account.'],
  ['Price the extra work','Get a separate decision on changes without editing the original quote.']
])
const symbols=[FileText,Link2,Layers3]
useSeoMeta({title:'KudevQuote | Send better quotes',description:'Bilingual quotes and change orders for independent studios. Send one link and capture the exact scope your client approves.'})
</script>
<template>
  <SiteHeader />
  <main id="main" class="shell marketing">
    <section class="landing-grid">
      <div class="landing-copy">
        <p class="kicker"><span class="dot"></span>{{isId?'UNTUK STUDIO & FREELANCER':'FOR STUDIOS & FREELANCERS'}}</p>
        <h1>{{isId?'Sepakati lingkup.':'Set the scope.'}}<br><em>{{isId?'Baru mulai.':'Then start.'}}</em></h1>
        <p>{{isId?'Kirim penawaran dwibahasa, dapatkan persetujuan klien, dan sepakati biaya tambahan sebelum mulai mengerjakannya.':'Send bilingual quotes, capture the client’s approval, and agree on the cost of extra work before you start it.'}}</p>
        <NuxtLink class="btn primary" to="/app">{{isId?'Buka ruang kerja':'Open workspace'}} <ClipboardCheck :size="19" aria-hidden="true"/></NuxtLink>
        <span class="landing-foot">{{isId?'Klien tidak perlu akun. Mendukung IDR dan USD.':'No client account required. IDR and USD supported.'}}</span>
      </div>
      <div class="demo-stage" aria-label="Example quote">
        <div class="demo-paper"><div class="demo-top"><span class="demo-icon"><FileText :size="23" aria-hidden="true"/></span><div><b>Northline Studio</b><small>{{isId?'CONTOH PENAWARAN':'SAMPLE QUOTE'}} · QT-032</small></div><span class="pill approved"><Check :size="14" aria-hidden="true"/>{{isId?'Disetujui':'Approved'}}</span></div>
        <h2>{{isId?'Website Orchard':'Orchard website'}}</h2>
        <div class="demo-item"><span>{{isId?'Desain landing page':'Landing page design'}}</span><b>USD 450.00</b></div>
        <div class="demo-item"><span>{{isId?'Konten & pengujian':'Content & testing'}}</span><b>USD 90.00</b></div>
        <div class="demo-total"><span>{{isId?'Total disetujui':'Approved total'}}</span><strong>USD 540.00</strong></div>
        </div>
      </div>
    </section>
    <section class="benefits" aria-label="Workflow"><article v-for="(step,i) in steps" :key="step[0]"><component :is="symbols[i]" :size="24" aria-hidden="true"/><h2>{{step[0]}}</h2><p>{{step[1]}}</p></article></section>
  </main>
</template>
