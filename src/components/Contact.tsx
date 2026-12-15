import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Download, Mail, Phone } from 'lucide-react'
import { BrandMark } from './Brand'
import { Reveal } from './ui/Reveal'
import { ScrambleText } from './ui/ScrambleText'
import { LocalTime } from './ui/LocalTime'
import { profile } from '../data/profile'

function LinkedInIcon() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.82 2.67 4.82 6.13V21h-4v-4.98c0-1.19-.02-2.72-1.66-2.72-1.66 0-1.92 1.3-1.92 2.63V21h-4V9.75Z"/></svg>
}
function BehanceIcon() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8.2 11.4c.9-.4 1.5-1.2 1.5-2.4C9.7 6.8 8.1 6 6 6H1v12h5.2c2.2 0 4.2-1.1 4.2-3.5 0-1.5-.8-2.7-2.2-3.1ZM3.6 8.1h2c.8 0 1.5.2 1.5 1.1 0 .8-.5 1.1-1.3 1.1H3.6V8.1Zm2.2 7.8H3.6v-3.4h2.3c1 0 1.7.4 1.7 1.7 0 1.3-.8 1.7-1.8 1.7ZM16.9 9c-2.8 0-4.5 2-4.5 4.6 0 2.7 1.6 4.6 4.5 4.6 2.2 0 3.6-1 4.3-3.1h-2.2c-.2.7-1.1 1.1-2 1.1-1.4 0-2.1-.8-2.1-2.1h6.4c.1-2.8-1.4-5.1-4.4-5.1Zm-2 3.6c.1-1.1.8-1.8 1.9-1.8 1.2 0 1.7.7 1.8 1.8h-3.7ZM14.6 6.8h4.9v1.2h-4.9z"/></svg>
}

export function Contact() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const email = useRef<HTMLSpanElement>(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copyEmail() {
    let ok = false
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(profile.email)
      ok = true
    } catch {
      if (email.current) {
        const range = document.createRange()
        range.selectNodeContents(email.current)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
        try { ok = document.execCommand('copy') } catch { /* The selected address can be copied manually. */ }
        if (ok) selection?.removeAllRanges()
      }
    }
    clearTimeout(timer.current)
    setCopyState(ok ? 'copied' : 'manual')
    timer.current = setTimeout(() => setCopyState('idle'), 3200)
  }

  return <section id="contact" className="section contact" data-nav-section aria-labelledby="contact-title">
    <div className="container">
      <Reveal className="contact-hero">
        <p className="mono-label section-label"><ScrambleText text="(05) — CONTACT // FINAL BUZZER" /></p>
        <h2 id="contact-title" className="closing-title"><span>Good products</span><span>start with a</span><span><em>good</em> conversation.</span></h2>
        <p className="lead">Whether it’s a role, a project or a question about my work, I’d be glad to hear from you.</p>
        <div className="hero-actions">
          <a className="btn btn-primary" href={'mailto:' + profile.email}>Email me <Mail size={16} /></a>
          <a className="btn btn-secondary" href={profile.resume} target="_blank" rel="noreferrer">Download résumé <Download size={16} /></a>
        </div>
      </Reveal>

      <div className="contact-grid">
        <Reveal className="card contact-card contact-email" delay={.04}>
          <span className="icon-badge" aria-hidden="true"><Mail size={18} /></span>
          <div>
            <p className="contact-label">Email</p>
            <span ref={email} className="contact-value">{profile.email}</span>
            <p className="copy-feedback" aria-live="polite">{copyState === 'copied' ? 'Copied to clipboard' : copyState === 'manual' ? 'Selected — use your device’s copy command.' : ''}</p>
          </div>
          <button type="button" className="icon-btn" onClick={copyEmail} aria-label="Copy email address" title="Copy email address">
            {copyState === 'copied' ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </Reveal>
        <Reveal delay={.08}><a className="card contact-card" href={profile.linkedin} target="_blank" rel="noreferrer">
          <span className="icon-badge" aria-hidden="true"><LinkedInIcon /></span>
          <div><p className="contact-label">LinkedIn</p><span className="contact-value">Connect with me</span></div>
          <ArrowUpRight size={18} className="contact-arrow" />
        </a></Reveal>
        <Reveal delay={.12}><a className="card contact-card" href={profile.behance} target="_blank" rel="noreferrer">
          <span className="icon-badge" aria-hidden="true"><BehanceIcon /></span>
          <div><p className="contact-label">Behance</p><span className="contact-value">Full portfolio</span></div>
          <ArrowUpRight size={18} className="contact-arrow" />
        </a></Reveal>
        <Reveal delay={.16}><a className="card contact-card" href={profile.phoneHref}>
          <span className="icon-badge" aria-hidden="true"><Phone size={18} /></span>
          <div><p className="contact-label">Phone</p><span className="contact-value">{profile.phone}</span></div>
          <ArrowUpRight size={18} className="contact-arrow" />
        </a></Reveal>
      </div>
    </div>
  </section>
}

export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-inner">
      <nav className="footer-links" aria-label="Social links">
        <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>
        <a href={profile.behance} target="_blank" rel="noreferrer">Behance <ArrowUpRight size={13} aria-hidden="true" /></a>
        <a href={'mailto:' + profile.email}>Email <ArrowUpRight size={13} aria-hidden="true" /></a>
      </nav>
      <LocalTime className="footer-time" />
      <div className="footer-end">
        <span className="footer-brand"><BrandMark /> ©{new Date().getFullYear()} {profile.name} · Directed, designed &amp; built in {profile.location.split(",")[0]}</span>
        <a href="#top" className="link-quiet">Back to top <ArrowUp size={14} /></a>
      </div>
    </div>
  </footer>
}
