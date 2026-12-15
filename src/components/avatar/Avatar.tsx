import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react'
import { AnimatePresence, m } from 'framer-motion'
import { useTheme } from '../../lib/theme'
import { useActiveSection } from '../../lib/activeSection'
import { AVATAR_COPY, AVATAR_POSTER } from './config'
import { createInput } from './pose'

const AvatarScene = lazy(() => import('./AvatarScene'))
const HIDE_KEY = 'asr-avatar-hidden'

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

function readHidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1' } catch { return false } }

/**
 * The portfolio's 3D avatar.
 * Hero: follows the cursor, reacts on hover, waves and offers a welcome card on click.
 * Scroll: watches the reader leave the hero, then docks to the corner (desktop only) and
 * reacts once to each section. Touch devices get tap-to-wave; no WebGL gets a still image.
 */
export function Avatar({ reduced }: { reduced: boolean }) {
  const theme = useTheme()
  const section = useActiveSection()
  const slot = useRef<HTMLElement>(null)
  const input = useRef(createInput())
  const [mode, setMode] = useState<'checking' | 'live' | 'fallback'>('checking')
  const [ready, setReady] = useState(false)
  const [docked, setDocked] = useState(false)
  const [heroVisible, setHeroVisible] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const [hidden, setHidden] = useState(readHidden)
  const [bubble, setBubble] = useState<string | null>(null)
  const [card, setCard] = useState(false)
  const [touch, setTouch] = useState(false)
  const bubbleTimer = useRef(0)
  const greeted = useRef(new Set<string>())
  const show = useCallback(() => setReady(true), [])
  const fail = useCallback(() => { setMode('fallback'); setReady(false) }, [])

  input.current.reduced = reduced

  // Renderer selection: any device with hardware WebGL2 gets the live avatar.
  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => { setTouch(!fine.matches); input.current.touch = !fine.matches }
    update()
    fine.addEventListener('change', update)
    let ok = false
    if (window.WebGL2RenderingContext) {
      const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
      ok = Boolean(probe)
      probe?.getExtension('WEBGL_lose_context')?.loseContext()
    }
    if (!ok) { setMode('fallback'); return () => fine.removeEventListener('change', update) }
    // The 3D scene is ~250 KB of gzipped JS: start it only once the page has loaded and the
    // browser is idle, so it never competes with the headline, fonts and first paint.
    let idle = 0, timer = 0
    const start = () => {
      const ric = window.requestIdleCallback
      if (ric) idle = ric(() => setMode('live'), { timeout: 1500 })
      else timer = window.setTimeout(() => setMode('live'), 200)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      fine.removeEventListener('change', update)
      window.removeEventListener('load', start)
      if (idle) window.cancelIdleCallback(idle)
      clearTimeout(timer)
    }
  }, [])

  // Pointer tracking across the whole window, relative to wherever the avatar currently is.
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (mode !== 'live') return
    function onMove(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return
      const r = stage.current?.getBoundingClientRect()
      if (!r || !r.width) return
      input.current.x = (e.clientX - (r.left + r.width / 2)) / Math.max(260, r.width / 2)
      input.current.y = (e.clientY - (r.top + r.height * .4)) / Math.max(260, r.height / 2)
      input.current.movedAt = performance.now()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [mode])

  // Scroll: hero progress, visibility, and docking (desktop only).
  useEffect(() => {
    if (mode !== 'live') return
    const canDock = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)')
    let frame = 0
    function measure() {
      frame = 0
      const el = slot.current
      if (!el) return
      const r = el.getBoundingClientRect()
      input.current.scroll = Math.min(1, Math.max(0, (80 - r.top) / r.height))
      setHeroVisible(r.bottom > 0 && r.top < innerHeight)
      const dock = canDock.matches && r.bottom < 90
      input.current.docked = dock
      setDocked(dock)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    canDock.addEventListener('change', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      canDock.removeEventListener('change', onScroll)
    }
  }, [mode])

  useEffect(() => {
    const onVis = () => setPageVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])
  useEffect(() => () => clearTimeout(bubbleTimer.current), [])

  const say = useCallback((text: string | null, ms = 3600) => {
    clearTimeout(bubbleTimer.current)
    setBubble(text)
    if (text) bubbleTimer.current = window.setTimeout(() => setBubble(null), ms)
  }, [])

  const wave = useCallback(() => {
    const now = performance.now()
    if (now - input.current.waveAt > 1200) input.current.waveAt = now
  }, [])

  // React once to each section while docked: a small nod and a contextual line.
  useEffect(() => {
    if (!docked || hidden || mode !== 'live') return
    const line = AVATAR_COPY.sections[section]
    if (!line || greeted.current.has(section)) return
    greeted.current.add(section)
    input.current.nodAt = performance.now()
    if (section === 'contact') wave()
    say(line)
  }, [section, docked, hidden, mode, say, wave])

  // Leaving or entering the dock closes transient UI.
  useEffect(() => { setCard(false); say(null) }, [docked, say])

  useEffect(() => {
    if (!card) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setCard(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card])

  function activate() {
    wave()
    say(null)
    setCard(open => !open)
  }
  function hide() {
    setHidden(true)
    setCard(false)
    try { sessionStorage.setItem(HIDE_KEY, '1') } catch { /* hidden for this view only */ }
  }

  const live = mode === 'live'
  const dockHidden = docked && hidden
  const active = live && pageVisible && (docked ? !hidden : heroVisible)

  return <figure ref={slot} className="avatar" aria-label="Interactive 3D avatar of Ayush">
    <div className="avatar-backdrop" aria-hidden="true">
      {/* Court x cinema: a basketball behind a tilted film frame. */}
      <svg className="court-ball" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" />
        <path d="M2 50h96M50 2v96M16 16c18 16 18 52 0 68M84 16c-18 16-18 52 0 68" /></svg>
      <span className="film-frame"><span className="film-caption"><b>Scene 01</b> Ayush, product designer</span></span>
      <svg className="film-star" viewBox="0 0 40 40"><path d="M20 0c1.6 10.6 8.4 18.4 20 20-11.6 1.6-18.4 9.4-20 20C18.4 29.4 11.6 21.6 0 20 11.6 18.4 18.4 10.6 20 0Z" /></svg>
    </div>
    {mode === 'fallback' && <img className="avatar-poster" src={AVATAR_POSTER} alt="" width="720" height="720"
      onError={e => { e.currentTarget.hidden = true }} />}
    <div ref={stage} className={'avatar-stage' + (docked ? ' is-docked' : '') + (dockHidden ? ' is-hidden' : '')}>
      {live && <div className={'avatar-canvas' + (ready ? ' is-ready' : '')} aria-hidden="true">
        <SceneBoundary onFail={fail}><Suspense fallback={null}>
          <AvatarScene input={input} theme={theme} active={active} onReady={show} onLost={fail} />
        </Suspense></SceneBoundary>
      </div>}
      {live && <button type="button" className="avatar-hit"
        aria-label={docked ? 'Avatar: open quick contact options' : 'Say hello to Ayush’s avatar'}
        aria-expanded={card} aria-controls="avatar-card"
        onPointerEnter={e => {
          if (e.pointerType !== 'mouse') return
          input.current.hovered = true
          if (!docked && !card) say(AVATAR_COPY.hover, 2600)
        }}
        onPointerLeave={() => { input.current.hovered = false }}
        onClick={activate} />}
      <p className={'avatar-bubble' + (bubble ? ' is-on' : '')} aria-live="polite">{bubble ?? ''}</p>
      <AnimatePresence>
        {card && <m.div id="avatar-card" className="avatar-card" role="dialog" aria-label={docked ? 'Quick contact' : 'Welcome'}
          initial={{ opacity: 0, y: 8, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: .98 }}
          transition={{ duration: .22, ease: [.22, .61, .36, 1] }}>
          <button type="button" className="icon-btn avatar-card-close" aria-label="Close" onClick={() => setCard(false)}><X size={15} /></button>
          {docked ? <>
            <strong>{AVATAR_COPY.dockClick}</strong>
            <div className="avatar-card-actions">
              <a className="btn btn-primary btn-sm" href="#contact" onClick={() => setCard(false)}>Get in touch <ArrowUpRight size={15} /></a>
              <button type="button" className="btn btn-ghost btn-sm" onClick={hide}>Hide avatar</button>
            </div>
          </> : <>
            <strong>{AVATAR_COPY.welcomeTitle}</strong>
            <p>{AVATAR_COPY.welcomeBody}</p>
            <div className="avatar-card-actions">
              <a className="btn btn-primary btn-sm" href="#work" onClick={() => setCard(false)}>Explore my work <ArrowDownRight size={15} /></a>
              <a className="btn btn-ghost btn-sm" href="#contact" onClick={() => setCard(false)}>Get in touch</a>
            </div>
          </>}
        </m.div>}
      </AnimatePresence>
    </div>
    {live && <figcaption className="avatar-hint">{touch ? 'Tap the avatar to say hi' : 'Move your cursor · click to say hi'}</figcaption>}
  </figure>
}
