import { m } from 'framer-motion'
import type { ReactNode } from 'react'

type Props = { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'article' | 'section' }

/** Gentle fade + slide-up the first time an element enters the viewport. Reduced motion → fade only (MotionConfig). */
export function Reveal({ children, delay = 0, className, as = 'div' }: Props) {
  const Tag = m[as]
  return <Tag className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    transition={{ duration: .55, delay, ease: [.22, .61, .36, 1] }}>
    {children}
  </Tag>
}
