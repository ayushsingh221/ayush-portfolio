import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Work } from './components/Work'
import { Availability, Statement } from './components/Statement'
import { About } from './components/About'
import { Skills } from './components/Skills'
import { Experience } from './components/Experience'
import { Contact, Footer } from './components/Contact'
import { getProject } from './data/projects'
import { profile } from './data/profile'
import { useSectionObserver } from './lib/activeSection'

const CaseStudy = lazy(() => import('./components/CaseStudy'))

export default function App() {
  const [hash, setHash] = useState(window.location.hash)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const project = hash.startsWith('#/work/') ? getProject(hash.slice(7)) : undefined

  useEffect(() => {
    const onHash = () => setHash(location.hash)
    window.addEventListener('hashchange', onHash)
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const motion = () => setReduced(mq.matches)
    mq.addEventListener('change', motion)
    return () => { window.removeEventListener('hashchange', onHash); mq.removeEventListener('change', motion) }
  }, [])

  // Case study → top of page; section link → that section (after the home view renders).
  useLayoutEffect(() => {
    // Projects with their own standalone page skip the built-in template.
    if (project?.comingSoon) { location.replace('#work'); return }
    if (project?.caseStudyUrl) { location.replace(project.caseStudyUrl); return }
    if (project) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.title = `${project.name} — Case study · ${profile.name}`
      requestAnimationFrame(() => document.getElementById('case-title')?.focus({ preventScroll: true }))
      return
    }
    document.title = `${profile.name} — Product Designer`
    const id = hash.slice(1)
    if (!id || id.startsWith('/')) return
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
  }, [hash, project])

  useSectionObserver([Boolean(project)])

  return <MotionConfig reducedMotion="user"><LazyMotion features={domAnimation}>
    <a href="#main" className="skip-link" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
    <Header onCase={Boolean(project)} />
    <main id="main" tabIndex={-1}>
      {project
        ? <Suspense key={project.id} fallback={<div className="case-loading" />}><CaseStudy project={project} /></Suspense>
        : <m.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .3 }}>
          <Hero reduced={reduced} />
          <Statement />
          <Work />
          <Availability />
          <About />
          <Skills />
          <Experience />
          <Contact />
        </m.div>}
    </main>
    <Footer />
  </LazyMotion></MotionConfig>
}
