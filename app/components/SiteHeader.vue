<script setup lang="ts">
import {LayoutGrid} from '@lucide/vue'
defineProps<{compact?:boolean; workspace?:boolean}>()
defineEmits<{logout:[]}>()
const {lang}=useWords()
</script>
<template>
  <header class="sitehead"><div class="shell headrow">
    <NuxtLink class="brand" to="/"><img src="/mark.svg" width="36" height="36" alt=""><strong>Kudev<span>Quote</span></strong></NuxtLink>
    <div class="headright">
      <div class="language" aria-label="Language">
        <button type="button" :aria-pressed="lang==='en'" @click="lang='en'">EN</button>
        <button type="button" :aria-pressed="lang==='id'" @click="lang='id'">ID</button>
      </div>
      <button v-if="workspace" class="btn quiet" @click="$emit('logout')">{{lang==='id'?'Keluar':'Sign out'}}</button>
      <NuxtLink v-else-if="!compact" class="btn quiet" to="/app"><LayoutGrid :size="16" aria-hidden="true" />{{ lang==='id'?'Ruang kerja':'Workspace' }}</NuxtLink>
    </div>
  </div></header>
</template>
