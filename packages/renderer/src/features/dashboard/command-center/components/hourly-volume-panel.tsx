import { memo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import type { HourlyVolumePoint } from '../types/command-center.types'
import { PanelShell } from './panel-shell'

interface HourlyVolumePanelProps {
  data: HourlyVolumePoint[]
  isLoading: boolean
}

function HourlyVolumePanelComponent({ data, isLoading }: HourlyVolumePanelProps) {
  return (
    <PanelShell title="Hourly volume" subtitle="Transactions per hour" className="min-h-[330px]">
      {isLoading ? (
        <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
          Loading hourly volume...
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
          No hourly volume data available.
        </div>
      ) : (
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 14, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="2 6" stroke="#2a2f3a" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#71798a', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#252a34' }}
                interval={1}
              />
              <YAxis
                tick={{ fill: '#71798a', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                domain={[0, (dataMax: number) => Math.max(4, Math.ceil(dataMax))]}
              />
              <Tooltip
                contentStyle={{
                  border: '1px solid #2a2f3a',
                  background: '#161a22',
                  borderRadius: 12,
                  color: '#f6f2ea',
                }}
              />
              <Bar
                dataKey="volume"
                radius={[8, 8, 0, 0]}
                fill="#f3b73b"
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </PanelShell>
  )
}

export const HourlyVolumePanel = memo(HourlyVolumePanelComponent)
