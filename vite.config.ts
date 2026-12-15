import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import profile from './src/data/profile.json'

const caseStudyIndex: Connect.NextHandleFunction = (incoming, res, next) => {
  // No @types/node in this project, so IncomingMessage has no typed url.
  const req = incoming as typeof incoming & { url?: string }
  const m = req.url?.match(/^(\/case-studies\/[\w-]+)(\/?)(\?.*)?$/)
  if (!m) return next()
  // Relative links (img/, proto/) need the trailing slash, as on Netlify.
  if (!m[2]) { res.statusCode = 301; res.setHeader('Location', m[1] + '/' + (m[3] ?? '')); return res.end() }
  req.url = m[1] + '/index.html' + (m[3] ?? '')
  next()
}

export default defineConfig({
  plugins: [react(), {
    // Netlify serves public/case-studies/<id>/index.html for "/case-studies/<id>/";
    // Vite's dev and preview servers fall back to the SPA instead, so map it here too.
    name: 'standalone-case-study-index',
    configureServer(server) { server.middlewares.use(caseStudyIndex) },
    configurePreviewServer(server) { server.middlewares.use(caseStudyIndex) },
  }, {
    // Preload the two fonts the hero headline uses, so it paints in its final face without a
    // late swap. File names are hashed, so look them up in the finished bundle.
    name: 'preload-hero-fonts',
    transformIndexHtml: { order: 'post', handler(_html, ctx) {
      if (!ctx.bundle) return
      return Object.keys(ctx.bundle).filter(f => /(anton-latin-400-normal|dm-sans-latin-wght-normal).*\.woff2$/.test(f))
        .map(f => ({ tag: 'link', attrs: { rel: 'preload', href: '/' + f, as: 'font', type: 'font/woff2', crossorigin: '' }, injectTo: 'head' as const }))
    } },
  }, {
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
