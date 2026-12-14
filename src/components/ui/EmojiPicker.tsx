import { useState } from 'react'

const GROUPS: { label: string; emojis: string[] }[] = [
  { label: 'Smileys', emojis: ['😀', '😂', '😍', '😎', '🤔', '😮', '😢', '😡', '🥳', '😴', '🤯', '😅'] },
  { label: 'Hearts & hands', emojis: ['❤️', '👍', '👎', '👏', '🙏', '🔥', '🎉', '✅', '⭐', '💡', '🚀', '👀'] },
  { label: 'Objects', emojis: ['📁', '📄', '📊', '📅', '🔔', '💬', '📎', '🎵', '📷', '💻', '📱', '🔑'] },
]

export const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '😡']

export function EmojiPicker({ onPick, onClose }: { onPick: (emoji: string) => void; onClose?: () => void }) {
  const [query, setQuery] = useState('')
  const groups = GROUPS.map((group) => ({ ...group, emojis: group.emojis.filter((emoji) => !query || emoji.includes(query)) })).filter((group) => group.emojis.length > 0)
  return (
    <div className="card shadow p-2" style={{ width: 280 }}>
      <input className="form-control form-control-sm mb-2" placeholder="Search emoji…" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search emoji" />
      {groups.map((group) => (
        <div key={group.label} className="mb-1">
          <span className="text-muted small">{group.label}</span>
          <div className="d-flex flex-wrap gap-1 mt-1">
            {group.emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="btn btn-sm btn-light"
                style={{ fontSize: 18 }}
                aria-label={`Pick ${emoji}`}
                onClick={() => {
                  onPick(emoji)
                  onClose?.()
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      ))}
      {groups.length === 0 && <p className="text-muted small mb-0">No emoji found.</p>}
    </div>
  )
}
