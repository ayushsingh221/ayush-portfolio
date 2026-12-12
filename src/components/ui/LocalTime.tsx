import { useEffect, useState } from 'react'
import { Globe2 } from 'lucide-react'

/** Live India time, e.g. "INDIA, 18:37 IST". Updates every 15 s. */
export function LocalTime({ className = 'hero-stamp' }: { className?: string }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now)
  return <p className={className}><Globe2 size={14} aria-hidden="true" /><span>India,</span><time dateTime={now.toISOString()}>{time} IST</time></p>
}
