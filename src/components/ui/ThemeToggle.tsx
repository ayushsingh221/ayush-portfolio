import { Moon, Sun } from 'lucide-react'
import { setTheme, useTheme } from '../../lib/theme'

export function ThemeToggle() {
  const theme = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return <button type="button" className="icon-btn theme-toggle" aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}
    onClick={() => setTheme(next)}>
    {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
  </button>
}
