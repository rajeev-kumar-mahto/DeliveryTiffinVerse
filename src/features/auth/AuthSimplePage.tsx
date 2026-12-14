import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { LoginForm } from '@/features/auth/LoginForm'

export function AuthSimplePage() {
  return (
    <AuthLayout>
      <AuthCardHeader />
      <LoginForm />
    </AuthLayout>
  )
}
