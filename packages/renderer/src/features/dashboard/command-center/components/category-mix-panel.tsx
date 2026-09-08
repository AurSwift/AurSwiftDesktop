import { memo } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

import { CATEGORY_MIX_COLORS } from '../constants/command-center-defaults'
import type { CategoryMixItem } from '../types/command-center.types'
import { PanelShell } from './panel-shell'

interface CategoryMixPanelProps {
  data: CategoryMixItem[]
  isLoading: boolean
}

function CategoryMixPanelComponent({ data, isLoading }: CategoryMixPanelProps) {
  return (
    <PanelShell
      title="Categories"
      subtitle="Revenue distribution"
      className="flex min-h-[330px] flex-col"
    >
      {isLoading ? (
        <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
          Loading category mix...
        </div>
      ) : data.length === 0 ? (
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
          <div className="relative max-w-xs text-center">
            <span className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-primary/40" />
            <p className="text-base font-bold text-muted-foreground">Nothing to distribute</p>
            <p className="mt-3 text-sm text-muted-foreground/70">
              Revenue categories will show as your store moves.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_150px]">
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  contentStyle={{
                    border: '1px solid #2a2f3a',
                    background: '#161a22',
                    borderRadius: 12,
                    color: '#f6f2ea',
                  }}
                  formatter={(value: number) => [`${Number(value).toFixed(1)}%`, 'Share']}
                />
                <Pie
                  data={data}
                  dataKey="percentage"
                  nameKey="label"
                  innerRadius={50}
                  outerRadius={76}
                  stroke="#1b1e26"
                  strokeWidth={2}
                  paddingAngle={2}
                  isAnimationActive={false}
                >
                  {data.map((item, index) => (
                    <Cell
                      key={item.id}
                      fill={CATEGORY_MIX_COLORS[index % CATEGORY_MIX_COLORS.length]}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="h-[220px] min-h-0 space-y-2 overflow-y-auto pr-1">
            {data.map((item, index) => (
              <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="inline-flex min-w-0 items-center gap-2 text-foreground">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: CATEGORY_MIX_COLORS[index % CATEGORY_MIX_COLORS.length],
                    }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {item.percentage.toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </PanelShell>
  )
}

export const CategoryMixPanel = memo(CategoryMixPanelComponent)
