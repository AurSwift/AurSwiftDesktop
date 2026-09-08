import { memo } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/shared/utils/cn'

import type { QuickActionItem } from '../types/command-center.types'

interface QuickActionsBarProps {
  actions: QuickActionItem[]
}

function QuickActionsBarComponent({ actions }: QuickActionsBarProps) {
  if (actions.length === 0) {
    return null
  }

  return (
    <section>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <p className="shrink-0 text-sm font-bold uppercase text-muted-foreground">Quick actions</p>

        <div className="flex flex-wrap gap-3">
          {actions.map(action => {
            const Icon = action.icon

            return (
              <Button
                key={action.id}
                type="button"
                variant="outline"
                className={cn(
                  'h-11 min-h-11 gap-2 rounded-xl border border-border/80 bg-muted px-4 text-sm font-bold text-muted-foreground shadow-none hover:bg-accent hover:text-accent-foreground',
                  action.isPrimary &&
                    'border-transparent bg-primary text-primary-foreground hover:bg-primary/90'
                )}
                onClick={action.onTrigger}
                disabled={action.disabled}
                title={action.disabledReason || action.shortcut}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{action.label}</span>
                <span className="rounded-md bg-background/65 px-2 py-1 text-xs font-bold">
                  {action.shortcut}
                </span>
              </Button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export const QuickActionsBar = memo(QuickActionsBarComponent)
