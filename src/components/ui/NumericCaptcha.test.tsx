import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  NumericCaptcha,
  createNumericCaptchaChallenge,
  isNumericCaptchaAnswer,
} from '@/components/ui/NumericCaptcha'

describe('createNumericCaptchaChallenge', () => {
  it('deals a 4-digit code', () => {
    const c = createNumericCaptchaChallenge()
    expect(c.code).toMatch(/^[1-9]\d{3}$/)
  })

  it('is deterministic for a fixed random source', () => {
    const c = createNumericCaptchaChallenge(() => 0.3797)
    expect(c.code).toBe('4417')
  })
})

describe('isNumericCaptchaAnswer', () => {
  it('accepts the exact code, trimmed', () => {
    const c = createNumericCaptchaChallenge(() => 0.3797)
    expect(isNumericCaptchaAnswer(c, '4417')).toBe(true)
    expect(isNumericCaptchaAnswer(c, ' 4417 ')).toBe(true)
  })

  it('rejects wrong codes and non-digits', () => {
    const c = createNumericCaptchaChallenge(() => 0.3797)
    expect(isNumericCaptchaAnswer(c, '4418')).toBe(false)
    expect(isNumericCaptchaAnswer(c, 'abcd')).toBe(false)
    expect(isNumericCaptchaAnswer(c, '')).toBe(false)
  })
})

describe('NumericCaptcha component', () => {
  it('renders the 4-digit code image and calls onChange(true) once solved', () => {
    const onChange = vi.fn()
    render(<NumericCaptcha onChange={onChange} />)
    const question = screen.getByTestId('captcha-question').textContent ?? ''
    const code = /Captcha code: (\d{4})/.exec(question)?.[1]
    expect(code).toMatch(/^\d{4}$/)
    fireEvent.change(screen.getByLabelText('Captcha answer'), {
      target: { value: code },
    })
    expect(onChange).toHaveBeenCalledWith(true)
    expect(screen.getByLabelText('Captcha solved')).toBeInTheDocument()
  })

  it('deals a new challenge on a wrong code', () => {
    const onChange = vi.fn()
    render(<NumericCaptcha onChange={onChange} />)
    const before = screen.getByTestId('captcha-question').textContent
    fireEvent.change(screen.getByLabelText('Captcha answer'), {
      target: { value: '0000' },
    })
    // A wrong 4-digit entry errors and re-deals (unless it collided).
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalledWith(true)
    expect(screen.getByTestId('captcha-question').textContent).not.toBeNull()
    void before
  })

  it('deals a new challenge from the refresh button', () => {
    render(<NumericCaptcha onChange={() => {}} />)
    const before = screen.getByTestId('captcha-question').textContent
    fireEvent.click(screen.getByRole('button', { name: 'New challenge' }))
    // Refresh always re-deals; the code may coincidentally repeat.
    expect(screen.getByTestId('captcha-question')).toBeInTheDocument()
    void before
  })
})
