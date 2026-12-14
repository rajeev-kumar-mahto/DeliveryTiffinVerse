import { z } from 'zod'

export const userStatus = ['active', 'invited', 'suspended'] as const
export type UserStatus = (typeof userStatus)[number]

export interface User {
  id: string
  name: string
  email: string
  roles: string[]
  status: UserStatus
  createdAt: string
}

export const userSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.string().email('Enter a valid email address.'),
  roles: z.string().trim().min(1, 'Enter at least one role.'),
  status: z.enum(userStatus),
})

export type UserFormValues = z.infer<typeof userSchema>

export interface UserInput {
  name: string
  email: string
  roles: string[]
  status: UserStatus
}

export function toInput(values: UserFormValues): UserInput {
  return { name: values.name, email: values.email, roles: values.roles.split(',').map((role) => role.trim()).filter(Boolean), status: values.status }
}

export function toFormValues(user: User): UserFormValues {
  return { name: user.name, email: user.email, roles: user.roles.join(', '), status: user.status }
}
