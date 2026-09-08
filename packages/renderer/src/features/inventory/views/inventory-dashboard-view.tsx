import {
  AlertCircle,
  Check,
  ChevronRight,
  Clock3,
  Layers3,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Tag,
} from 'lucide-react'
import React, { useCallback, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/shared/utils/cn'

interface ProductDashboardViewProps {
  productStats: {
    totalProducts: number
    activeProducts: number
    inactiveProducts: number
    lowStockCount: number
    outOfStockCount: number
    totalInventoryValue: number
  }
  categoryCount: number
  onBack: () => void
  onManageProducts: () => void
  onManageCategories: () => void
  onAddProduct: () => void
  onManageBatches?: () => void
}

interface MetricCardProps {
  label: string
  value: string
  detail: string
  icon: React.ComponentType<{ className?: string }>
}

interface ActionRowProps {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  onClick: () => void
  disabled: boolean
}

const inventoryPanel =
  'rounded-[8px] border border-[#292f3a] bg-[#1a1f29] shadow-[inset_0_1px_0_rgba(255,255,255,0.025)]'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)

const MetricCard: React.FC<MetricCardProps> = ({ label, value, detail, icon: Icon }) => (
  <section className={cn(inventoryPanel, 'min-h-[156px] p-6')}>
    <div className="flex h-full items-start justify-between gap-5">
      <div className="min-w-0">
        <p className="font-mono text-sm font-semibold uppercase text-[#8e96a6]">{label}</p>
        <p className="mt-7 truncate font-mono text-4xl font-bold leading-none text-[#f5f0e8]">
          {value}
        </p>
        <p className="mt-6 text-base text-[#8e96a6]">{detail}</p>
      </div>
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[8px] border border-[#604f2b] bg-[#302c24] text-[#f0b73e]">
        <Icon className="h-6 w-6" />
      </div>
    </div>
  </section>
)

const ActionRow: React.FC<ActionRowProps> = ({
  title,
  description,
  icon: Icon,
  onClick,
  disabled,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="flex min-h-[88px] w-full items-center gap-5 rounded-[8px] border border-[#29303b] bg-[#151a23] px-5 text-left transition-colors hover:border-[#54452b] hover:bg-[#181f29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0b73e]/55 disabled:cursor-not-allowed disabled:opacity-60"
  >
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] bg-[#302b22] text-[#f0b73e]">
      <Icon className="h-6 w-6" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-lg font-semibold text-[#f4f0e8]">{title}</span>
      <span className="mt-1 block text-base text-[#8e96a6]">{description}</span>
    </span>
    <ChevronRight className="h-6 w-6 shrink-0 text-[#8e96a6]" />
  </button>
)

const ProductDashboardView: React.FC<ProductDashboardViewProps> = ({
  productStats,
  categoryCount,
  onBack,
  onManageProducts,
  onManageCategories,
  onAddProduct,
  onManageBatches,
}) => {
  const [navigating, setNavigating] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const hasProducts = productStats.totalProducts > 0
  const hasLowStock = productStats.lowStockCount > 0

  const handleNavigate = useCallback(
    (handler?: () => void) => {
      if (navigating || !handler) return
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      setNavigating(true)
      handler()
      timeoutRef.current = setTimeout(() => setNavigating(false), 300)
    },
    [navigating]
  )

  const metrics = [
    {
      label: 'Total products',
      value: productStats.totalProducts.toLocaleString('en-GB'),
      detail: `${productStats.activeProducts.toLocaleString('en-GB')} active`,
      icon: Package,
    },
    {
      label: 'Categories',
      value: categoryCount.toLocaleString('en-GB'),
      detail: 'Menu categories',
      icon: Layers3,
    },
    {
      label: 'Low stock items',
      value: productStats.lowStockCount.toLocaleString('en-GB'),
      detail: 'Need restocking',
      icon: AlertCircle,
    },
    {
      label: 'Inventory value',
      value: formatCurrency(productStats.totalInventoryValue),
      detail: 'Total stock value',
      icon: PackageCheck,
    },
  ]

  return (
    <div className="flex min-h-full w-full flex-1 flex-col overflow-auto bg-[#0f1319] px-7 py-10 text-[#f4f0e8]">
      <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-9">
        <header className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-3 font-mono text-sm font-bold uppercase text-[#f0b73e] transition-colors hover:text-[#ffd06d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0b73e]/55"
            >
              <span className="h-3 w-3 rounded-full bg-[#f0b73e]" aria-hidden="true" />
              Store operations / Inventory
            </button>
            <h1 className="mt-7 font-mono text-4xl font-bold leading-tight text-[#f4f0e8] sm:text-5xl">
              Product &amp; menu management
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-[#9aa1ad]">
              Keep your catalog, stock levels and expiry controls in one place.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between xl:justify-end">
            <div className="font-mono text-sm">
              <p className="uppercase text-[#8e96a6]">Inventory sync</p>
              <p className="mt-1 text-[#f4f0e8]">No sync has run</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-14 rounded-[8px] border-[#292f3a] bg-[#1a1f29] px-5 text-base font-semibold text-[#8e96a6] hover:border-[#3a4351] hover:bg-[#202633] hover:text-[#f4f0e8]"
              >
                <RefreshCw className="h-5 w-5" />
                Refresh
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-14 rounded-[8px] border-[#292f3a] bg-[#1a1f29] px-5 text-base font-semibold text-[#8e96a6] hover:border-[#3a4351] hover:bg-[#202633] hover:text-[#f4f0e8]"
              >
                <SlidersHorizontal className="h-5 w-5" />
                Compact
              </Button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map(metric => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_1fr]">
          <section className={cn(inventoryPanel, 'p-7')}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-mono text-2xl font-bold text-[#f4f0e8]">Quick actions</h2>
                <p className="mt-3 text-base text-[#8e96a6]">Common inventory workflows</p>
              </div>
              <span className="rounded-full border border-[#604f2b] bg-[#302b22] px-4 py-2 font-mono text-sm font-bold uppercase text-[#f0b73e]">
                Ready
              </span>
            </div>

            <div className="mt-7 space-y-3">
              <ActionRow
                title="Manage products"
                description="Create, edit and organize your catalog"
                icon={Package}
                onClick={() => handleNavigate(onManageProducts)}
                disabled={navigating}
              />
              <ActionRow
                title="Manage categories"
                description="Shape the menu structure customers see"
                icon={Tag}
                onClick={() => handleNavigate(onManageCategories)}
                disabled={navigating}
              />
              <ActionRow
                title="Batch & expiry management"
                description="Track lots, dates and stock rotation"
                icon={Clock3}
                onClick={() => handleNavigate(onManageBatches)}
                disabled={navigating || !onManageBatches}
              />
            </div>
          </section>

          <section className={cn(inventoryPanel, 'p-7')}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-mono text-2xl font-bold text-[#f4f0e8]">Low stock alerts</h2>
                <p className="mt-3 text-base text-[#8e96a6]">Items that need a restock decision</p>
              </div>
              <AlertCircle
                className={cn(
                  'h-7 w-7 shrink-0',
                  hasLowStock ? 'text-[#f0b73e]' : 'text-[#8e96a6]'
                )}
              />
            </div>

            <div className="mt-7 flex min-h-[268px] items-center justify-center rounded-[8px] border border-dashed border-[#29303b] bg-[#171922] p-8 text-center">
              {hasLowStock ? (
                <div className="max-w-md">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#604f2b] bg-[#302b22] text-[#f0b73e]">
                    <AlertCircle className="h-7 w-7" />
                  </div>
                  <p className="mt-6 text-lg font-semibold text-[#f4f0e8]">
                    {productStats.lowStockCount.toLocaleString('en-GB')} product
                    {productStats.lowStockCount === 1 ? '' : 's'} need attention
                  </p>
                  <p className="mt-3 text-base leading-7 text-[#8e96a6]">
                    Review low stock items and update reorder decisions before they affect sales.
                  </p>
                  <Button
                    type="button"
                    onClick={() => handleNavigate(onManageProducts)}
                    disabled={navigating}
                    className="mt-6 h-12 rounded-[8px] bg-[#f0b73e] px-6 font-semibold text-[#15100a] hover:bg-[#ffc85f]"
                  >
                    View low stock products
                  </Button>
                </div>
              ) : (
                <div className="max-w-md">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#604f2b] bg-[#302b22] text-[#f0b73e]">
                    <Check className="h-7 w-7" />
                  </div>
                  <p className="mt-6 text-lg font-semibold text-[#f4f0e8]">
                    All products are well stocked
                  </p>
                  <p className="mt-3 text-base leading-7 text-[#8e96a6]">
                    Alerts will appear here when an item drops below its reorder threshold.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        <section
          className={cn(
            inventoryPanel,
            'relative flex min-h-[390px] items-center justify-center overflow-hidden p-8'
          )}
        >
          <div className="max-w-2xl text-center">
            <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[8px] border border-[#604f2b] bg-[#302b22] text-[#f0b73e]">
              <Package className="h-8 w-8" />
            </div>
            <p className="mt-7 font-mono text-sm font-bold uppercase text-[#f0b73e]">
              Catalog workspace
            </p>
            <h2 className="mt-5 font-mono text-3xl font-bold text-[#f4f0e8]">
              {hasProducts ? 'Your inventory command center is ready' : 'Your inventory is clear'}
            </h2>
            <p className="mx-auto mt-5 max-w-[680px] text-lg leading-8 text-[#8e96a6]">
              {hasProducts
                ? 'Open the catalog to maintain product details, price points, stock controls and menu availability.'
                : 'There are no products in this store yet. Start with your first catalog item and this space will become your daily stock command center.'}
            </p>
            <Button
              type="button"
              onClick={() => handleNavigate(hasProducts ? onManageProducts : onAddProduct)}
              disabled={navigating}
              className="mt-8 h-14 rounded-[8px] bg-[#f0b73e] px-7 text-base font-bold text-[#15100a] hover:bg-[#ffc85f]"
            >
              <Plus className="h-5 w-5" />
              {hasProducts ? 'Manage product catalog' : 'Add your first product'}
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default React.memo(ProductDashboardView)
