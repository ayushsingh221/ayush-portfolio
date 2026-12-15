import { useRef } from 'react'
import { m, useScroll, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { profile } from '../data/profile'
import { ScrambleText } from './ui/ScrambleText'

const statement = 'I design calm, intuitive products that make complex work in AI, enterprise software and healthcare feel simple to the people who use them every day.'
const emphasis = new Set(['calm,', 'intuitive', 'simple'])

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [.16, 1])
  return <><m.span style={{ opacity }} className={emphasis.has(word) ? 'statement-em' : undefined}>{word}</m.span>{' '}</>
}

/** Value statement after the hero: the words fill in as the reader scrolls through it. */
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const words = statement.split(' ')
  return <section className="statement" aria-label="What I do">
    <div className="container statement-grid">
      <p className="mono-label"><ScrambleText text="[ 00 ] — TIP-OFF" /></p>
      <p ref={ref} className="statement-text">
        <span className="sr-only">{statement}</span>
        <span aria-hidden="true">{words.map((w, i) =>
          <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />)}</span>
      </p>
    </div>
  </section>
}

const focus = ['Product strategy', 'UX research', 'Interaction design', 'Design systems', 'AI product design', 'Prototyping', 'Court vision', 'Story first']

/** "Available for collaboration" band with a slow marquee of focus areas. */
export function Availability() {
  const row = <>{focus.map(f => <span key={f}>{f}<i aria-hidden="true">✦</i></span>)}</>
  return <section className="availability" aria-labelledby="availability-title">
    <div className="marquee" aria-hidden="true"><div className="marquee-track">{row}{row}</div></div>
    <div className="container availability-inner">
      <p className="mono-label"><span className="status-dot" aria-hidden="true" /><ScrambleText text="AVAILABLE FOR COLLABORATION // READY TO CHECK IN" /></p>
      <h2 id="availability-title" className="availability-title">Need a teammate for a product that feels <em>too complex?</em></h2>
      <a className="availability-mail" href={'mailto:' + profile.email}>{profile.email}<ArrowUpRight size={20} aria-hidden="true" /></a>
    </div>
  </section>
}
