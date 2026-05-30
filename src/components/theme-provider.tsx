import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import pb from '@/lib/pocketbase/client'

type Theme = 'dark' | 'light' | 'system'

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
  theme: 'system',
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'app-ui-theme',
  ...props
}: ThemeProviderProps) {
  const { user } = useAuth()

  const [theme, setTheme] = useState<Theme>(
    () => (user?.tema as Theme) || (localStorage.getItem(storageKey) as Theme) || defaultTheme,
  )

  useEffect(() => {
    if (user?.tema && user.tema !== theme) {
      setTheme(user.tema as Theme)
    }
  }, [user?.tema])

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      root.classList.add(systemTheme)
    } else {
      root.classList.add(theme)
    }
    localStorage.setItem(storageKey, theme)
  }, [theme, storageKey])

  useEffect(() => {
    const fetchSystemAppearance = async () => {
      try {
        const configs = await pb
          .collection('configuracao_sistema')
          .getFullList({ filter: 'categoria="aparencia"' })
        const root = document.documentElement
        configs.forEach((c) => {
          if (c.chave === 'cor_primaria' && c.valor) {
            const hex = c.valor.replace('#', '')
            const r = parseInt(hex.substring(0, 2), 16)
            const g = parseInt(hex.substring(2, 4), 16)
            const b = parseInt(hex.substring(4, 6), 16)
            const max = Math.max(r, g, b),
              min = Math.min(r, g, b)
            let h = 0,
              s = 0,
              l = (max + min) / 2
            if (max !== min) {
              const d = max - min
              s = l > 127.5 ? d / (510 - max - min) : d / (max + min)
              switch (max) {
                case r:
                  h = (g - b) / d + (g < b ? 6 : 0)
                  break
                case g:
                  h = (b - r) / d + 2
                  break
                case b:
                  h = (r - g) / d + 4
                  break
              }
              h /= 6
            }
            root.style.setProperty(
              '--primary',
              `${(h * 360).toFixed(1)} ${(s * 100).toFixed(1)}% ${(l / 2.55).toFixed(1)}%`,
            )
          }
          if (c.chave === 'border_radius' && c.valor) {
            root.style.setProperty('--radius', c.valor)
          }
        })
      } catch {
        /* intentionally ignored */
      }
    }
    fetchSystemAppearance()
  }, [])

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      setTheme(theme)
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  if (context === undefined) throw new Error('useTheme must be used within a ThemeProvider')
  return context
}
