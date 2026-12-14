import type { FormSchema } from '@/features/form-builder/schema'

export const EMPLOYEE_SCHEMA: FormSchema = {
  title: 'Add employee',
  description: 'Create a new employee record. All required fields are marked with an asterisk.',
  submitLabel: 'Add employee',
  fields: [
    { name: 'name', type: 'text', label: 'Full name', required: true, placeholder: 'Ava Admin', minLength: 2, helpText: 'First and last name.' },
    { name: 'email', type: 'email', label: 'Work email', required: true, placeholder: 'ava@example.com' },
    {
      name: 'role',
      type: 'select',
      label: 'Role',
      required: true,
      placeholder: 'Select a role',
      options: [
        { value: 'admin', label: 'Admin' },
        { value: 'manager', label: 'Manager' },
        { value: 'staff', label: 'Staff' },
        { value: 'viewer', label: 'Viewer' },
      ],
    },
    { name: 'startDate', type: 'date', label: 'Start date', required: true },
    { name: 'salary', type: 'number', label: 'Monthly salary', required: true, placeholder: '50000', min: 0, max: 1000000, helpText: 'Gross monthly salary in your currency.' },
    { name: 'notes', type: 'textarea', label: 'Notes', placeholder: 'Anything the team should know…', maxLength: 500 },
  ],
}

export const FEEDBACK_SCHEMA: FormSchema = {
  title: 'Feedback',
  description: 'Tell us how we are doing. We read every response.',
  submitLabel: 'Send feedback',
  fields: [
    { name: 'name', type: 'text', label: 'Your name', required: true, placeholder: 'Ava Admin', minLength: 2 },
    { name: 'email', type: 'email', label: 'Email', required: true, placeholder: 'ava@example.com' },
    {
      name: 'rating',
      type: 'radio',
      label: 'Rating',
      required: true,
      options: [
        { value: '1', label: '1 — Poor' },
        { value: '2', label: '2 — Fair' },
        { value: '3', label: '3 — Good' },
        { value: '4', label: '4 — Very good' },
        { value: '5', label: '5 — Excellent' },
      ],
    },
    {
      name: 'category',
      type: 'select',
      label: 'Category',
      required: true,
      placeholder: 'Select a category',
      options: [
        { value: 'product', label: 'Product' },
        { value: 'support', label: 'Support' },
        { value: 'billing', label: 'Billing' },
        { value: 'other', label: 'Other' },
      ],
    },
    { name: 'message', type: 'textarea', label: 'Message', required: true, placeholder: 'What worked, what did not…', minLength: 10, maxLength: 2000 },
    { name: 'subscribe', type: 'checkbox', label: 'Email me about new features' },
  ],
}

/** A schema that exercises every field type, used by the demo and the tests. */
export const ALL_TYPES_SCHEMA: FormSchema = {
  title: 'All field types',
  description: 'One of every field type the renderer supports.',
  submitLabel: 'Submit',
  fields: [
    { name: 'fullName', type: 'text', label: 'Full name', required: true, placeholder: 'Ava Admin' },
    { name: 'email', type: 'email', label: 'Email address', required: true, placeholder: 'ava@example.com' },
    { name: 'age', type: 'number', label: 'Age', required: true, min: 18, max: 100 },
    {
      name: 'role',
      type: 'select',
      label: 'Role',
      required: true,
      placeholder: 'Select a role',
      options: [
        { value: 'admin', label: 'Admin' },
        { value: 'viewer', label: 'Viewer' },
      ],
    },
    {
      name: 'interests',
      type: 'multi-select',
      label: 'Interests',
      options: [
        { value: 'product', label: 'Product' },
        { value: 'design', label: 'Design' },
        { value: 'support', label: 'Support' },
      ],
    },
    {
      name: 'rating',
      type: 'radio',
      label: 'Rating',
      required: true,
      options: [
        { value: '1', label: '1' },
        { value: '2', label: '2' },
        { value: '3', label: '3' },
        { value: '4', label: '4' },
        { value: '5', label: '5' },
      ],
    },
    { name: 'subscribe', type: 'checkbox', label: 'Subscribe to updates' },
    { name: 'startDate', type: 'date', label: 'Start date', required: true },
    { name: 'notes', type: 'textarea', label: 'Notes', placeholder: 'Anything else…' },
    { name: 'password', type: 'password', label: 'Password', required: true, minLength: 8, helpText: 'At least 8 characters.' },
  ],
}

export const EXAMPLE_SCHEMAS = [
  { id: 'employee', label: 'Add employee', schema: EMPLOYEE_SCHEMA },
  { id: 'feedback', label: 'Feedback', schema: FEEDBACK_SCHEMA },
] as const

export type ExampleSchemaId = (typeof EXAMPLE_SCHEMAS)[number]['id']
