import { create } from 'zustand'
import type { Broadcast } from '@/mocks/broadcastApi'

/**
 * A broadcast the user explicitly asked to see as a full-screen alert —
 * the composer's Preview button, or "Show now" on the Broadcasts list.
 * The alert host renders this in preference to the auto-picked broadcast,
 * and closing it never marks the broadcast seen (a preview is not a
 * delivery).
 */
interface BroadcastAlertState {
  manual: Broadcast | null
  showManual: (broadcast: Broadcast) => void
  clearManual: () => void
}

export const useBroadcastAlertStore = create<BroadcastAlertState>()((set) => ({
  manual: null,
  showManual: (broadcast) => set({ manual: broadcast }),
  clearManual: () => set({ manual: null }),
}))
