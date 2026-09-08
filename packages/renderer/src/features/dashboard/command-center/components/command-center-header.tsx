import { Loader2, RefreshCw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/shared/utils/cn'

import type { CommandCenterPeriod, PeriodOption } from '../types/command-center.types'

interface CommandCenterHeaderProps {
  period: CommandCenterPeriod
  periodOptions: PeriodOption[]
  isRefreshing: boolean
  onPeriodChange: (period: CommandCenterPeriod) => void
  onRefresh: () => Promise<void>
}

export function CommandCenterHeader({
  period,
  periodOptions,
  isRefreshing,
  onPeriodChange,
  onRefresh,
}: CommandCenterHeaderProps) {
  return (
    <header className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <h1 className="font-mono text-[2rem] font-bold leading-none text-foreground sm:text-[2.25rem]">
          Dashboard
        </h1>
        <p className="mt-4 text-sm font-medium text-muted-foreground">
          Back Office <span className="mx-2 text-muted-foreground/45">/</span> Dashboard
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div
          className="inline-flex rounded-xl border border-border/80 bg-muted p-1"
          role="radiogroup"
          aria-label="Dashboard period selector"
        >
          {periodOptions.map(option => {
            const active = option.id === period

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={option.description}
                className={cn(
                  'rounded-lg px-5 py-2 text-sm font-bold transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-background/70 hover:text-foreground'
                )}
                onClick={() => onPeriodChange(option.id)}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-11 min-h-11 rounded-xl border border-border/80 bg-muted px-5 text-sm font-bold text-muted-foreground shadow-none hover:bg-accent hover:text-accent-foreground"
          onClick={() => {
            void onRefresh()
          }}
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </Button>
      </div>
    </header>
  )
}
