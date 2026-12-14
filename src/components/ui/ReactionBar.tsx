import { useState } from 'react'
import clsx from 'clsx'
import { EmojiPicker, REACTION_EMOJIS } from '@/components/ui/EmojiPicker'

export interface ReactionCounts {
  [emoji: string]: string[]
}

/* Shows only reactions that already exist. There is deliberately NO
   permanent "+" button here: in Messages, reacting is a hover-only action
   on the bubble (tap on touch). `showAdd` keeps the picker reachable for
   the component showcase / tests that demonstrate adding a reaction. */
export function ReactionBar({ reactions, myId, onToggle, showAdd }: { reactions: ReactionCounts; myId: string; onToggle: (emoji: string) => void; showAdd?: boolean }) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const emojis = Object.keys(reactions)
  return (
    <span className="d-inline-flex flex-wrap align-items-center gap-1 position-relative">
      {emojis.map((emoji) => {
        const users = reactions[emoji] ?? []
        if (users.length === 0) return null
        const mine = users.includes(myId)
        return (
          <button
            key={emoji}
            type="button"
            className={clsx('btn btn-sm rounded-pill', mine ? 'btn-primary' : 'btn-outline-secondary')}
            title={`Reacted by ${users.join(', ')}`}
            aria-label={`${emoji}, ${users.length} reaction${users.length > 1 ? 's' : ''}${mine ? ', including you' : ''}`}
            onClick={() => onToggle(emoji)}
          >
            {emoji} {users.length}
          </button>
        )
      })}
      {showAdd && (
        <button type="button" className="btn btn-sm btn-outline-secondary rounded-pill" aria-label="Add reaction" onClick={() => setPickerOpen((value) => !value)}>
          +
        </button>
      )}
      {showAdd && pickerOpen && (
        <span className="position-absolute bottom-100 start-0 mb-1" style={{ zIndex: 1080 }}>
          <EmojiPicker
            onPick={(emoji) => {
              onToggle(emoji)
              setPickerOpen(false)
            }}
            onClose={() => setPickerOpen(false)}
          />
        </span>
      )}
    </span>
  )
}

export function LikeDislike({ likes, dislikes, myVote, onVote }: { likes: number; dislikes: number; myVote: 'like' | 'dislike' | null; onVote: (vote: 'like' | 'dislike') => void }) {
  return (
    <span className="d-inline-flex gap-1">
      <button type="button" className={clsx('btn btn-sm', myVote === 'like' ? 'btn-primary' : 'btn-outline-secondary')} aria-pressed={myVote === 'like'} onClick={() => onVote('like')}>
        👍 {likes}
      </button>
      <button type="button" className={clsx('btn btn-sm', myVote === 'dislike' ? 'btn-danger' : 'btn-outline-secondary')} aria-pressed={myVote === 'dislike'} onClick={() => onVote('dislike')}>
        👎 {dislikes}
      </button>
    </span>
  )
}

export function ReactionEmojis() {
  return REACTION_EMOJIS
}
