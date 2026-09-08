import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { memo } from 'react'

import { cn } from '@/shared/utils/cn'

import { formatCompactCurrency, formatPercent } from '../mappers/command-center-mappers'
import type { TopSellerItem } from '../types/command-center.types'
import { PanelShell } from './panel-shell'

interface TopSellersPanelProps {
  items: TopSellerItem[]
  isLoading: boolean
}

function ChangeIndicator({ value, className }: { value: number; className?: string }) {
  const base = 'inline-flex items-center gap-1 text-caption sm:text-sm'
  if (value > 0.01) {
    return (
      <span className={cn(base, 'text-emerald-400', className)}>
        <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        {formatPercent(value)}
      </span>
    )
  }

  if (value < -0.01) {
    return (
      <span className={cn(base, 'text-rose-400', className)}>
        <ArrowDownRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        {formatPercent(Math.abs(value))}
      </span>
    )
  }

  return (
    <span className={cn(base, 'text-muted-foreground', className)}>
      <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      0.0%
    </span>
  )
}

function TopSellersPanelComponent({ items, isLoading }: TopSellersPanelProps) {
  return (
    <PanelShell
      title="Top sellers"
      subtitle="Best performing items"
      className="flex min-h-[330px] flex-col"
    >
      {isLoading ? (
        <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
          Loading top sellers...
        </div>
      ) : items.length === 0 ? (
        <div className="relative flex h-[220px] items-center justify-center overflow-hidden">
          <div
            className="absolute inset-x-0 top-5 h-44 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(#252a34 1px, transparent 1px), linear-gradient(90deg, #252a34 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
            aria-hidden="true"
          />
          <div className="relative text-center">
            <span className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-primary/40" />
            <p className="text-base font-bold text-muted-foreground">No sales recorded yet</p>
            <p className="mt-3 text-sm text-muted-foreground/70">
              Products will appear here after the first sale.
            </p>
          </div>
        </div>
      ) : (
        <ul className="h-[220px] min-h-0 space-y-2 overflow-y-auto pr-1">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-muted/25 px-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.quantity} units · {formatCompactCurrency(item.revenue)}
                  </p>
                </div>
              </div>

              <ChangeIndicator value={item.changePercent} className="shrink-0" />
            </li>
          ))}
        </ul>
      )}
    </PanelShell>
  )
}

export const TopSellersPanel = memo(TopSellersPanelComponent)
