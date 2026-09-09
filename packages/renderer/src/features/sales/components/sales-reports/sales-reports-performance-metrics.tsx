/**
 * Sales Reports Performance Metrics
 *
 * Displays performance metrics including transactions per hour,
 * average basket size, and payment method breakdown.
 */
import { Clock, ShoppingCart, TrendingUp } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/shared/utils/cn'

export interface PerformanceMetrics {
  transactionsPerHour: number
  averageBasketSize: number
  cashVsCardRatio?: {
    cash: number
    card: number
    mixed: number
  }
}

export interface SalesReportsPerformanceMetricsProps {
  metrics: PerformanceMetrics | null
  isLoading?: boolean
  className?: string
}

export function SalesReportsPerformanceMetrics({
  metrics,
  isLoading = false,
  className,
}: SalesReportsPerformanceMetricsProps) {
  if (isLoading) {
    return (
      <Card className={cn('border-border bg-card/80', className)}>
        <CardHeader>
          <CardTitle className="text-base font-bold text-foreground sm:text-lg">
            Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                <div className="h-6 w-24 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!metrics) {
    return (
      <Card className={cn('border-border bg-card/80', className)}>
        <CardHeader>
          <CardTitle className="text-base font-bold text-foreground sm:text-lg">
            Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="py-6 text-center text-muted-foreground">
            <p className="text-sm">No performance data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalPayments =
    (metrics.cashVsCardRatio?.cash || 0) +
    (metrics.cashVsCardRatio?.card || 0) +
    (metrics.cashVsCardRatio?.mixed || 0)
  const cashPercentage =
    totalPayments > 0 ? ((metrics.cashVsCardRatio?.cash || 0) / totalPayments) * 100 : 0
  const cardPercentage =
    totalPayments > 0 ? ((metrics.cashVsCardRatio?.card || 0) / totalPayments) * 100 : 0
  const mixedPercentage =
    totalPayments > 0 ? ((metrics.cashVsCardRatio?.mixed || 0) / totalPayments) * 100 : 0

  return (
    <Card className={cn('border-border bg-card/80 shadow-sm', className)}>
      <CardHeader>
        <CardTitle className="text-base font-bold text-foreground sm:text-lg">
          Performance Metrics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Transactions Per Hour */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Transactions per hour:</span>
            </div>
            <span className="font-medium text-foreground">
              {metrics.transactionsPerHour.toFixed(1)}
            </span>
          </div>

          {/* Average Basket Size */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Average basket size:</span>
            </div>
            <span className="font-medium text-foreground">
              £{metrics.averageBasketSize.toFixed(2)}
            </span>
          </div>

          {/* Cash vs Card Ratio */}
          {metrics.cashVsCardRatio && totalPayments > 0 && (
            <div className="border-t border-border pt-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-foreground">
                  Payment Method Breakdown
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Cash:</span>
                  <span className="font-medium text-foreground">{cashPercentage.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Card:</span>
                  <span className="font-medium text-foreground">{cardPercentage.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Mixed:</span>
                  <span className="font-medium text-foreground">{mixedPercentage.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
