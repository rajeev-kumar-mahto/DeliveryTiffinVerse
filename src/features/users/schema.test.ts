import { describe, expect, it } from 'vitest'
import { userSchema } from '@/features/users/types'
import { productSchema } from '@/features/products/types'
import { loginSchema } from '@/features/auth/schema'

describe('userSchema', () => {
  it('accepts a valid user', () => {
    expect(userSchema.safeParse({ name: 'Ava', email: 'ava@example.com', roles: 'admin', status: 'active' }).success).toBe(true)
  })
  it('rejects a bad email', () => {
    expect(userSchema.safeParse({ name: 'Ava', email: 'not-an-email', roles: 'admin', status: 'active' }).success).toBe(false)
  })
})

describe('productSchema', () => {
  it('rejects a negative price', () => {
    expect(productSchema.safeParse({ name: 'Mouse', sku: 'M-1', price: -1, stock: 1, category: 'Accessories', status: 'active' }).success).toBe(false)
  })
})

describe('loginSchema', () => {
  it('requires a password', () => {
    expect(loginSchema.safeParse({ email: 'a@example.com', password: '' }).success).toBe(false)
  })
})
