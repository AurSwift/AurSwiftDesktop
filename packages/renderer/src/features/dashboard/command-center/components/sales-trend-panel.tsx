import { memo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { SalesTrendPoint } from '../types/command-center.types'
import { PanelShell } from './panel-shell'

interface SalesTrendPanelProps {
  data: SalesTrendPoint[]
  isLoading: boolean
}

function SalesTrendPanelComponent({ data, isLoading }: SalesTrendPanelProps) {
  const hasSales = data.some(point => point.today > 0 || point.yesterday > 0)

  return (
    <PanelShell
      title="Sales trend"
      subtitle="Today vs yesterday · Today"
      className="min-h-[430px]"
      rightSlot={
        <div className="flex flex-shrink-0 items-center gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary" />
            Today
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-slate-500" />
            Yesterday
          </span>
        </div>
      }
    >
      {isLoading ? (
        <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
          Loading trend data...
        </div>
      ) : (
        <div className="relative h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 18, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="2 6" stroke="#2a2f3a" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#71798a', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#252a34' }}
              />
              <YAxis
                tick={{ fill: '#71798a', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={44}
                domain={[0, (dataMax: number) => Math.max(4, Math.ceil(dataMax))]}
                tickFormatter={value =>
                  Number(value) >= 1000 ? `${Math.round(Number(value) / 1000)}k` : `${value}`
                }
              />
              <Tooltip
                contentStyle={{
                  border: '1px solid #2a2f3a',
                  background: '#161a22',
                  borderRadius: 12,
                  color: '#f6f2ea',
                }}
                formatter={(value: number) => [`£${Number(value).toFixed(2)}`, '']}
              />
              <Line
                type="monotone"
                dataKey="today"
                stroke="#f3b73b"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="yesterday"
                stroke="#636b7a"
                strokeDasharray="6 4"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
          {!hasSales ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <span className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-primary/45" />
                <p className="text-base font-bold text-muted-foreground">No sales yet today</p>
                <p className="mt-3 max-w-xs text-sm text-muted-foreground/70">
                  The trend will draw itself once transactions begin.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </PanelShell>
  )
}

export const SalesTrendPanel = memo(SalesTrendPanelComponent)
