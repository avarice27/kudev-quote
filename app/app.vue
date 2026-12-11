<script setup lang="ts">
const {lang}=useWords()
useHead({htmlAttrs:{lang:computed(()=>lang.value)}})
</script>
<template><a class="skip" href="#main">Skip to content</a><NuxtPage /></template>
