import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle2, Eye, EyeOff } from 'lucide-react'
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
import { PasswordStrength } from '@/components/ui/inputs'

const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, { message: 'Passwords do not match.', path: ['confirmPassword'] })

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>

export function ResetPasswordPage() {
  const pushToast = useUiStore((state) => state.pushToast)
  const [showPassword, setShowPassword] = useState(false)
  const [done, setDone] = useState(false)
  const [captchaSolved, setCaptchaSolved] = useState(false)
  const [captchaKey, setCaptchaKey] = useState(0)
  const resetMutation = useMutation({ mutationFn: (values: ResetPasswordValues) => authApi.resetPassword(values.newPassword) })
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { newPassword: '', confirmPassword: '' } })
  const newPassword = watch('newPassword') ?? ''
  const confirmPassword = watch('confirmPassword') ?? ''

  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <AuthCardHeader title="Reset password" subtitle="Choose a new password for your account." />
          {done ? (
            <div>
              <div className="alert alert-success d-flex gap-2" role="alert">
                <CheckCircle2 size={20} className="flex-shrink-0 mt-1" />
                <span>Your password has been reset. You can now sign in with your new password.</span>
              </div>
              <Link to="/login" className="btn btn-primary w-100">
                Back to sign in
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit((values) => {
                if (!captchaSolved) return
                resetMutation.mutate(values, {
                  onSuccess: () => setDone(true),
                  onError: (error) => {
                    setCaptchaKey((key) => key + 1)
                    setCaptchaSolved(false)
                    pushToast({ title: 'Could not reset password', message: errorMessage(error), variant: 'danger' })
                  },
                })
              })}
              noValidate
            >
              <Field label="New password" error={errors.newPassword?.message} required>
                <div className="input-group">
                  <input type={showPassword ? 'text' : 'password'} className="form-control" autoComplete="new-password" {...register('newPassword')} />
                  <button type="button" className="btn btn-outline-secondary" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((v) => !v)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <PasswordStrength password={newPassword} confirmPassword={confirmPassword} />
              </Field>
              <Field label="Confirm new password" error={errors.confirmPassword?.message} required>
                <input type={showPassword ? 'text' : 'password'} className="form-control" autoComplete="new-password" {...register('confirmPassword')} />
              </Field>
              <NumericCaptcha onChange={setCaptchaSolved} resetKey={captchaKey} />
              <Button type="submit" className="w-100" loading={resetMutation.isPending} disabled={!captchaSolved}>
                Reset password
              </Button>
              <p className="text-center text-muted small mt-3 mb-0">
                <Link to="/login">Back to sign in</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </AuthLayout>
  )
}
