import { memo } from 'react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/shared/utils/cn'

import { formatRelativeTime } from '../mappers/command-center-mappers'
import type { LiveActivityItem } from '../types/command-center.types'
import { PanelShell } from './panel-shell'

interface LiveActivityPanelProps {
  items: LiveActivityItem[]
  isLoading: boolean
}

function dotClassForSeverity(severity: LiveActivityItem['severity']): string {
  if (severity === 'critical') return 'bg-rose-500'
  if (severity === 'warning') return 'bg-amber-400'
  if (severity === 'success') return 'bg-emerald-400'
  return 'bg-sky-400'
}

function LiveActivityPanelComponent({ items, isLoading }: LiveActivityPanelProps) {
  return (
    <PanelShell
      title="Live activity"
      subtitle="Operational stream"
      className="flex min-h-[430px] flex-col"
      rightSlot={
        <Badge className="gap-2 rounded-full border border-primary/25 bg-primary/15 px-3 py-1 text-xs font-bold uppercase text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          Live
        </Badge>
      }
    >
      {isLoading ? (
        <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
          Loading activity feed...
        </div>
      ) : items.length === 0 ? (
        <div className="relative flex h-[300px] items-center justify-center overflow-hidden">
          <div
            className="absolute inset-x-0 top-4 h-44 opacity-35"
            style={{
              backgroundImage:
                'linear-gradient(#252a34 1px, transparent 1px), linear-gradient(90deg, #252a34 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
            aria-hidden="true"
          />
          <div className="relative text-center">
            <span className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-primary/40" />
            <p className="text-base font-bold text-muted-foreground">Quiet floor</p>
            <p className="mt-3 text-sm text-muted-foreground/70">
              No activity events are available yet.
            </p>
          </div>
        </div>
      ) : (
        <ul className="h-[300px] min-h-0 space-y-2 overflow-y-auto pr-1">
          {items.map(item => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/25 p-3"
            >
              <span
                className={cn(
                  'mt-1 h-2.5 w-2.5 shrink-0 rounded-full',
                  dotClassForSeverity(item.severity)
                )}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{item.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.sourceLabel} · {formatRelativeTime(item.timestamp)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PanelShell>
  )
}

export const LiveActivityPanel = memo(LiveActivityPanelComponent)
