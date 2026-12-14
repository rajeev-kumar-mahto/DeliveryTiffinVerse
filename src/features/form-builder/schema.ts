import { z } from 'zod'

/** Field types the form renderer supports. */
export const FORM_FIELD_TYPES = [
  'text',
  'email',
  'number',
  'select',
  'multi-select',
  'checkbox',
  'radio',
  'date',
  'textarea',
  'password',
] as const

export type FormFieldType = (typeof FORM_FIELD_TYPES)[number]

export interface FormFieldOption {
  value: string
  label: string
}

export interface FormFieldSchema {
  /** Unique key for the field; also the submitted value key. */
  name: string
  type: FormFieldType
  label: string
  required?: boolean
  placeholder?: string
  /** Options for select, multi-select and radio fields. */
  options?: FormFieldOption[]
  /**
   * Number fields: numeric bounds. Text-like fields (text, email, textarea,
   * password): character-length bounds. `minLength`/`maxLength` are aliases
   * for the length case and win when both are given.
   */
  min?: number
  max?: number
  minLength?: number
  maxLength?: number
  /** Regex (as a string) the value must match, for text-like fields. */
  pattern?: string
  patternMessage?: string
  /** Small explanatory text shown under the field. */
  helpText?: string
}

export interface FormSchema {
  title?: string
  description?: string
  submitLabel?: string
  fields: FormFieldSchema[]
}

/** A single submitted value: scalar, multi-select list, or checkbox boolean. */
export type FormValue = string | number | boolean | string[] | undefined

export type FormValues = Record<string, FormValue>

const OPTION_TYPES: FormFieldType[] = ['select', 'multi-select', 'radio']

const formFieldSchema = z
  .object({
    name: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'Field name must start with a letter and contain only letters, numbers and underscores.'),
    type: z.enum(FORM_FIELD_TYPES),
    label: z.string().min(1, 'Each field needs a label.'),
    required: z.boolean().optional(),
    placeholder: z.string().optional(),
    options: z
      .array(z.object({ value: z.string().min(1, 'Option value cannot be empty.'), label: z.string().min(1, 'Option label cannot be empty.') }))
      .optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    minLength: z.number().int().min(0).optional(),
    maxLength: z.number().int().min(0).optional(),
    pattern: z
      .string()
      .optional()
      .refine((pattern) => {
        if (!pattern) return true
        try {
          new RegExp(pattern)
          return true
        } catch {
          return false
        }
      }, 'Pattern is not a valid regular expression.'),
    patternMessage: z.string().optional(),
    helpText: z.string().optional(),
  })
  .superRefine((field, ctx) => {
    if (OPTION_TYPES.includes(field.type) && (!field.options || field.options.length === 0)) {
      ctx.addIssue({ code: 'custom', message: `Field "${field.label}" is a ${field.type} field and needs at least one option.`, path: ['options'] })
    }
    if (field.min !== undefined && field.max !== undefined && field.min > field.max) {
      ctx.addIssue({ code: 'custom', message: `Field "${field.label}": min cannot be greater than max.`, path: ['min'] })
    }
    if (field.minLength !== undefined && field.maxLength !== undefined && field.minLength > field.maxLength) {
      ctx.addIssue({ code: 'custom', message: `Field "${field.label}": minLength cannot be greater than maxLength.`, path: ['minLength'] })
    }
  })

/** Validates a parsed JSON value as a form schema. */
export const formSchemaSchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    submitLabel: z.string().optional(),
    fields: z.array(formFieldSchema).min(1, 'A form needs at least one field.'),
  })
  .superRefine((schema, ctx) => {
    const seen = new Set<string>()
    for (const field of schema.fields) {
      if (seen.has(field.name)) {
        ctx.addIssue({ code: 'custom', message: `Duplicate field name "${field.name}". Field names must be unique.`, path: ['fields'] })
      }
      seen.add(field.name)
    }
  })

export type ParseSchemaResult = { ok: true; schema: FormSchema } | { ok: false; error: string }

/** Parse JSON text into a form schema. Never throws. */
export function parseSchemaJson(text: string): ParseSchemaResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    return { ok: false, error: `Invalid JSON: ${error instanceof Error ? error.message : 'could not parse the schema.'}` }
  }
  const result = formSchemaSchema.safeParse(parsed)
  if (!result.success) {
    const first = result.error.issues.slice(0, 3).map((issue) => issue.message)
    return { ok: false, error: `Invalid schema: ${first.join(' ')}` }
  }
  return { ok: true, schema: result.data }
}

function requiredMessage(label: string): string {
  return `${label} is required.`
}

function buildFieldSchema(field: FormFieldSchema): z.ZodType<FormValue> {
  const label = field.label
  const minLength = field.minLength ?? (field.type === 'number' ? undefined : field.min)
  const maxLength = field.maxLength ?? (field.type === 'number' ? undefined : field.max)

  switch (field.type) {
    case 'number': {
      let numeric = z.number()
      if (field.min !== undefined) numeric = numeric.min(field.min, `${label} must be at least ${field.min}.`)
      if (field.max !== undefined) numeric = numeric.max(field.max, `${label} must be at most ${field.max}.`)
      // Empty input means "no value": preprocess turns '' into undefined so an
      // optional number passes and a required one fails with a clear message.
      const coerced = z.preprocess(
        (value) => (value === '' || value === null || value === undefined ? undefined : Number(value)),
        numeric.optional(),
      )
      const withChecks = coerced.refine((value) => value === undefined || !Number.isNaN(value), `${label} must be a number.`)
      if (!field.required) return withChecks as unknown as z.ZodType<FormValue>
      return withChecks.refine((value) => value !== undefined, requiredMessage(label)) as unknown as z.ZodType<FormValue>
    }
    case 'multi-select': {
      const list = z.array(z.string())
      if (!field.required) return list as unknown as z.ZodType<FormValue>
      return list.min(1, `Choose at least one ${label.toLowerCase()}.`) as unknown as z.ZodType<FormValue>
    }
    case 'checkbox': {
      if (!field.required) return z.boolean() as unknown as z.ZodType<FormValue>
      return z.boolean().refine((value) => value === true, `Please confirm: ${label}.`) as unknown as z.ZodType<FormValue>
    }
    default: {
      let text = z.string()
      if (field.required) text = text.min(1, requiredMessage(label))
      if (minLength !== undefined) text = text.min(minLength, `${label} must be at least ${minLength} characters.`)
      if (maxLength !== undefined) text = text.max(maxLength, `${label} must be at most ${maxLength} characters.`)
      if (field.pattern) {
        try {
          text = text.regex(new RegExp(field.pattern), field.patternMessage ?? `${label} is not in the expected format.`)
        } catch {
          // Invalid patterns are rejected by formSchemaSchema; ignore here so
          // a hand-built schema never crashes the renderer.
        }
      }
      if (field.type === 'email') {
        return text.refine((value) => value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Enter a valid email address.') as unknown as z.ZodType<FormValue>
      }
      return text as unknown as z.ZodType<FormValue>
    }
  }
}

/** Build a Zod object schema from a form schema, for react-hook-form. */
export function buildZodSchema(schema: FormSchema): z.ZodType<FormValues, FormValues> {
  const shape: Record<string, z.ZodType<FormValue>> = {}
  for (const field of schema.fields) shape[field.name] = buildFieldSchema(field)
  return z.object(shape) as unknown as z.ZodType<FormValues, FormValues>
}

/** Empty starting values for a schema, matching each field type. */
export function defaultValuesFor(schema: FormSchema): FormValues {
  const values: FormValues = {}
  for (const field of schema.fields) {
    if (field.type === 'multi-select') values[field.name] = []
    else if (field.type === 'checkbox') values[field.name] = false
    else values[field.name] = ''
  }
  return values
}

/** Human-readable rendering of one submitted value for the summary. */
export function formatFormValue(value: FormValue): string {
  if (value === undefined || value === '') return '—'
  if (Array.isArray(value)) return value.length === 0 ? '—' : value.join(', ')
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}
