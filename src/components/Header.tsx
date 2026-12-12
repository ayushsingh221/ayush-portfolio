import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { BrandMark } from './Brand'
import { ThemeToggle } from './ui/ThemeToggle'
import { profile } from '../data/profile'
import { useActiveSection } from '../lib/activeSection'

const sections = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
]

export function Header({ onCase }: { onCase: boolean }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const active = useActiveSection()
  const toggler = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    const onResize = () => { if (window.innerWidth > 900) setOpen(false) }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize) }
  }, [])

  const close = () => setOpen(false)
  const links = <>
    {sections.map(s => <a key={s.id} href={'#' + s.id} aria-current={!onCase && active === s.id ? 'location' : undefined} onClick={close}>
      <span className="nav-plus" aria-hidden="true">+</span>{s.label}
    </a>)}
    <a href={profile.resume} target="_blank" rel="noreferrer" onClick={close}><span className="nav-plus" aria-hidden="true">+</span>Résumé</a>
  </>

  return <header className={'site-header' + (scrolled || open ? ' is-scrolled' : '')} onKeyDown={e => {
    if (e.key === 'Escape' && open) { setOpen(false); toggler.current?.focus() }
  }}>
    <div className="container header-inner">
      <a className="brand" href="#top" aria-label={profile.name + ', home'} onClick={close}>
        <BrandMark /><span className="brand-name">{profile.name}</span>
      </a>
      <nav className="nav" aria-label="Main navigation">{links}</nav>
      <div className="header-actions">
        <ThemeToggle />
        <a className="nav-contact" href="#contact" aria-current={!onCase && active === 'contact' ? 'location' : undefined}>Contact <ArrowUpRight size={14} /></a>
        <button ref={toggler} type="button" className="icon-btn menu-button" aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(v => !v)}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </div>
    {open && <nav id="mobile-menu" className="mobile-menu container" aria-label="Mobile navigation">
      {links}
      <a href="#contact" onClick={close}><span className="nav-plus" aria-hidden="true">+</span>Contact</a>
    </nav>}
  </header>
}
