import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  PoundSterling,
  ReceiptText,
  ShoppingCart,
  Users,
} from 'lucide-react'
import { memo } from 'react'

import { cn } from '@/shared/utils/cn'

import type { KpiMetric } from '../types/command-center.types'

interface KpiGridProps {
  metrics: KpiMetric[]
}

function iconForMetric(metric: KpiMetric) {
  switch (metric.iconName) {
    case 'revenue':
      return PoundSterling
    case 'transactions':
      return ShoppingCart
    case 'avg-ticket':
      return ReceiptText
    default:
      return Users
  }
}

function directionClasses(direction: KpiMetric['deltaDirection']): string {
  if (direction === 'up') {
    return 'bg-emerald-500/15 text-emerald-400'
  }

  if (direction === 'down') {
    return 'bg-rose-500/15 text-rose-400'
  }

  return 'bg-muted text-muted-foreground'
}

function DirectionIcon({
  direction,
  className,
}: {
  direction: KpiMetric['deltaDirection']
  className?: string
}) {
  if (direction === 'up') {
    return <ArrowUpRight className={cn('h-4 w-4', className)} />
  }

  if (direction === 'down') {
    return <ArrowDownRight className={cn('h-4 w-4', className)} />
  }

  return <Minus className={cn('h-4 w-4', className)} />
}

function KpiGridComponent({ metrics }: KpiGridProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(metric => {
        const MetricIcon = iconForMetric(metric)

        return (
          <article
            key={metric.id}
            className="relative min-h-[12rem] overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-bold uppercase text-muted-foreground">{metric.label}</p>
                <p className="mt-9 font-mono text-[2rem] font-bold leading-none text-foreground">
                  {metric.value}
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <MetricIcon className="h-5 w-5" strokeWidth={2.2} />
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold',
                  directionClasses(metric.deltaDirection)
                )}
              >
                <DirectionIcon direction={metric.deltaDirection} className="h-3.5 w-3.5" />
                {metric.deltaLabel}
              </span>
              <span className="text-sm text-muted-foreground">{metric.subtitle}</span>
            </div>
          </article>
        )
      })}
    </section>
  )
}

export const KpiGrid = memo(KpiGridComponent)
