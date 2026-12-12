import { useEffect, useRef, useState } from 'react'

const GLYPHS = '#{}[]<>/\\?!*+=%&@$01'

type Props = { text: string; className?: string; delay?: number; duration?: number; as?: 'span' | 'p' }

/**
 * Typewriter-style "decode": characters settle from random glyphs, left to right,
 * the first time the text scrolls into view. Screen readers get the final text only.
 * Reduced motion → plain text.
 */
export function ScrambleText({ text, className, delay = 0, duration = 900, as = 'span' }: Props) {
  const ref = useRef<HTMLElement>(null)
  const [out, setOut] = useState(text)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const run = () => {
      const start = performance.now() + delay
      const tick = (now: number) => {
        const p = Math.max(0, (now - start) / duration)
        const settled = Math.floor(p * text.length)
        let s = ''
        for (let i = 0; i < text.length; i++) {
          const c = text[i]
          s += i < settled || c === ' ' || c === '\n' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]
        }
        setOut(s)
        if (p < 1) raf = requestAnimationFrame(tick)
        else setOut(text)
      }
      raf = requestAnimationFrame(tick)
    }
    setOut(text.replace(/[^\s]/g, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]))
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run() } })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [text, delay, duration])
  const Tag = as
  return <Tag ref={ref as never} className={className}><span className="sr-only">{text}</span><span aria-hidden="true">{out}</span></Tag>
}
