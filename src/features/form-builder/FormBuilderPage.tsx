import { useState } from 'react'
import { PageHeader } from '@/components/ui/primitives'
import { FormBuilder } from '@/components/ui/FormBuilder'
import { useUiStore } from '@/lib/store/ui'
import { parseSchemaJson, type FormSchema } from '@/features/form-builder/schema'
import { EXAMPLE_SCHEMAS, type ExampleSchemaId } from '@/features/form-builder/examples'

type Mode = ExampleSchemaId | 'custom'

function stringify(schema: FormSchema): string {
  return JSON.stringify(schema, null, 2)
}

export function FormBuilderPage() {
  const pushToast = useUiStore((state) => state.pushToast)
  const [mode, setMode] = useState<Mode>('employee')
  const [activeSchema, setActiveSchema] = useState<FormSchema>(EXAMPLE_SCHEMAS[0]!.schema)
  const [jsonText, setJsonText] = useState(() => stringify(EXAMPLE_SCHEMAS[0]!.schema))
  const [jsonError, setJsonError] = useState<string | null>(null)

  const loadExample = (id: ExampleSchemaId) => {
    const example = EXAMPLE_SCHEMAS.find((item) => item.id === id)!
    setMode(id)
    setActiveSchema(example.schema)
    setJsonText(stringify(example.schema))
    setJsonError(null)
  }

  const onJsonChange = (text: string) => {
    setJsonText(text)
    setMode('custom')
    const result = parseSchemaJson(text)
    if (result.ok) {
      setActiveSchema(result.schema)
      setJsonError(null)
    } else {
      // Keep the last good schema rendering; only the error message changes.
      setJsonError(result.error)
    }
  }

  const resetEditor = () => {
    if (mode === 'custom') {
      setJsonText(stringify(activeSchema))
      setJsonError(null)
      return
    }
    loadExample(mode)
  }

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonText)
      pushToast({ title: 'Schema copied', message: 'The JSON schema is on your clipboard.', variant: 'success' })
    } catch {
      pushToast({ title: 'Copy failed', message: 'Your browser blocked clipboard access.', variant: 'danger' })
    }
  }

  return (
    <>
      <PageHeader
        title="Form Builder"
        subtitle="Describe a form as JSON and the renderer builds it — validated with Zod, styled like every other form in the starter."
      />

      <div className="d-flex flex-wrap gap-2 align-items-center mb-3" role="group" aria-label="Schema examples">
        {EXAMPLE_SCHEMAS.map((example) => (
          <button
            key={example.id}
            type="button"
            className={`btn btn-sm ${mode === example.id ? 'btn-primary' : 'btn-outline-secondary'}`}
            aria-pressed={mode === example.id}
            onClick={() => loadExample(example.id)}
          >
            {example.label}
          </button>
        ))}
        <button
          type="button"
          className={`btn btn-sm ${mode === 'custom' ? 'btn-primary' : 'btn-outline-secondary'}`}
          aria-pressed={mode === 'custom'}
          onClick={() => setMode('custom')}
        >
          Custom JSON
        </button>
        <span className="text-muted small ms-1">
          {activeSchema.fields.length} field{activeSchema.fields.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="row g-3">
        <div className="col-12 col-xl-7" style={{ minWidth: 0 }}>
          <div className="card shadow-sm">
            <div className="card-header d-block">
              <h2 className="card-title mb-0 h5">{activeSchema.title ?? 'Form'}</h2>
              {activeSchema.description && <div className="text-muted small">{activeSchema.description}</div>}
            </div>
            <div className="card-body">
              <FormBuilder schema={activeSchema} />
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-5" style={{ minWidth: 0 }}>
          <div className="card shadow-sm">
            <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
              <h2 className="card-title mb-0 h5">Schema JSON</h2>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={resetEditor}>
                  Reset
                </button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={copyJson}>
                  Copy JSON
                </button>
              </div>
            </div>
            <div className="card-body">
              <p className="text-muted small">
                Edit the JSON and the form updates live. A broken schema shows an error here and the last working form stays on screen.
              </p>
              <label className="form-label" htmlFor="form-builder-json">
                Form schema JSON
              </label>
              <textarea
                id="form-builder-json"
                className={`form-control font-monospace small${jsonError ? ' is-invalid' : ''}`}
                style={{ minHeight: 420, width: '100%', maxWidth: '100%' }}
                spellCheck={false}
                value={jsonText}
                onChange={(event) => onJsonChange(event.target.value)}
              />
              {jsonError && (
                <div className="alert alert-danger mt-3 mb-0" role="alert">
                  {jsonError}
                </div>
              )}
              {!jsonError && (
                <div className="text-muted small mt-2" role="status">
                  Schema is valid — the form on the left matches this JSON.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
