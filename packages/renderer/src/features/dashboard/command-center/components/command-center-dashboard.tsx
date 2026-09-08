import { AlertTriangle } from 'lucide-react'

import { COMMAND_CENTER_THEME } from '../constants/command-center-theme'
import { useCommandCenterData } from '../hooks/use-command-center-data'
import { useDashboardActionShortcuts } from '../hooks/use-dashboard-action-shortcuts'
import { CategoryMixPanel } from './category-mix-panel'
import { CommandCenterHeader } from './command-center-header'
import { HourlyVolumePanel } from './hourly-volume-panel'
import { KpiGrid } from './kpi-grid'
import { LiveActivityPanel } from './live-activity-panel'
import { QuickActionsBar } from './quick-actions-bar'
import { SalesTrendPanel } from './sales-trend-panel'
import { TopSellersPanel } from './top-sellers-panel'

export function CommandCenterDashboard() {
  const model = useCommandCenterData()

  useDashboardActionShortcuts(model.quickActions)

  return (
    <section className="min-h-full">
      <div
        className={`${COMMAND_CENTER_THEME.container} w-full space-y-8 px-6 py-10 pb-16 lg:px-8 xl:px-10`}
        data-testid="command-center-dashboard"
      >
        <CommandCenterHeader
          period={model.period}
          periodOptions={model.periodOptions}
          isRefreshing={model.isRefreshing}
          onPeriodChange={model.onPeriodChange}
          onRefresh={model.onRefresh}
        />

        {model.isDegraded ? (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              The dashboard is running in degraded mode. Some panels are using fallback data.
            </span>
          </div>
        ) : null}

        <KpiGrid metrics={model.metrics} />
        <QuickActionsBar actions={model.quickActions} />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.9fr)_minmax(360px,1fr)]">
          <SalesTrendPanel data={model.salesTrend} isLoading={model.isLoading} />
          <LiveActivityPanel items={model.liveActivity} isLoading={model.isLoading} />
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <TopSellersPanel items={model.topSellers} isLoading={model.isLoading} />
          <HourlyVolumePanel data={model.hourlyVolume} isLoading={model.isLoading} />
          <CategoryMixPanel data={model.categoryMix} isLoading={model.isLoading} />
        </div>
      </div>
    </section>
  )
}
