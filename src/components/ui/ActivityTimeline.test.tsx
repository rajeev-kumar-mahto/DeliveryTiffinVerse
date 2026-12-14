import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  ActivityFeed,
  ActivityTimeline,
  relativeTime,
} from '@/components/ui/ActivityTimeline'
import type { AuditEntry } from '@/lib/audit'

function entry(overrides: Partial<AuditEntry> & { id: string }): AuditEntry {
  return {
    actor: 'Ava Admin',
    action: 'Create',
    entity: 'User — Cara Manager',
    ip: '203.0.113.12',
    at: new Date(Date.now() - 30_000).toISOString(),
    ...overrides,
  }
}

const items: AuditEntry[] = [
  entry({ id: 't-1', action: 'Create', entity: 'User — Cara Manager' }),
  entry({ id: 't-2', action: 'Update', entity: 'Product — USB-C Hub' }),
  entry({ id: 't-3', action: 'Delete', entity: 'Product — Old Keyboard' }),
  entry({ id: 't-4', action: 'Create', entity: 'Role — Editor' }),
]

describe('relativeTime', () => {
  it('formats seconds, minutes, hours and days', () => {
    const now = Date.now()
    expect(relativeTime(new Date(now - 30_000).toISOString())).toBe('30s ago')
    expect(relativeTime(new Date(now - 5 * 60_000).toISOString())).toBe(
      '5 min ago',
    )
    expect(relativeTime(new Date(now - 3 * 3_600_000).toISOString())).toBe(
      '3h ago',
    )
    expect(relativeTime(new Date(now - 4 * 86_400_000).toISOString())).toBe(
      '4d ago',
    )
  })
})

describe('ActivityTimeline', () => {
  it('renders every item with actor, action, entity and relative time', () => {
    render(<ActivityTimeline items={items} />)
    expect(screen.getAllByText('Ava Admin')).toHaveLength(4)
    expect(screen.getByText('Create User — Cara Manager')).toBeInTheDocument()
    expect(screen.getByText('Update Product — USB-C Hub')).toBeInTheDocument()
    expect(screen.getByText('Delete Product — Old Keyboard')).toBeInTheDocument()
    expect(screen.getAllByText('30s ago')).toHaveLength(4)
  })

  it('shows an empty state when there are no items', () => {
    render(<ActivityTimeline items={[]} />)
    expect(screen.getByText(/No activity yet/)).toBeInTheDocument()
  })

  it('filters by action when a filter button is clicked', () => {
    render(<ActivityTimeline items={items} />)
    expect(screen.getByText('Create User — Cara Manager')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.getByText('Delete Product — Old Keyboard')).toBeInTheDocument()
    expect(
      screen.queryByText('Create User — Cara Manager'),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByText('Update Product — USB-C Hub'),
    ).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'All' }))
    expect(screen.getByText('Create User — Cara Manager')).toBeInTheDocument()
  })

  it('respects the limit', () => {
    render(<ActivityTimeline items={items} limit={2} />)
    expect(screen.getByText('Create User — Cara Manager')).toBeInTheDocument()
    expect(screen.getByText('Update Product — USB-C Hub')).toBeInTheDocument()
    expect(
      screen.queryByText('Delete Product — Old Keyboard'),
    ).not.toBeInTheDocument()
  })

  it('hides the filter row when filterable is false', () => {
    render(<ActivityTimeline items={items} filterable={false} />)
    expect(
      screen.queryByRole('group', { name: 'Filter activity by action' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Create User — Cara Manager')).toBeInTheDocument()
  })
})

describe('ActivityFeed', () => {
  it('renders a card with the title, a View all link and the limited items', () => {
    render(<ActivityFeed items={items} limit={2} title="Recent activity" />)
    expect(screen.getByText('Recent activity')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View all' })).toHaveAttribute(
      'href',
      '/audit-log',
    )
    expect(screen.getByText('Create User — Cara Manager')).toBeInTheDocument()
    expect(
      screen.queryByText('Delete Product — Old Keyboard'),
    ).not.toBeInTheDocument()
  })
})
