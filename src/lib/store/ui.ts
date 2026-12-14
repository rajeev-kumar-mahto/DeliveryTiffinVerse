import { create } from 'zustand'
import {
  DEFAULT_DENSITY,
  DEFAULT_FONT,
  DEFAULT_PALETTE,
  DENSITIES,
  FONTS,
  PALETTES,
  resolveTheme,
  type Density,
} from '@/lib/theme'

export type ThemeMode = 'light' | 'dark' | 'auto'

export interface Toast {
  id: number
  title: string
  message?: string
  variant: 'success' | 'danger' | 'info' | 'warning'
}

interface StoredAppearance {
  theme: ThemeMode
  palette: string
  font: string
  density: Density
}

const STORAGE_KEY = 'asb_theme'

const DEFAULT_APPEARANCE: StoredAppearance = {
  theme: 'auto',
  palette: DEFAULT_PALETTE,
  font: DEFAULT_FONT,
  density: DEFAULT_DENSITY,
}

function loadAppearance(): StoredAppearance {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_APPEARANCE
    if (raw === 'light' || raw === 'dark') return { ...DEFAULT_APPEARANCE, theme: raw }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_APPEARANCE
    const p = parsed as Partial<StoredAppearance>
    return {
      theme: p.theme === 'light' || p.theme === 'dark' || p.theme === 'auto' ? p.theme : DEFAULT_APPEARANCE.theme,
      palette: typeof p.palette === 'string' && PALETTES.some((x) => x.id === p.palette) ? p.palette : DEFAULT_APPEARANCE.palette,
      font: typeof p.font === 'string' && FONTS.some((x) => x.id === p.font) ? p.font : DEFAULT_APPEARANCE.font,
      density: p.density === DENSITIES[0]!.id || p.density === DENSITIES[1]!.id ? p.density : DEFAULT_APPEARANCE.density,
    }
  } catch {
    return DEFAULT_APPEARANCE
  }
}

function saveAppearance(appearance: StoredAppearance): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appearance))
  } catch {
    // storage unavailable; appearance still applies for this session
  }
}

interface UiState {
  theme: ThemeMode
  palette: string
  font: string
  density: Density
  sidebarCollapsed: boolean
  sidebarOpenMobile: boolean
  /** True while a form modal has unsaved changes — sign-out asks first. */
  formDirty: boolean
  toasts: Toast[]
  /** Notification sound on/off (persisted; default on). */
  notificationSound: boolean
  setNotificationSound: (on: boolean) => void
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  setPalette: (palette: string) => void
  setFont: (font: string) => void
  setDensity: (density: Density) => void
  toggleSidebar: () => void
  setSidebarOpenMobile: (open: boolean) => void
  setFormDirty: (dirty: boolean) => void
  pushToast: (toast: Omit<Toast, 'id'>) => void
  dismissToast: (id: number) => void
}

const SIDEBAR_KEY = 'asb_sidebar_collapsed'
const SOUND_KEY = 'asb_notification_sound'
export const MAX_VISIBLE_TOASTS = 5

function loadNotificationSound(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_KEY)
    return raw === null ? true : raw === '1'
  } catch {
    return true
  }
}

function saveNotificationSound(on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, on ? '1' : '0')
  } catch {
    // storage unavailable; setting still applies for this session
  }
}

function loadSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === '1'
  } catch {
    return false
  }
}

function saveSidebarCollapsed(collapsed: boolean): void {
  try {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0')
  } catch {
    // storage unavailable; collapse still applies for this session
  }
}

let toastId = 0

export const useUiStore = create<UiState>()((set, get) => {
  const initial = loadAppearance()
  const persist = () => {
    const state = get()
    saveAppearance({ theme: state.theme, palette: state.palette, font: state.font, density: state.density })
  }
  return {
    theme: initial.theme,
    palette: initial.palette,
    font: initial.font,
    density: initial.density,
    sidebarCollapsed: loadSidebarCollapsed(),
    sidebarOpenMobile: false,
    formDirty: false,
    toasts: [],
    notificationSound: loadNotificationSound(),
    setNotificationSound: (on) => {
      saveNotificationSound(on)
      set({ notificationSound: on })
    },
    setTheme: (theme) => {
      set({ theme })
      persist()
    },
    toggleTheme: () => {
      get().setTheme(resolveTheme(get().theme) === 'light' ? 'dark' : 'light')
    },
    setPalette: (palette) => {
      if (!PALETTES.some((x) => x.id === palette)) return
      set({ palette })
      persist()
    },
    setFont: (font) => {
      if (!FONTS.some((x) => x.id === font)) return
      set({ font })
      persist()
    },
    setDensity: (density) => {
      set({ density })
      persist()
    },
    toggleSidebar: () =>
      set((state) => {
        const next = !state.sidebarCollapsed
        saveSidebarCollapsed(next)
        return { sidebarCollapsed: next }
      }),
    setSidebarOpenMobile: (open) => set({ sidebarOpenMobile: open }),
    setFormDirty: (dirty) => set({ formDirty: dirty }),
    pushToast: (toast) => {
      const id = ++toastId
      // Cap the visible stack: newest on top, oldest dismissed past the cap.
      set((state) => ({
        toasts: [...state.toasts, { ...toast, id }].slice(-MAX_VISIBLE_TOASTS),
      }))
      window.setTimeout(() => get().dismissToast(id), 4500)
    },
    dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  }
})
