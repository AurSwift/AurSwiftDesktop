/**
 * Sales Reports Stats Card
 *
 * Reusable stats card component for displaying sales metrics.
 * Used throughout the sales reports view for consistent styling.
 */
import type { LucideIcon } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/shared/utils/cn'

export interface SalesReportsStatsCardProps {
  title: string
  value: string | number
  change?: string
  icon: LucideIcon
  colorTheme?: 'green' | 'blue' | 'amber' | 'red' | 'purple' | 'default'
  isLoading?: boolean
  className?: string
  valueFormat?: 'currency' | 'count' | 'auto'
  showNegative?: boolean
}

/** Neutral dark-page treatment for report metric cards. */
const neutralTheme = {
  icon: 'text-primary',
  value: 'text-foreground',
}

export function SalesReportsStatsCard({
  title,
  value,
  change,
  icon: Icon,
  colorTheme = 'default',
  isLoading = false,
  className,
  valueFormat = 'auto',
  showNegative = false,
}: SalesReportsStatsCardProps) {
  void colorTheme

  // Format the display value based on valueFormat
  const formatValue = (val: string | number): string => {
    if (typeof val === 'string') {
      return val
    }

    // Handle different formats
    switch (valueFormat) {
      case 'currency':
        if (showNegative && val < 0) {
          return `-£${Math.abs(val).toFixed(2)}`
        }
        return `£${val.toFixed(2)}`
      case 'count':
        return val.toString()
      case 'auto':
      default:
        // Auto-detect: if it's a number, format as currency
        return `£${val.toFixed(2)}`
    }
  }

  return (
    <Card className={cn('h-full border-border bg-card/80 shadow-sm', className)}>
      <CardHeader className="pb-2 sm:pb-3">
        <CardTitle className="flex items-center justify-between text-sm font-bold sm:text-base">
          <span className="text-muted-foreground">{title}</span>
          <Icon className={cn('h-4 w-4 sm:h-5 sm:w-5 shrink-0', neutralTheme.icon)} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-8 w-32 animate-pulse rounded bg-muted" />
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          </div>
        ) : (
          <>
            <div className={cn('text-xl font-bold sm:text-2xl', neutralTheme.value)}>
              {formatValue(value)}
            </div>
            {change && <p className="mt-2 text-xs text-muted-foreground sm:text-sm">{change}</p>}
          </>
        )}
      </CardContent>
    </Card>
  )
}
