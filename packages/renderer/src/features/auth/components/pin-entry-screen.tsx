import { Delete } from 'lucide-react'

import { cn } from '@/shared/utils/cn'
import type { UserForLogin } from '@/types/domain'

interface PinEntryScreenProps {
  user: UserForLogin | null
  pin: string
  loginError: string
  isLoading: boolean
  onPinInput: (digit: string) => void
  onDeletePin: () => void
  onUnlock: () => void
}

/**
 * Right-panel PIN entry for the auth shell.
 * Shows terminal badge, passcode dots, numpad, and Unlock button.
 */
export function PinEntryScreen({
  user,
  pin,
  loginError,
  isLoading,
  onPinInput,
  onDeletePin,
}: PinEntryScreenProps) {
  const now = new Date()
  const dd = String(now.getDate()).padStart(2, '0')
  const mo = String(now.getMonth() + 1).padStart(2, '0')
  const yy = now.getFullYear()

  const numpadDisabled = !user || isLoading

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-0">
      <div className="mb-8 rounded-full border border-sidebar-border bg-muted/35 px-4 py-1.5 font-mono text-[10px] font-normal text-muted-foreground shadow-[0_1px_0_rgba(255,255,255,0.03)]">
        TERMINAL <span className="font-bold text-sidebar-primary">1</span>
        &nbsp;&middot;&nbsp;
        <span>
          {dd}/{mo}/{yy}
        </span>
      </div>

      <div
        key={loginError || 'pin-entry-ready'}
        className="mb-7 w-full"
        style={{
          animation: loginError ? 'shake 0.4s ease' : undefined,
        }}
      >
        <div className="mb-4 text-center text-[10px] font-semibold uppercase text-muted-foreground">
          Enter Passcode
        </div>

        <div className="flex justify-center gap-3.5">
          {[0, 1, 2, 3].map(i => {
            const filled = i < pin.length
            return (
              <div
                key={i}
                className={cn(
                  'h-3.5 w-3.5 rounded-full border-2 transition-all duration-200',
                  filled
                    ? 'scale-110 border-sidebar-primary bg-sidebar-primary shadow-[0_0_12px_rgba(243,183,59,0.35)]'
                    : 'border-muted-foreground/35 bg-transparent'
                )}
              />
            )
          })}
        </div>

        <div className="mt-2 min-h-[16px] text-center text-[11px] text-rose-400">
          {loginError || (!user ? 'Please select an operator first.' : '')}
        </div>
      </div>

      <div className="grid w-[280px] grid-cols-3 gap-2.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
          <NumpadKey
            key={num}
            value={num.toString()}
            disabled={numpadDisabled || pin.length >= 4}
            onClick={() => onPinInput(num.toString())}
          />
        ))}
        <div className="aspect-square" />
        <NumpadKey
          value="0"
          disabled={numpadDisabled || pin.length >= 4}
          onClick={() => onPinInput('0')}
        />
        <button
          onClick={onDeletePin}
          disabled={numpadDisabled || pin.length === 0}
          className="relative flex aspect-square cursor-pointer select-none items-center justify-center overflow-hidden rounded-2xl border border-rose-500/25 bg-rose-500/10 text-sm text-rose-300 transition-all duration-150 hover:border-rose-400/40 hover:bg-rose-500/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}

function NumpadKey({
  value,
  disabled,
  onClick,
}: {
  value: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="relative flex aspect-square cursor-pointer select-none items-center justify-center overflow-hidden rounded-2xl border border-sidebar-border bg-card text-xl font-medium text-foreground shadow-[0_1px_0_rgba(255,255,255,0.03)] transition-all duration-150 hover:scale-[1.03] hover:border-sidebar-primary/40 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span>{value}</span>
    </button>
  )
}
