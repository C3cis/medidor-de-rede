import tailwindcss from '@tailwindcss/vite'

import { name, version } from './package.json'

export default defineNuxtConfig({
  modules: [
    '@nuxt/fonts',
    '@nuxt/scripts',
    '@vueuse/nuxt',
    '@nuxtjs/seo',
    'nuxt-security',
    '@nuxt/icon',
    '@nuxt/a11y',
    '@nuxt/hints',
    'reka-ui/nuxt',
    '@sentry/nuxt/module',
  ],
  $development: {
    security: { headers: { crossOriginEmbedderPolicy: 'unsafe-none' } },
  },
  devtools: { enabled: true },
  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR', class: 'dark' },
      templateParams: { separator: '•' },
    },
  },
  css: ['~/assets/main.css'],
  site: {
    name: 'Medidor de Rede CBPF',
    description:
      'Mede a conexão com o servidor do CBPF: download, upload, latência, jitter e perda.',
    indexable: false,
    defaultLocale: 'pt-BR',
  },
  runtimeConfig: {
    public: {
      production: false,
      siteUrl: '',
      name,
      version,
      sentryDsn: '',
    },
  },
  ignore: ['api/**'],
  sourcemap: {
    client: 'hidden',
    server: true,
  },
  devServer: { port: 8000 },
  compatibilityDate: '2026-09-26',
  nitro: { preset: 'bun' },
  vite: {
    plugins: [tailwindcss()],
    server: { allowedHosts: ['.example.com'] },
  },
  fonts: {
    families: [
      { name: 'IBM Plex Sans', weights: [400, 500, 600, 700], global: true },
      { name: 'IBM Plex Mono', weights: [400, 500, 600], global: true },
    ],
  },
  icon: { cssLayer: 'base' },
  linkChecker: { enabled: false },
  ogImage: { enabled: false },
  scripts: {
    registry: {
      umamiAnalytics: {
        bundle: false,
        proxy: false,
        trigger: 'onNuxtReady',
        hostUrl: 'https://umami.example.com',
        // Temporário: trocar pelo ID do site criado no Umami.
        websiteId: '00000000-0000-0000-0000-000000000000',
        scriptInput: { src: 'https://umami.example.com/script.js' },
      },
    },
  },
  security: {
    headers: {
      contentSecurityPolicy: {
        'img-src': [
          "'self'",
          'https://assets.example.com',
          'https://assets.example.com',
          'data:',
          'blob:',
        ],
        'script-src': [
          "'self'",
          'https:',
          "'unsafe-inline'",
          "'strict-dynamic'",
          "'nonce-{{nonce}}'",
          "'wasm-unsafe-eval'",
        ],
        'worker-src': ["'self'", 'blob:'],
      },
    },
  },
  sentry: {
    telemetry: false,
    sentryUrl: 'https://bugs.example.com',
    org: 'demo',
    project: 'SPEED-NUXT',
    release: { name: `${name}@${version}`, create: false, finalize: false },
  },
  sitemap: { enabled: false },
  skewProtection: { enabled: false },
})
