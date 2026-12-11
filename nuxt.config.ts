export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  css: ['~/assets/main.css'],
  devtools: { enabled: false },
  app: { head: { title: 'KudevQuote', meta: [{ name: 'theme-color', content: '#f4f5f0' }], link: [{ rel: 'icon', href: '/mark.svg' }] } },
  routeRules: {
    '/app': { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } },
    '/review': { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer' } },
    '/api/**': { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer' } }
  }
})
