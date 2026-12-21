import { defineConfig } from 'astro/config'

import robotsTxt from "astro-robots-txt"
import sitemap from "@astrojs/sitemap"

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', es: 'es' },
      },
    }),
    robotsTxt(),
  ],
  site: 'https://jl1990.github.io/',

  // English lives at `/`, Spanish at `/es/`. Keep in sync with `src/i18n.ts`.
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
  },

  vite: {
    plugins: [tailwindcss()]
  }
})
