import { useEffect, useSyncExternalStore } from 'react'

/** Tracks which [data-nav-section] is in the reading zone. Shared by the header and the avatar. */
let current = 'top'
const listeners = new Set<() => void>()

export function useSectionObserver(deps: unknown[] = []) {
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (item.isIntersecting && item.target.id !== current) {
          current = item.target.id
          listeners.forEach(fn => fn())
        }
      }
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 })
    document.querySelectorAll('[data-nav-section]').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function useActiveSection() {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => listeners.delete(fn) }, () => current, () => 'top')
}
