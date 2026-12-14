import { useState } from 'react'
import { Send } from 'lucide-react'
import clsx from 'clsx'
import { formatDateTime } from '@/lib/utils/format'

export interface ChatMessage {
  id: string
  author: string
  text: string
  at: string
  mine: boolean
}

const seed: ChatMessage[] = [
  { id: 'm-1', author: 'Ava Admin', text: 'Hi! The users export is ready — CSV, XLSX and PDF all work.', at: '2026-06-10T10:20:00.000Z', mine: false },
  { id: 'm-2', author: 'You', text: 'Great, I will check the filters too.', at: '2026-06-10T10:22:00.000Z', mine: true },
  { id: 'm-3', author: 'Ava Admin', text: 'Filters are in the URL now, so you can share the link.', at: '2026-06-10T10:23:00.000Z', mine: false },
]

export function ChatThread({ initial = seed }: { initial?: ChatMessage[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)

  const send = () => {
    const text = draft.trim()
    if (!text) return
    setMessages((prev) => [...prev, { id: `m-${Date.now()}`, author: 'You', text, at: new Date().toISOString(), mine: true }])
    setDraft('')
    setTyping(true)
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { id: `m-${Date.now()}-r`, author: 'Ava Admin', text: 'Got it — thanks!', at: new Date().toISOString(), mine: false }])
      setTyping(false)
    }, 900)
  }

  return (
    <div className="card">
      <div className="card-header">
        <strong>Team chat</strong>
      </div>
      <div className="card-body d-flex flex-column gap-2" style={{ maxHeight: 320, overflowY: 'auto' }}>
        {messages.map((message) => (
          <div key={message.id} className={clsx('d-flex flex-column', message.mine ? 'align-items-end' : 'align-items-start')}>
            <span className={clsx('rounded-3 px-3 py-2', message.mine ? 'bg-primary text-white' : 'bg-body-secondary')} style={{ maxWidth: '80%' }}>
              {message.text}
            </span>
            <span className="text-muted small mt-1">
              {message.author} · {formatDateTime(message.at)}
            </span>
          </div>
        ))}
        {typing && <span className="text-muted small">Ava is typing…</span>}
      </div>
      <div className="card-footer d-flex gap-2">
        <input
          className="form-control"
          placeholder="Type a message…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') send()
          }}
          aria-label="Type a message"
        />
        <button type="button" className="btn btn-primary" aria-label="Send message" onClick={send}>
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}
