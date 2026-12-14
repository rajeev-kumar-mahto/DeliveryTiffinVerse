import { appConfig } from '@/config/app'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { LoginForm } from '@/features/auth/LoginForm'
import { AuthSimplePage } from '@/features/auth/AuthSimplePage'
import { AuthSplitPage } from '@/features/auth/AuthSplitPage'
import { AuthCoverPage } from '@/features/auth/AuthCoverPage'
import { AuthSocialPage } from '@/features/auth/AuthSocialPage'
import { AuthImagePage } from '@/features/auth/AuthImagePage'
import { AuthIllustrationPage } from '@/features/auth/AuthIllustrationPage'
import { AuthAnimatedPage } from '@/features/auth/AuthAnimatedPage'
import { AuthGovPage } from '@/features/auth/AuthGovPage'

export function LoginPage() {
  switch (appConfig.authLayout) {
    case 'simple':
      return <AuthSimplePage />
    case 'split':
      return <AuthSplitPage />
    case 'cover':
      return <AuthCoverPage />
    case 'social':
      return <AuthSocialPage />
    case 'image':
      return <AuthImagePage />
    case 'illustration':
      return <AuthIllustrationPage />
    case 'animated':
      return <AuthAnimatedPage />
    case 'gov':
      return <AuthGovPage />
    case 'card':
    default:
      return (
        <AuthLayout>
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <AuthCardHeader />
              <LoginForm />
            </div>
          </div>
        </AuthLayout>
      )
  }
}
