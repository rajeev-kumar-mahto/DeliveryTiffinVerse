import { describe, expect, it } from 'vitest'
import { useUiStore } from '@/lib/store/ui'

describe('ui store', () => {
  it('toggles the theme', () => {
    const before = useUiStore.getState().theme
    useUiStore.getState().toggleTheme()
    expect(useUiStore.getState().theme).not.toBe(before)
    useUiStore.getState().toggleTheme()
  })
  it('adds and dismisses a toast', () => {
    useUiStore.getState().pushToast({ title: 'Hi', variant: 'info' })
    expect(useUiStore.getState().toasts).toHaveLength(1)
    const id = useUiStore.getState().toasts[0]!.id
    useUiStore.getState().dismissToast(id)
    expect(useUiStore.getState().toasts).toHaveLength(0)
  })
  it('caps the visible toast stack at five, keeping the newest', () => {
    const state = useUiStore.getState()
    for (let i = 0; i < 7; i++) {
      state.pushToast({ title: `Toast ${i}`, variant: 'info' })
    }
    const toasts = useUiStore.getState().toasts
    expect(toasts).toHaveLength(5)
    expect(toasts[0]!.title).toBe('Toast 2')
    expect(toasts[4]!.title).toBe('Toast 6')
    for (const t of toasts) useUiStore.getState().dismissToast(t.id)
  })
  it('notification sound defaults to on and persists the toggle', () => {
    expect(useUiStore.getState().notificationSound).toBe(true)
    useUiStore.getState().setNotificationSound(false)
    expect(useUiStore.getState().notificationSound).toBe(false)
    expect(localStorage.getItem('asb_notification_sound')).toBe('0')
    useUiStore.getState().setNotificationSound(true)
    expect(localStorage.getItem('asb_notification_sound')).toBe('1')
  })
})
