import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { errorMessage } from '@/lib/api/client'
import { useUiStore } from '@/lib/store/ui'
import { authApi, type RegisterRole } from '@/features/auth/api'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { Field } from '@/components/ui/Modal'
import { Button } from '@/components/ui/primitives'
import { NumericCaptcha } from '@/components/ui/NumericCaptcha'
import { PasswordStrength } from '@/components/ui/inputs'
import { Stepper } from '@/components/ui/Stepper'
import { useWizard } from '@/components/ui/useWizard'
import { GithubIcon, GoogleIcon } from '@/components/ui/BrandIcons'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Enter your full name.'),
    email: z.string().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Confirm your password.'),
    role: z.enum(['admin', 'viewer']),
  })
  .refine((values) => values.password === values.confirmPassword, { message: 'Passwords do not match.', path: ['confirmPassword'] })

type RegisterValues = z.infer<typeof registerSchema>

const STEPS = [
  { id: 'account', label: 'Account' },
  { id: 'password', label: 'Password' },
  { id: 'verify', label: 'Verify' },
]

/** Fields validated before leaving each step — the last step submits. */
const STEP_FIELDS: Array<Array<'name' | 'email' | 'role' | 'password' | 'confirmPassword'>> = [
  ['name', 'email', 'role'],
  ['password', 'confirmPassword'],
  [],
]

export function RegisterPage() {
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  const [showPassword, setShowPassword] = useState(false)
  const [captchaSolved, setCaptchaSolved] = useState(false)
  const [captchaKey, setCaptchaKey] = useState(0)
  const wizard = useWizard(STEPS.length)
  const registerMutation = useMutation({ mutationFn: (values: RegisterValues) => authApi.register(values.name, values.email, values.password, values.role as RegisterRole) })
  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { name: '', email: '', password: '', confirmPassword: '', role: 'viewer' } })
  const password = watch('password') ?? ''
  const confirmPassword = watch('confirmPassword') ?? ''
  const name = watch('name') ?? ''
  const email = watch('email') ?? ''
  const role = watch('role') ?? 'viewer'

  async function advance(): Promise<void> {
    const valid = await trigger(STEP_FIELDS[wizard.step])
    if (valid) wizard.next()
  }

  function socialBlock() {
    return (
      <div>
        <div className="d-flex align-items-center gap-2 mt-3 mb-2">
          <span className="border-top flex-grow-1" />
          <span className="text-muted small">Continue with</span>
          <span className="border-top flex-grow-1" />
        </div>
        <div className="d-grid gap-2 d-sm-flex">
          <button
            type="button"
            className="btn btn-outline-secondary flex-fill d-inline-flex align-items-center justify-content-center gap-2"
            onClick={() =>
              pushToast({
                title: 'Google sign-in',
                message: 'Social sign-in is a mock — not connected.',
                variant: 'info',
              })
            }
          >
            <GoogleIcon size={18} />
            Google
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary flex-fill d-inline-flex align-items-center justify-content-center gap-2"
            onClick={() =>
              pushToast({
                title: 'GitHub sign-in',
                message: 'Social sign-in is a mock — not connected.',
                variant: 'info',
              })
            }
          >
            <GithubIcon size={18} />
            GitHub
          </button>
        </div>
      </div>
    )
  }

  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <AuthCardHeader title="Create your account" subtitle="It only takes a minute to get started." />
          <div className="mt-3">
            <Stepper steps={STEPS} current={wizard.step} variant="numbered" onStep={wizard.goTo} />
          </div>
          <form
            onSubmit={handleSubmit((values) => {
              if (!captchaSolved) return
              registerMutation.mutate(values, {
                onSuccess: ({ email }) => navigate(`/verify-otp?email=${encodeURIComponent(email)}`, { replace: true }),
                onError: (error) => {
                  setCaptchaKey((key) => key + 1)
                  setCaptchaSolved(false)
                  pushToast({ title: 'Sign up failed', message: errorMessage(error), variant: 'danger' })
                },
              })
            })}
            noValidate
          >
            {wizard.step === 0 && (
              <div data-testid="register-step-0">
                {socialBlock()}
                <div className="d-flex align-items-center gap-2 mt-3 mb-2">
                  <span className="border-top flex-grow-1" />
                  <span className="text-muted small">or sign up with email</span>
                  <span className="border-top flex-grow-1" />
                </div>
                <Field label="Full name" error={errors.name?.message} required>
                  <input type="text" className="form-control" autoComplete="name" {...register('name')} />
                </Field>
                <Field label="Email" error={errors.email?.message} required>
                  <input type="email" className="form-control" autoComplete="email" {...register('email')} />
                </Field>
                <Field label="Role" error={errors.role?.message} required>
                  <div className="d-flex gap-3">
                    <div className="form-check">
                      <input type="radio" className="form-check-input" id="role-admin" value="admin" {...register('role')} />
                      <label className="form-check-label" htmlFor="role-admin">
                        Admin
                      </label>
                    </div>
                    <div className="form-check">
                      <input type="radio" className="form-check-input" id="role-viewer" value="viewer" {...register('role')} />
                      <label className="form-check-label" htmlFor="role-viewer">
                        Viewer
                      </label>
                    </div>
                  </div>
                </Field>
                <Button type="button" className="w-100" onClick={advance} data-testid="register-next">
                  Continue
                </Button>
              </div>
            )}
            {wizard.step === 1 && (
              <div data-testid="register-step-1">
                <Field label="Password" error={errors.password?.message} required>
                  <div className="input-group">
                    <input type={showPassword ? 'text' : 'password'} className="form-control" autoComplete="new-password" {...register('password')} />
                    <button type="button" className="btn btn-outline-secondary" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((v) => !v)}>
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <PasswordStrength password={password} confirmPassword={confirmPassword} />
                </Field>
                <Field label="Confirm password" error={errors.confirmPassword?.message} required>
                  <input type={showPassword ? 'text' : 'password'} className="form-control" autoComplete="new-password" {...register('confirmPassword')} />
                </Field>
                <div className="d-flex gap-2">
                  <Button type="button" variant="secondary" className="flex-fill" onClick={wizard.back} data-testid="register-back">
                    Back
                  </Button>
                  <Button type="button" className="flex-fill" onClick={advance} data-testid="register-next">
                    Continue
                  </Button>
                </div>
              </div>
            )}
            {wizard.step === 2 && (
              <div data-testid="register-step-2">
                <dl className="mb-3 small">
                  <div className="d-flex justify-content-between gap-2">
                    <dt className="text-muted fw-normal">Name</dt>
                    <dd className="mb-1">{name || '—'}</dd>
                  </div>
                  <div className="d-flex justify-content-between gap-2">
                    <dt className="text-muted fw-normal">Email</dt>
                    <dd className="mb-1 text-break">{email || '—'}</dd>
                  </div>
                  <div className="d-flex justify-content-between gap-2">
                    <dt className="text-muted fw-normal">Role</dt>
                    <dd className="mb-0 text-capitalize">{role}</dd>
                  </div>
                </dl>
                <NumericCaptcha onChange={setCaptchaSolved} resetKey={captchaKey} />
                <div className="d-flex gap-2">
                  <Button type="button" variant="secondary" className="flex-fill" onClick={wizard.back} data-testid="register-back">
                    Back
                  </Button>
                  <Button type="submit" className="flex-fill" loading={registerMutation.isPending} disabled={!captchaSolved} data-testid="register-submit">
                    Create account
                  </Button>
                </div>
              </div>
            )}
          </form>
          <p className="text-center text-muted small mt-3 mb-0">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}
