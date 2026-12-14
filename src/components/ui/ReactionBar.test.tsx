import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { ReactionBar, LikeDislike, type ReactionCounts } from '@/components/ui/ReactionBar'

function ReactionHarness() {
  const [reactions, setReactions] = useState<ReactionCounts>({ '👍': ['ana'] })
  return (
    <ReactionBar
      reactions={reactions}
      myId="you"
      showAdd
      onToggle={(emoji) =>
        setReactions((prev) => {
          const users = prev[emoji] ?? []
          const next = users.includes('you') ? users.filter((id) => id !== 'you') : [...users, 'you']
          const copy = { ...prev }
          if (next.length === 0) delete copy[emoji]
          else copy[emoji] = next
          return copy
        })
      }
    />
  )
}

function LikeDislikeHarness() {
  const [vote, setVote] = useState<'like' | 'dislike' | null>(null)
  const likes = vote === 'like' ? 1 : 0
  const dislikes = vote === 'dislike' ? 1 : 0
  return <LikeDislike likes={likes} dislikes={dislikes} myVote={vote} onVote={setVote} />
}

describe('ReactionBar', () => {
  it('shows existing reactions with counts and toggles the user reaction', () => {
    render(<ReactionHarness />)
    const thumbs = screen.getByRole('button', { name: /👍, 1 reaction/ })
    expect(thumbs).toHaveTextContent('👍 1')
    fireEvent.click(thumbs)
    expect(screen.getByRole('button', { name: /👍, 2 reactions, including you/ })).toHaveTextContent('👍 2')
    fireEvent.click(screen.getByRole('button', { name: /👍, 2 reactions/ }))
    expect(screen.getByRole('button', { name: /👍, 1 reaction/ })).toHaveTextContent('👍 1')
  })

  it('adds a new reaction from the picker', () => {
    render(<ReactionHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Add reaction' }))
    fireEvent.click(screen.getByRole('button', { name: 'Pick ❤️' }))
    expect(screen.getByRole('button', { name: /❤️, 1 reaction/ })).toHaveTextContent('❤️ 1')
  })
})

describe('LikeDislike', () => {
  it('toggles like and dislike exclusively', () => {
    render(<LikeDislikeHarness />)
    const like = screen.getByRole('button', { name: /👍/ })
    const dislike = screen.getByRole('button', { name: /👎/ })
    fireEvent.click(like)
    expect(like).toHaveTextContent('1')
    fireEvent.click(dislike)
    expect(like).toHaveTextContent('0')
    expect(dislike).toHaveTextContent('1')
  })
})
