import { m } from 'framer-motion'
import type { Variants } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { LocalTime } from './ui/LocalTime'
import { Avatar } from './avatar/Avatar'
import { ScrambleText } from './ui/ScrambleText'

const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: .7, delay: .1 + i * .09, ease: [.22, .61, .36, 1] as const } }),
}

export function Hero({ reduced }: { reduced: boolean }) {
  return <section id="top" className="hero" data-nav-section aria-labelledby="hero-heading">
    {/* Half-court markings: centre circle, key and three-point arc. Decorative. */}
    <svg className="hero-court" viewBox="0 0 1000 600" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect x="20" y="20" width="960" height="560" />
      <line x1="500" y1="20" x2="500" y2="580" />
      <circle cx="500" cy="300" r="90" />
      <circle cx="500" cy="300" r="30" />
      <rect x="20" y="210" width="190" height="180" />
      <path d="M210 230a70 70 0 0 1 0 140" />
      <path d="M20 60h80a260 260 0 0 1 0 480H20" />
      <rect x="790" y="210" width="190" height="180" />
      <path d="M790 230a70 70 0 0 0 0 140" />
      <path d="M980 60h-80a260 260 0 0 0 0 480h80" />
    </svg>
    <div className="container hero-grid">
      <div className="hero-copy">
        <m.p className="mono-tag" variants={rise} initial="hidden" animate="show" custom={0}>
          <ScrambleText text="[ NOW SHOWING // BENGALURU, INDIA // OPEN TO WORK ]" duration={800} />
        </m.p>
        <m.div className="hero-greeting" variants={rise} initial="hidden" animate="show" custom={1}>
          <ScrambleText as="p" text="Hello there," delay={250} duration={500} />
          <ScrambleText as="p" text="I’m Ayush Singh Rathore: product designer, basketball player and film lover. I turn complex workflows into intuitive digital products." delay={450} duration={1300} />
        </m.div>
        <m.h1 id="hero-heading" className="display hero-display" variants={rise} initial="hidden" animate="show" custom={2}>
          <span className="sr-only">Ayush Singh Rathore, Product Designer — </span>
          Making complexity <em>feel</em> simple.
        </m.h1>
        <m.div className="hero-actions" variants={rise} initial="hidden" animate="show" custom={3}>
          <a href="#work" className="btn btn-primary">Explore my work <ArrowDownRight size={17} /></a>
          <a href="#contact" className="btn btn-secondary">Contact me <ArrowUpRight size={17} /></a>
        </m.div>
        <m.div className="hero-meta" variants={rise} initial="hidden" animate="show" custom={4}>
          <LocalTime />
          <p className="hero-focus">AI products <i>/</i> Enterprise SaaS <i>/</i> Healthcare <i>/</i> Travel</p>
        </m.div>
      </div>
      {/* Opacity only: a transform here would trap the docked (position: fixed) avatar inside the hero. */}
      <m.div className="hero-visual" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ duration: .9, delay: .2, ease: [.22, .61, .36, 1] }}>
        <Avatar reduced={reduced} />
      </m.div>
    </div>
  </section>
}
