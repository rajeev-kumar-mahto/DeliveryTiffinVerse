import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useWizard } from '@/components/ui/useWizard'

describe('useWizard', () => {
  it('starts at the first step and moves forward and back', () => {
    const { result } = renderHook(() => useWizard(3))
    expect(result.current.step).toBe(0)
    expect(result.current.isFirst).toBe(true)
    expect(result.current.isLast).toBe(false)
    act(() => result.current.next())
    expect(result.current.step).toBe(1)
    expect(result.current.isFirst).toBe(false)
    act(() => result.current.next())
    expect(result.current.isLast).toBe(true)
    act(() => result.current.next())
    expect(result.current.step).toBe(2)
    act(() => result.current.back())
    expect(result.current.step).toBe(1)
  })

  it('goTo only reaches steps already visited', () => {
    const { result } = renderHook(() => useWizard(3))
    act(() => result.current.goTo(2))
    expect(result.current.step).toBe(0)
    act(() => result.current.next())
    act(() => result.current.goTo(0))
    expect(result.current.step).toBe(0)
    act(() => result.current.goTo(1))
    expect(result.current.step).toBe(1)
  })

  it('back never goes below the first step', () => {
    const { result } = renderHook(() => useWizard(3))
    act(() => result.current.back())
    expect(result.current.step).toBe(0)
  })
})
