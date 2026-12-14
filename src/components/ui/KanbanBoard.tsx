import { useState } from 'react'
import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'

export interface KanbanCard {
  id: string
  title: string
  tag?: string
  assignee?: string
  priority?: string
  dueDate?: string
  description?: string
}

export interface KanbanColumn {
  id: string
  title: string
  cards: KanbanCard[]
}

const seed: KanbanColumn[] = [
  { id: 'todo', title: 'To do', cards: [{ id: 'k-1', title: 'Design login page', tag: 'Design' }, { id: 'k-2', title: 'Write API docs', tag: 'Docs' }] },
  { id: 'doing', title: 'In progress', cards: [{ id: 'k-3', title: 'Build users table', tag: 'Frontend' }] },
  { id: 'done', title: 'Done', cards: [{ id: 'k-4', title: 'Set up Vite + TS', tag: 'Setup' }] },
]

export function KanbanBoard({
  initial = seed,
  columns: controlledColumns,
  onMove,
  renderCard,
  hideAddForm = false,
  scrollable = false,
}: {
  initial?: KanbanColumn[]
  /** Controlled mode (used by the Tasks page): columns come from the caller
      and drops report via onMove instead of mutating internal state. */
  columns?: KanbanColumn[]
  onMove?: (cardId: string, toColumnId: string) => void
  renderCard?: (card: KanbanCard) => ReactNode
  /** Hide the built-in "add a card" form (callers with their own modal). */
  hideAddForm?: boolean
  /** Columns keep a 280px minimum and scroll horizontally instead of
      stacking (the established small-screen pattern for wide content). */
  scrollable?: boolean
}) {
  const [columns, setColumns] = useState<KanbanColumn[]>(initial)
  const [dragId, setDragId] = useState<string | null>(null)
  const [newTitle, setNewTitle] = useState('')

  const displayColumns = controlledColumns ?? columns

  const moveCard = (cardId: string, toColumnId: string) => {
    if (onMove) {
      onMove(cardId, toColumnId)
      return
    }
    setColumns((prev) => {
      let card: KanbanCard | undefined
      const without = prev.map((column) => {
        const found = column.cards.find((c) => c.id === cardId)
        if (found) card = found
        return { ...column, cards: column.cards.filter((c) => c.id !== cardId) }
      })
      if (!card) return prev
      return without.map((column) => (column.id === toColumnId ? { ...column, cards: [...column.cards, card!] } : column))
    })
  }

  return (
    <div>
      <div className={scrollable ? 'd-flex flex-nowrap gap-3 overflow-x-auto pb-2' : 'row g-3'}>
        {displayColumns.map((column) => (
          <div
            className={scrollable ? 'flex-shrink-0' : 'col-12 col-md-4'}
            style={scrollable ? { flex: '1 0 280px', minWidth: 280 } : undefined}
            key={column.id}
          >
            <div className="card h-100">
              <div className="card-header d-flex justify-content-between">
                <strong>{column.title}</strong>
                <span className="badge text-bg-secondary">{column.cards.length}</span>
              </div>
              <div
                className="card-body d-flex flex-column gap-2"
                style={{ minHeight: 140 }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (dragId) moveCard(dragId, column.id)
                  setDragId(null)
                }}
              >
                {column.cards.map((card) => (
                  <div
                    key={card.id}
                    className="card shadow-sm"
                    draggable
                    onDragStart={() => setDragId(card.id)}
                    onDragEnd={() => setDragId(null)}
                    style={{ cursor: 'grab' }}
                  >
                    <div className="card-body py-2 px-3">
                      {renderCard ? (
                        renderCard(card)
                      ) : (
                        <>
                          <span className="d-block">{card.title}</span>
                          {card.tag && <span className="badge text-bg-primary mt-1">{card.tag}</span>}
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {column.cards.length === 0 && <p className="text-muted small mb-0">Drop cards here.</p>}
              </div>
            </div>
          </div>
        ))}
      </div>
      {!hideAddForm && !controlledColumns && (
        <form
          className="d-flex gap-2 mt-3"
          onSubmit={(event) => {
            event.preventDefault()
            const title = newTitle.trim()
            if (!title) return
            setColumns((prev) => prev.map((column) => (column.id === 'todo' ? { ...column, cards: [...column.cards, { id: `k-${Date.now()}`, title }] } : column)))
            setNewTitle('')
          }}
        >
          <input className="form-control" placeholder="Add a card to To do…" value={newTitle} onChange={(event) => setNewTitle(event.target.value)} aria-label="New card title" />
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> Add
          </button>
        </form>
      )}
    </div>
  )
}

export function SortableList({ initial, onChange }: { initial: string[]; onChange?: (items: string[]) => void }) {
  const [items, setItems] = useState<string[]>(initial)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const reorder = (from: number, to: number) => {
    setItems((prev) => {
      const next = [...prev]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved!)
      onChange?.(next)
      return next
    })
  }
  return (
    <ul className="list-group">
      {items.map((item, index) => (
        <li
          key={item}
          className="list-group-item d-flex align-items-center gap-2"
          draggable
          onDragStart={() => setDragIndex(index)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={() => {
            if (dragIndex !== null && dragIndex !== index) reorder(dragIndex, index)
            setDragIndex(null)
          }}
          style={{ cursor: 'grab' }}
        >
          <span className="text-muted" aria-hidden="true">
            ⠿
          </span>
          <span>
            {index + 1}. {item}
          </span>
        </li>
      ))}
    </ul>
  )
}
