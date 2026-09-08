import { Power } from 'lucide-react'
import { useEffect, useState } from 'react'

import { getLogger } from '@/shared/utils/logger'

const logger = getLogger('auth-header')

/**
 * Compact top bar for the auth shell.
 * Shows clock-in/out button, live clock, and power button.
 */
export function AuthHeader() {
  const [time, setTime] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const hh = String(time.getHours()).padStart(2, '0')
  const mm = String(time.getMinutes()).padStart(2, '0')
  const dd = String(time.getDate()).padStart(2, '0')
  const mo = String(time.getMonth() + 1).padStart(2, '0')
  const yy = time.getFullYear()

  const handleCloseApp = async () => {
    try {
      await window.appAPI.quit()
    } catch (error) {
      logger.error('Failed to close app:', error)
    }
  }

  return (
    <div className="absolute left-0 right-0 top-0 z-20 flex h-[52px] items-center justify-between border-b border-sidebar-border bg-sidebar/95 px-7 shadow-[0_1px_0_rgba(255,255,255,0.03)] backdrop-blur">
      <div />

      <div className="font-mono text-[13px] text-muted-foreground">
        <span className="font-semibold text-foreground">
          {hh}:{mm}
        </span>
        &nbsp;&middot;&nbsp;
        <span>
          {dd}/{mo}/{yy}
        </span>
      </div>

      <button
        onClick={handleCloseApp}
        className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-sidebar-border bg-muted/35 px-4 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground transition-all duration-200 hover:border-sidebar-primary/45 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      >
        <Power className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
