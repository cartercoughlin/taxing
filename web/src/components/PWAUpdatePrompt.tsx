import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

export default function PWAUpdatePrompt() {
  const [showPrompt, setShowPrompt] = useState(false)

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, r) {
      console.log('SW registered:', swUrl)
      // Check for updates every 60 seconds
      if (r) {
        setInterval(() => {
          r.update()
        }, 60 * 1000)
      }
    },
    onRegisterError(error) {
      console.error('SW registration error:', error)
    },
  })

  useEffect(() => {
    setShowPrompt(needRefresh)
  }, [needRefresh])

  const handleUpdate = () => {
    updateServiceWorker(true)
  }

  const handleDismiss = () => {
    setNeedRefresh(false)
    setShowPrompt(false)
  }

  if (!showPrompt) return null

  return (
    <div className="pwa-update-prompt">
      <div className="pwa-update-content">
        <span>New version available!</span>
        <div className="pwa-update-actions">
          <button className="pwa-update-btn" onClick={handleUpdate}>
            Update
          </button>
          <button className="pwa-dismiss-btn" onClick={handleDismiss}>
            Later
          </button>
        </div>
      </div>
    </div>
  )
}
