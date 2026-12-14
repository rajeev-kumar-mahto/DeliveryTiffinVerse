import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm, type UseFormRegisterReturn } from 'react-hook-form'
import { useUiStore } from '@/lib/store/ui'
import { PasswordStrength } from '@/components/ui/inputs'
import {
  buildZodSchema,
  defaultValuesFor,
  formatFormValue,
  type FormFieldSchema,
  type FormSchema,
  type FormValue,
  type FormValues,
} from '@/features/form-builder/schema'

function fieldId(field: FormFieldSchema): string {
  return `fb-${field.name}`
}

function Label({ field }: { field: FormFieldSchema }) {
  // The asterisk sits outside the <label> so the label's accessible name is
  // exactly the field label (getByLabelText('Full name') must match).
  return (
    <span className="d-block mb-1">
      <label className="form-label mb-0" htmlFor={fieldId(field)}>
        {field.label}
      </label>
      {field.required && (
        <span className="text-danger ms-1" aria-hidden="true">
          *
        </span>
      )}
    </span>
  )
}

function HelpText({ field }: { field: FormFieldSchema }) {
  if (!field.helpText) return null
  return <div className="form-text">{field.helpText}</div>
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div className="invalid-feedback d-block" role="alert">
      {message}
    </div>
  )
}

/** Password field with show/hide toggle and the shared strength meter. */
function PasswordField({
  field,
  error,
  registerProps,
  value,
}: {
  field: FormFieldSchema
  error?: string
  registerProps: UseFormRegisterReturn
  value: string
}) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="mb-3">
      <Label field={field} />
      <div className="input-group">
        <input
          type={visible ? 'text' : 'password'}
          id={fieldId(field)}
          className={`form-control${error ? ' is-invalid' : ''}`}
          placeholder={field.placeholder}
          autoComplete="new-password"
          aria-describedby={field.helpText ? `${fieldId(field)}-help` : undefined}
          {...registerProps}
        />
        <button
          type="button"
          className="btn btn-outline-secondary"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      <PasswordStrength password={value} />
      <HelpText field={field} />
      <FieldError message={error} />
    </div>
  )
}

export function FormBuilder({ schema, onSubmit }: { schema: FormSchema; onSubmit?: (values: FormValues) => void }) {
  const pushToast = useUiStore((state) => state.pushToast)
  const [submitted, setSubmitted] = useState<FormValues | null>(null)

  const resolver = useMemo(() => zodResolver(buildZodSchema(schema)), [schema])
  const defaults = useMemo(() => defaultValuesFor(schema), [schema])
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<Record<string, FormValue>>({ resolver, defaultValues: defaults })

  // A new schema (switcher or a valid JSON edit) resets the form and clears
  // the previous submission summary.
  useEffect(() => {
    reset(defaultValuesFor(schema))
    setSubmitted(null)
  }, [schema, reset])

  const errorFor = (name: string): string | undefined => {
    const message = errors[name]?.message
    return typeof message === 'string' ? message : undefined
  }

  const submit = (values: FormValues) => {
    setSubmitted(values)
    pushToast({
      title: `${schema.title ?? 'Form'} submitted`,
      message: 'Your responses were saved.',
      variant: 'success',
    })
    onSubmit?.(values)
  }

  return (
    <div>
      <form onSubmit={handleSubmit(submit)} noValidate>
        {schema.fields.map((field) => {
          const error = errorFor(field.name)
          const id = fieldId(field)
          switch (field.type) {
            case 'textarea':
              return (
                <div className="mb-3" key={field.name}>
                  <Label field={field} />
                  <textarea
                    id={id}
                    rows={3}
                    className={`form-control${error ? ' is-invalid' : ''}`}
                    placeholder={field.placeholder}
                    aria-describedby={field.helpText ? `${id}-help` : undefined}
                    {...register(field.name)}
                  />
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
            case 'select':
              return (
                <div className="mb-3" key={field.name}>
                  <Label field={field} />
                  <select id={id} className={`form-select${error ? ' is-invalid' : ''}`} {...register(field.name)}>
                    <option value="">{field.placeholder ?? `Select ${field.label.toLowerCase()}`}</option>
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
            case 'multi-select':
              return (
                <div className="mb-3" key={field.name}>
                  <span className="form-label d-block" id={`${id}-label`}>
                    {field.label}
                    {field.required && <span className="text-danger ms-1" aria-hidden="true">*</span>}
                  </span>
                  <Controller
                    name={field.name}
                    control={control}
                    render={({ field: ctrl }) => {
                      const selected = Array.isArray(ctrl.value) ? ctrl.value : []
                      const toggle = (value: string) =>
                        ctrl.onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value])
                      return (
                        <div role="group" aria-labelledby={`${id}-label`}>
                          {field.options?.map((option) => (
                            <div className="form-check" key={option.value}>
                              <input
                                type="checkbox"
                                className="form-check-input"
                                id={`${id}-${option.value}`}
                                checked={selected.includes(option.value)}
                                onChange={() => toggle(option.value)}
                              />
                              <label className="form-check-label" htmlFor={`${id}-${option.value}`}>
                                {option.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      )
                    }}
                  />
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
            case 'checkbox':
              return (
                <div className="mb-3" key={field.name}>
                  <div className="form-check">
                    <input type="checkbox" id={id} className={`form-check-input${error ? ' is-invalid' : ''}`} {...register(field.name)} />
                    <label className="form-check-label" htmlFor={id}>
                      {field.label}
                    </label>
                    {field.required && (
                      <span className="text-danger ms-1" aria-hidden="true">
                        *
                      </span>
                    )}
                  </div>
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
            case 'radio':
              return (
                <div className="mb-3" key={field.name}>
                  <span className="form-label d-block" id={`${id}-label`}>
                    {field.label}
                    {field.required && <span className="text-danger ms-1" aria-hidden="true">*</span>}
                  </span>
                  <div className="d-flex flex-wrap gap-3" role="radiogroup" aria-labelledby={`${id}-label`}>
                    {field.options?.map((option) => (
                      <div className="form-check" key={option.value}>
                        <input
                          type="radio"
                          className={`form-check-input${error ? ' is-invalid' : ''}`}
                          id={`${id}-${option.value}`}
                          value={option.value}
                          {...register(field.name)}
                        />
                        <label className="form-check-label" htmlFor={`${id}-${option.value}`}>
                          {option.label}
                        </label>
                      </div>
                    ))}
                  </div>
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
            case 'number':
              return (
                <div className="mb-3" key={field.name}>
                  <Label field={field} />
                  <input
                    type="number"
                    id={id}
                    step="any"
                    min={field.min}
                    max={field.max}
                    className={`form-control${error ? ' is-invalid' : ''}`}
                    placeholder={field.placeholder}
                    {...register(field.name)}
                  />
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
            case 'date':
              return (
                <div className="mb-3" key={field.name}>
                  <Label field={field} />
                  <input type="date" id={id} className={`form-control${error ? ' is-invalid' : ''}`} {...register(field.name)} />
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
            case 'password': {
              const value = watch(field.name)
              return (
                <PasswordField
                  key={field.name}
                  field={field}
                  error={error}
                  registerProps={register(field.name)}
                  value={typeof value === 'string' ? value : ''}
                />
              )
            }
            case 'email':
              return (
                <div className="mb-3" key={field.name}>
                  <Label field={field} />
                  <input
                    type="email"
                    id={id}
                    className={`form-control${error ? ' is-invalid' : ''}`}
                    placeholder={field.placeholder}
                    autoComplete="email"
                    {...register(field.name)}
                  />
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
            default:
              return (
                <div className="mb-3" key={field.name}>
                  <Label field={field} />
                  <input
                    type="text"
                    id={id}
                    className={`form-control${error ? ' is-invalid' : ''}`}
                    placeholder={field.placeholder}
                    {...register(field.name)}
                  />
                  <HelpText field={field} />
                  <FieldError message={error} />
                </div>
              )
          }
        })}
        <div className="d-flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary">
            {schema.submitLabel ?? 'Submit'}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              reset(defaultValuesFor(schema))
              setSubmitted(null)
            }}
          >
            Clear
          </button>
        </div>
      </form>

      {submitted && (
        <div className="card mt-4" aria-live="polite">
          <div className="card-header">
            <h2 className="card-title mb-0 h6">Submitted values</h2>
          </div>
          <div className="card-body p-0">
            <dl className="row mb-0 px-3 py-2">
              {schema.fields.map((field) => (
                <div key={field.name} className="col-12 d-flex gap-2 py-1 border-bottom">
                  <dt className="mb-0 flex-shrink-0" style={{ minWidth: 140 }}>
                    {field.label}
                  </dt>
                  <dd className="mb-0 text-break">{formatFormValue(submitted[field.name])}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  )
}
