import { afterEach, describe, expect, it } from 'vitest'
import {
  broadcastSeenState,
  clearBroadcastSeen,
  isBroadcastTargeted,
  markBroadcastMuted,
  markBroadcastSeen,
  nextUnseenBroadcast,
} from '@/lib/broadcastDisplay'
import type { Broadcast } from '@/mocks/broadcastApi'

const SEEN_KEY = 'asb_broadcast_seen_v1'

function broadcast(overrides: Partial<Broadcast> = {}): Broadcast {
  return {
    id: 'b-x',
    title: 'Test',
    message: '<p>Hi</p>',
    audienceKind: 'all',
    audienceLabel: 'All users',
    roles: [],
    userIds: ['u-1', 'u-2'],
    channels: ['database'],
    templateId: null,
    status: 'SENT',
    sentAt: '2026-06-08T09:00:00.000Z',
    display: 'fullscreen',
    tone: 'info',
    ...overrides,
  }
}

afterEach(() => {
  localStorage.removeItem(SEEN_KEY)
})

describe('isBroadcastTargeted', () => {
  it('targets users in the audience list only', () => {
    const b = broadcast()
    expect(isBroadcastTargeted(b, 'u-1')).toBe(true)
    expect(isBroadcastTargeted(b, 'u-9')).toBe(false)
  })
})

describe('seen / muted state', () => {
  it('starts unseen, then seen, then muted wins over seen', () => {
    expect(broadcastSeenState('b-x')).toBeNull()
    markBroadcastSeen('b-x')
    expect(broadcastSeenState('b-x')).toBe('seen')
    markBroadcastMuted('b-x')
    expect(broadcastSeenState('b-x')).toBe('muted')
    // Seen never downgrades a mute.
    markBroadcastSeen('b-x')
    expect(broadcastSeenState('b-x')).toBe('muted')
  })

  it('clear removes the entry so the broadcast can show again', () => {
    markBroadcastMuted('b-x')
    clearBroadcastSeen('b-x')
    expect(broadcastSeenState('b-x')).toBeNull()
  })
})

describe('nextUnseenBroadcast', () => {
  it('picks the newest SENT targeted unseen broadcast in the mode', () => {
    const rows = [
      broadcast({ id: 'b-old', sentAt: '2026-06-01T09:00:00.000Z' }),
      broadcast({ id: 'b-new', sentAt: '2026-06-09T09:00:00.000Z' }),
      broadcast({ id: 'b-banner', display: 'banner' }),
      broadcast({ id: 'b-queued', status: 'QUEUED' }),
      broadcast({ id: 'b-other', userIds: ['u-9'] }),
    ]
    expect(nextUnseenBroadcast(rows, 'u-1', 'fullscreen')?.id).toBe('b-new')
    expect(nextUnseenBroadcast(rows, 'u-1', 'banner')?.id).toBe('b-banner')
    expect(nextUnseenBroadcast(rows, 'u-1', 'toast')).toBeNull()
  })

  it('skips seen and muted broadcasts', () => {
    const rows = [
      broadcast({ id: 'b-new', sentAt: '2026-06-09T09:00:00.000Z' }),
      broadcast({ id: 'b-old', sentAt: '2026-06-01T09:00:00.000Z' }),
    ]
    markBroadcastSeen('b-new')
    expect(nextUnseenBroadcast(rows, 'u-1', 'fullscreen')?.id).toBe('b-old')
    markBroadcastMuted('b-old')
    expect(nextUnseenBroadcast(rows, 'u-1', 'fullscreen')).toBeNull()
  })

  it('returns null when nothing targets the user', () => {
    expect(
      nextUnseenBroadcast([broadcast()], 'u-9', 'fullscreen'),
    ).toBeNull()
  })
})
