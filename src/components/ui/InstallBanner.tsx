import { useState } from 'react'
import { useInstallPrompt } from '@/lib/pwa'

const DISMISSED_KEY = 'asb_pwa_dismissed'

export function InstallBanner() {
  const { canInstall, promptInstall } = useInstallPrompt()
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISSED_KEY) === '1')

  if (!canInstall || dismissed) return null

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, '1')
    setDismissed(true)
  }

  return (
    <div className="position-fixed bottom-0 start-0 end-0 z-3 px-3 pb-3">
      <div className="container">
        <div className="alert alert-primary d-flex align-items-center justify-content-between gap-3 shadow mb-0" role="alert">
          <span>
            <strong>Install Admin Starter</strong>
            <span className="d-none d-sm-inline"> — add it to your home screen for quick access.</span>
          </span>
          <span className="d-flex gap-2 flex-shrink-0">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => void promptInstall()}>
              Install
            </button>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={dismiss}>
              Dismiss
            </button>
          </span>
        </div>
      </div>
    </div>
  )
}
