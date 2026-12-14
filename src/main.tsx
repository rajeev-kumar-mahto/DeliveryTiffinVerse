import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import App from '@/App'
import { queryClient } from '@/lib/api/queryClient'
import '@/lib/i18n'
import { useUiStore } from '@/lib/store/ui'
import { resolveTheme } from '@/lib/theme'
import '@tabler/core/dist/css/tabler.min.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@/styles/app.scss'
import '@/styles/themes.scss'

function ThemeSync() {
  const theme = useUiStore((state) => state.theme)
  const palette = useUiStore((state) => state.palette)
  const font = useUiStore((state) => state.font)
  const density = useUiStore((state) => state.density)
  useEffect(() => {
    const apply = () => {
      document.documentElement.setAttribute('data-bs-theme', resolveTheme(theme))
    }
    apply()
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    const el = document.documentElement
    el.dataset.palette = palette
    el.dataset.font = font
    el.dataset.density = density
  }, [palette, font, density])
  return null
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeSync />
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
