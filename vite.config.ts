import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import profile from './src/data/profile.json'

export default defineConfig({
  plugins: [react(), {
    name: 'portfolio-person-metadata',
    transformIndexHtml() {
      return [{ tag: 'script', attrs: { type: 'application/ld+json' },
        children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person',
          name: profile.name, jobTitle: profile.role, sameAs: [profile.linkedin, profile.behance],
          homeLocation: { '@type': 'Country', name: profile.location } }), injectTo: 'head' }]
    },
  }],
  build: {
    rollupOptions: { output: { manualChunks(id) {
      if (id.includes('/three/build/three.core')) return 'three-core'
      if (id.includes('/three/build/three.module')) return 'three-renderer'
    } } },
  },
})
