import { Link } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/primitives'
import { SHORTCUTS } from '@/lib/useShortcuts'

/** Renders a shortcut's keys as <kbd> chips, with "then" as plain text. */
export function ShortcutKeys({ keys }: { keys: string }) {
  return (
    <span className="d-inline-flex flex-wrap align-items-center gap-1">
      {keys.split(' ').map((part, index) =>
        part === 'then' ? (
          <span key={index} className="text-muted small">
            then
          </span>
        ) : (
          <kbd key={index}>{part}</kbd>
        ),
      )}
    </span>
  )
}

export function ShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      title="Keyboard shortcuts"
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Link to="/help" className="btn btn-link" onClick={onClose}>
            Open the full help page
          </Link>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <p className="text-muted small">
        Shortcuts don&rsquo;t fire while you&rsquo;re typing in a field. <kbd>g</kbd> sequences and <kbd>n</kbd> are also paused while a modal or drawer is open; <kbd>?</kbd> and{' '}
        <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> still work.
      </p>
      <div className="table-responsive">
        <table className="table table-sm align-middle mb-0">
          <thead>
            <tr>
              <th scope="col" style={{ width: 180 }}>
                Keys
              </th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {SHORTCUTS.map((shortcut) => (
              <tr key={shortcut.keys}>
                <td>
                  <ShortcutKeys keys={shortcut.keys} />
                </td>
                <td>{shortcut.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}
