import { create } from 'zustand'

/** App preferences — notification + security settings. Persisted in localStorage; applied wherever they are read. */
export interface Preferences {
  emailDigest: boolean
  broadcastAlerts: boolean
  lowStockAlerts: boolean
  sessionTimeoutMinutes: number
  twoFactorEnabled: boolean
}

const STORAGE_KEY = 'asb_prefs_v1'

const DEFAULTS: Preferences = {
  emailDigest: true,
  broadcastAlerts: true,
  lowStockAlerts: true,
  sessionTimeoutMinutes: 30,
  twoFactorEnabled: false,
}

function load(): Preferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Preferences>) }
  } catch {
    return DEFAULTS
  }
}

interface PreferencesState extends Preferences {
  set: (patch: Partial<Preferences>) => void
}

export const usePreferencesStore = create<PreferencesState>()((set) => ({
  ...load(),
  set: (patch) =>
    set((state) => {
      const next = { ...state, ...patch }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ emailDigest: next.emailDigest, broadcastAlerts: next.broadcastAlerts, lowStockAlerts: next.lowStockAlerts, sessionTimeoutMinutes: next.sessionTimeoutMinutes, twoFactorEnabled: next.twoFactorEnabled }))
      } catch {
        // ignore
      }
      return next
    }),
}))
