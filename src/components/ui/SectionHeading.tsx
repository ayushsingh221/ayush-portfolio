import type { ReactNode } from 'react'
import { Reveal } from './Reveal'
import { ScrambleText } from './ScrambleText'

type Props = { id: string; index?: string; eyebrow: string; title: ReactNode; intro?: ReactNode; aside?: ReactNode }

/** Editorial section header: a numbered mono label that decodes on view, a large title, and an optional intro. */
export function SectionHeading({ id, index, eyebrow, title, intro, aside }: Props) {
  return <Reveal className="section-heading">
    <p className="mono-label section-label"><ScrambleText text={(index ? `(${index}) — ` : '') + eyebrow.toUpperCase()} /></p>
    <div className="section-heading-main">
      <h2 id={id} className="h2 section-title">{title}</h2>
      {(intro || aside) && <div className="section-heading-side">
        {intro && <p className="section-intro">{intro}</p>}
        {aside}
      </div>}
    </div>
  </Reveal>
}
