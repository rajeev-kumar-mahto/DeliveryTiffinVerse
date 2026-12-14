import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { errorMessage } from '@/lib/api/client'
import { useUiStore } from '@/lib/store/ui'
import { authApi } from '@/features/auth/api'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { Field } from '@/components/ui/Modal'
import { Button } from '@/components/ui/primitives'
import { NumericCaptcha } from '@/components/ui/NumericCaptcha'

const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
})

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

export function ForgotPasswordPage() {
  const pushToast = useUiStore((state) => state.pushToast)
  const [sent, setSent] = useState<{ email: string; resetCode: string } | null>(null)
  const [captchaSolved, setCaptchaSolved] = useState(false)
  const [captchaKey, setCaptchaKey] = useState(0)
  const forgotMutation = useMutation({ mutationFn: (values: ForgotPasswordValues) => authApi.forgotPassword(values.email) })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } })

  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <AuthCardHeader title="Forgot password" subtitle="We'll send a reset link to your email." />
          {sent ? (
            <div>
              <div className="alert alert-success d-flex gap-2" role="alert">
                <MailCheck size={20} className="flex-shrink-0 mt-1" />
                <span>
                  Reset link sent to <strong>{sent.email}</strong>. Check your inbox to continue.
                </span>
              </div>
              <div className="alert alert-info small mb-3">
                Demo reset code: <code>{sent.resetCode}</code>
              </div>
              <Link to={`/reset-password?email=${encodeURIComponent(sent.email)}`} className="btn btn-primary w-100">
                Continue to reset password
              </Link>
              <p className="text-center text-muted small mt-3 mb-0">
                <Link to="/login">Back to sign in</Link>
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit((values) => {
                if (!captchaSolved) return
                forgotMutation.mutate(values, {
                  onSuccess: ({ resetCode }) => setSent({ email: values.email, resetCode }),
                  onError: (error) => {
                    setCaptchaKey((key) => key + 1)
                    setCaptchaSolved(false)
                    pushToast({ title: 'Could not send reset link', message: errorMessage(error), variant: 'danger' })
                  },
                })
              })}
              noValidate
            >
              <Field label="Email" error={errors.email?.message} required>
                <input type="email" className="form-control" autoComplete="email" {...register('email')} />
              </Field>
              <NumericCaptcha onChange={setCaptchaSolved} resetKey={captchaKey} />
              <Button type="submit" className="w-100" loading={forgotMutation.isPending} disabled={!captchaSolved}>
                Send reset link
              </Button>
              <p className="text-center text-muted small mt-3 mb-0">
                Remembered it? <Link to="/login">Back to sign in</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </AuthLayout>
  )
}
