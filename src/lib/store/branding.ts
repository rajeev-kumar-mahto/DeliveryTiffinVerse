import { create } from 'zustand'
import { appConfig } from '@/config/app'

/**
 * Branding (logo, app name, tagline) state — the uploaded logo lives here and
 * is read by the sidebar, auth header, topbar and help page, so one upload
 * applies everywhere. Stored as data in localStorage (mock mode). When a real
 * API is connected, the branding endpoint is the place for it — see README.
 */
const LOGO_KEY = 'asb_logo'
const NAME_KEY = 'asb_app_name'
const TAGLINE_KEY = 'asb_app_tagline'

function loadStored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function storeValue(key: string, value: string | null): void {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    // storage unavailable (or quota exceeded for a big image); in-memory only
  }
}

interface BrandingState {
  logoUrl: string | null
  appName: string
  tagline: string
  setLogo: (dataUrl: string | null) => void
  setAppName: (name: string) => void
  setTagline: (tagline: string) => void
}

export const useBrandingStore = create<BrandingState>()((set) => ({
  logoUrl: loadStored(LOGO_KEY),
  appName: loadStored(NAME_KEY) ?? appConfig.name,
  tagline: loadStored(TAGLINE_KEY) ?? appConfig.tagline,
  setLogo: (dataUrl) => {
    storeValue(LOGO_KEY, dataUrl)
    set({ logoUrl: dataUrl })
  },
  setAppName: (name) => {
    const clean = name.trim() || appConfig.name
    storeValue(NAME_KEY, clean === appConfig.name ? null : clean)
    set({ appName: clean })
  },
  setTagline: (tagline) => {
    const clean = tagline.trim() || appConfig.tagline
    storeValue(TAGLINE_KEY, clean === appConfig.tagline ? null : clean)
    set({ tagline: clean })
  },
}))
