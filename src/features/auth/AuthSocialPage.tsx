import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { LoginForm } from '@/features/auth/LoginForm'

export function AuthSocialPage() {
  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <AuthCardHeader />
          <LoginForm socialFirst />
        </div>
      </div>
    </AuthLayout>
  )
}
