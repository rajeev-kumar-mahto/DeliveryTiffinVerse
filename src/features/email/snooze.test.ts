import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import {
  laterToday,
  nextMondayAtNine,
  toLocalInputValue,
  tomorrowAtNine,
} from '@/features/email/EmailPage'

describe('snooze presets', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('tomorrowAtNine is tomorrow at 09:00', () => {
    // 2026-11-26 is a Thursday.
    vi.setSystemTime(new Date('2026-11-26T10:30:00'))
    const date = tomorrowAtNine()
    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(10)
    expect(date.getDate()).toBe(27)
    expect(date.getHours()).toBe(9)
    expect(date.getMinutes()).toBe(0)
    expect(date.getSeconds()).toBe(0)
  })

  it('nextMondayAtNine is the coming Monday at 09:00', () => {
    vi.setSystemTime(new Date('2026-11-26T10:30:00')) // Thursday
    const date = nextMondayAtNine()
    expect(date.getDay()).toBe(1)
    expect(date.getDate()).toBe(30)
    expect(date.getHours()).toBe(9)
    expect(date.getMinutes()).toBe(0)
  })

  it('nextMondayAtNine skips to next week when today is Monday', () => {
    vi.setSystemTime(new Date('2026-11-23T10:30:00')) // Monday
    const date = nextMondayAtNine()
    expect(date.getDay()).toBe(1)
    expect(date.getDate()).toBe(30)
    expect(date.getTime() - Date.now()).toBe(7 * 24 * 60 * 60 * 1000 - 90 * 60 * 1000)
  })

  it('nextMondayAtNine from a Sunday is tomorrow', () => {
    vi.setSystemTime(new Date('2026-11-29T10:30:00')) // Sunday
    const date = nextMondayAtNine()
    expect(date.getDay()).toBe(1)
    expect(date.getDate()).toBe(30)
  })

  it('laterToday is 18:00 today when it is still before 18:00', () => {
    vi.setSystemTime(new Date('2026-11-26T10:30:00'))
    const date = laterToday()
    expect(date.getDate()).toBe(26)
    expect(date.getHours()).toBe(18)
    expect(date.getTime()).toBeGreaterThan(Date.now())
  })

  it('laterToday rolls to tomorrow 18:00 after 18:00 has passed', () => {
    vi.setSystemTime(new Date('2026-11-26T19:30:00'))
    const date = laterToday()
    expect(date.getDate()).toBe(27)
    expect(date.getHours()).toBe(18)
    expect(date.getTime()).toBeGreaterThan(Date.now())
  })

  it('toLocalInputValue formats a datetime-local value', () => {
    expect(toLocalInputValue(new Date('2026-11-27T09:05:00'))).toBe(
      '2026-11-27T09:05',
    )
    expect(toLocalInputValue(new Date('2026-01-05T08:00:00'))).toBe(
      '2026-01-05T08:00',
    )
  })
})
