import { useState, type ReactNode } from 'react'
import { Check, Code2, Copy } from 'lucide-react'
import { Card } from '@/components/ui/primitives'

export function DemoCard({ title, description, code, children }: { title: string; description?: string; code: string; children: ReactNode }) {
  const [showCode, setShowCode] = useState(false)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = code
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card
      title={title}
      subtitle={description}
      className="h-100"
      actions={
        <div className="btn-group btn-group-sm" role="group" aria-label={`Code actions for ${title}`}>
          <button type="button" className="btn btn-outline-secondary" aria-expanded={showCode} onClick={() => setShowCode((value) => !value)}>
            <Code2 size={16} className="me-1" />
            {showCode ? 'Hide code' : 'Show code'}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={copy}>
            {copied ? <Check size={16} className="me-1" /> : <Copy size={16} className="me-1" />}
            {copied ? 'Copied' : 'Copy code'}
          </button>
        </div>
      }
    >
      {children}
      {showCode && (
        <pre className="bg-body-secondary rounded p-3 mt-3 mb-0 overflow-auto" style={{ maxHeight: 320 }}>
          <code className="small">{code}</code>
        </pre>
      )}
    </Card>
  )
}
