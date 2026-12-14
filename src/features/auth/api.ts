import { isApiMode, request } from '@/lib/api/client'
import type { AuthUser } from '@/lib/store/auth'
import { mockApi } from '@/mocks/mockApi'
import { permissionsForRoles } from '@/mocks/rolesApi'
import type { ChangePasswordValues, LoginValues } from '@/features/auth/schema'

export const DEMO_OTP_CODE = '123456'

function delay(ms = 250): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function mockSession(user: AuthUser): { user: AuthUser; token: string } {
  return { user, token: `mock_${user.id}_${Date.now()}` }
}

export type RegisterRole = 'admin' | 'viewer'

export const authApi = {
  async login(values: LoginValues): Promise<{ user: AuthUser; token: string }> {
    if (!isApiMode()) return mockApi.login(values.email, values.password)
    return request('post', '/api/v1/auth/login', values)
  },
  async me(user: AuthUser): Promise<AuthUser> {
    if (!isApiMode()) return mockApi.me(user)
    return request('get', '/api/v1/auth/me')
  },
  async changePassword(values: ChangePasswordValues): Promise<void> {
    if (!isApiMode()) return mockApi.changePassword()
    await request('post', '/api/v1/auth/change-password', values)
  },
  async register(name: string, email: string, password: string, role: RegisterRole): Promise<{ email: string }> {
    if (!isApiMode()) {
      await delay()
      return { email: email.toLowerCase() }
    }
    return request('post', '/api/v1/auth/register', { name, email, password, role })
  },
  async forgotPassword(email: string): Promise<{ resetCode: string }> {
    if (!isApiMode()) {
      await delay()
      return { resetCode: DEMO_OTP_CODE }
    }
    return request('post', '/api/v1/auth/forgot-password', { email })
  },
  async resetPassword(newPassword: string): Promise<void> {
    if (!isApiMode()) {
      await delay()
      return
    }
    await request('post', '/api/v1/auth/reset-password', { password: newPassword })
  },
  async verifyOtp(code: string, email?: string): Promise<{ user: AuthUser; token: string }> {
    if (!isApiMode()) {
      await delay()
      if (code !== DEMO_OTP_CODE) throw new Error('Invalid or expired code.')
      return mockSession({
        id: `u-otp-${Date.now()}`,
        name: 'Verified User',
        email: email ?? 'user@example.com',
        roles: ['viewer'],
        activeRole: 'viewer',
        permissions: permissionsForRoles(['viewer']),
      })
    }
    return request('post', '/api/v1/auth/verify-otp', { code, email })
  },
  async resendOtp(email?: string): Promise<void> {
    if (!isApiMode()) {
      await delay()
      return
    }
    await request('post', '/api/v1/auth/verify-otp/resend', { email })
  },
  async verifyTwoFactor(code: string): Promise<{ user: AuthUser; token: string }> {
    if (!isApiMode()) {
      await delay()
      if (code !== DEMO_OTP_CODE) throw new Error('Invalid authenticator code.')
      return mockSession({
        id: 'u-1',
        name: 'Ava Admin',
        email: 'admin@example.com',
        roles: ['admin'],
        activeRole: 'admin',
        permissions: permissionsForRoles(['admin']),
      })
    }
    return request('post', '/api/v1/auth/two-factor/verify', { code })
  },
  async verifyBackupCode(code: string): Promise<{ user: AuthUser; token: string }> {
    if (!isApiMode()) {
      await delay()
      if (code.trim().length < 8) throw new Error('Enter a valid backup code.')
      return mockSession({
        id: 'u-1',
        name: 'Ava Admin',
        email: 'admin@example.com',
        roles: ['admin'],
        activeRole: 'admin',
        permissions: permissionsForRoles(['admin']),
      })
    }
    return request('post', '/api/v1/auth/two-factor/backup-code', { code })
  },
}
