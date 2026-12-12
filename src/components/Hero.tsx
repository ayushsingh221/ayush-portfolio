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
    <div className="container hero-grid">
      <div className="hero-copy">
        <m.p className="mono-tag" variants={rise} initial="hidden" animate="show" custom={0}>
          <ScrambleText text="[ BENGALURU, INDIA // OPEN TO WORK ]" duration={800} />
        </m.p>
        <m.div className="hero-greeting" variants={rise} initial="hidden" animate="show" custom={1}>
          <ScrambleText as="p" text="Hello there," delay={250} duration={500} />
          <ScrambleText as="p" text="I’m Ayush Singh Rathore, a Product Designer who turns complex workflows into intuitive digital products." delay={450} duration={1300} />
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
          <p className="hero-focus">AI products <i>/</i> Enterprise SaaS <i>/</i> Healthcare</p>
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
