import { create } from 'zustand'

export interface NotificationItem {
  id: string
  title: string
  message: string
  at: string
  read: boolean
  tone: 'primary' | 'success' | 'warning' | 'danger'
}

interface NotificationsState {
  items: NotificationItem[]
  unreadCount: number
  markAllRead: () => void
  markRead: (id: string) => void
  dismiss: (id: string) => void
}

const seed: NotificationItem[] = [
  { id: 'n-1', title: 'New user registered', message: 'Cara Manager joined the workspace.', at: '2026-06-10T10:24:00.000Z', read: false, tone: 'primary' },
  { id: 'n-2', title: 'Export ready', message: 'users-export.xlsx finished generating.', at: '2026-06-10T09:02:00.000Z', read: false, tone: 'success' },
  { id: 'n-3', title: 'Low stock', message: 'Label Printer is low on stock — only 6 left.', at: '2026-06-09T16:40:00.000Z', read: false, tone: 'warning' },
  { id: 'n-4', title: 'Weekly report', message: 'Your weekly summary is available.', at: '2026-06-08T08:00:00.000Z', read: true, tone: 'primary' },
]

export const useNotificationsStore = create<NotificationsState>()((set, get) => ({
  items: seed,
  unreadCount: seed.filter((item) => !item.read).length,
  markAllRead: () => set((state) => ({ items: state.items.map((item) => ({ ...item, read: true })), unreadCount: 0 })),
  markRead: (id) => {
    set((state) => ({ items: state.items.map((item) => (item.id === id ? { ...item, read: true } : item)) }))
    set({ unreadCount: get().items.filter((item) => !item.read).length })
  },
  dismiss: (id) => {
    set((state) => ({ items: state.items.filter((item) => item.id !== id) }))
    set({ unreadCount: get().items.filter((item) => !item.read).length })
  },
}))
