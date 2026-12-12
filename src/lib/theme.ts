import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'asr-theme'
const listeners = new Set<() => void>()

function read(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

/** Applies a theme, remembers it for this visitor and notifies subscribers (e.g. the 3D avatar). */
export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#141311' : '#F6F4EF')
  try { localStorage.setItem(KEY, theme) } catch { /* Preference only lasts this visit. */ }
  listeners.forEach(fn => fn())
}

export function useTheme(): Theme {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => listeners.delete(fn) }, read, () => 'light')
}
