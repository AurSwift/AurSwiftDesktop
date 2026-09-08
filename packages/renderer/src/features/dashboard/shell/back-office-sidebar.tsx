import { ChevronLeft, Home, MoreHorizontal, Search } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  type SystemSettingsExtraActionId,
  TOPBAR_USER_ACTIONS,
} from '@/features/dashboard/config/system-settings-actions'
import { useOptionalDashboardActions } from '@/features/dashboard/context'
import { useAuth } from '@/shared/hooks'
import { getUserDisplayName } from '@/shared/utils/auth'
import { cn } from '@/shared/utils/cn'
import { getUserRoleName } from '@/shared/utils/rbac-helpers'

import type { SidebarActionItem, SidebarGroupConfig, SidebarLayoutMode } from './sidebar-menu.types'

interface BackOfficeSidebarProps {
  groups: SidebarGroupConfig[]
  layoutMode: SidebarLayoutMode
  isMobileDrawerOpen: boolean
  onMobileDrawerOpenChange: (open: boolean) => void
  onActionClick: (item: SidebarActionItem) => void
  onToggleSidebarCollapsed: () => void
}

const CATEGORY_ORDER: SidebarGroupConfig['category'][] = [
  'management',
  'actions',
  'reports',
  'settings',
  'stats',
]

const CATEGORY_LABELS: Record<SidebarGroupConfig['category'], string> = {
  management: 'Store Management',
  actions: 'Operations',
  reports: 'Analytics',
  settings: 'System Settings',
  stats: 'Insights',
}

const ACTION_LABELS: Record<string, string> = {
  'user-management:manage-users': 'Manage users',
  'user-management:role-permissions': 'Role permissions',
  'user-management:user-role-assignment': 'User role assignment',
  'user-management:staff-schedules': 'Staff schedules',
  'management-actions:apply-discount': 'Apply discount',
  'management-actions:manage-inventory': 'Manage inventory',
  'management-actions:sales-reports': 'Sales reports',
  'time-breaks:break-policies': 'Break policies',
  'time-breaks:time-break-reports': 'Time & break reports',
  'advanced-reporting-analytics:staff-reports': 'Staff reports',
  'advanced-reporting-analytics:inventory-reports': 'Inventory reports',
  'advanced-reporting-analytics:business-intelligence': 'Business intelligence',
  'system-settings:general-settings': 'System settings',
}

interface SidebarSection {
  category: SidebarGroupConfig['category']
  label: string
  items: SidebarActionItem[]
}

function buildSidebarSections(groups: SidebarGroupConfig[]): SidebarSection[] {
  const groupedItems = new Map<SidebarGroupConfig['category'], SidebarActionItem[]>()

  for (const group of groups) {
    const existingItems = groupedItems.get(group.category) ?? []
    groupedItems.set(group.category, [...existingItems, ...group.items])
  }

  return CATEGORY_ORDER.map(category => ({
    category,
    label: CATEGORY_LABELS[category],
    items: groupedItems.get(category) ?? [],
  })).filter(section => section.items.length > 0)
}

function getDisplayLabel(item: SidebarActionItem) {
  return ACTION_LABELS[item.key] ?? item.label
}

function flattenSidebarItems(groups: SidebarGroupConfig[]) {
  return buildSidebarSections(groups).flatMap(section =>
    section.items.map(item => ({
      item,
      sectionLabel: section.label,
    }))
  )
}

function SidebarActionButton({
  item,
  onSelect,
  compact = false,
}: {
  item: SidebarActionItem
  onSelect: (item: SidebarActionItem) => void
  compact?: boolean
}) {
  const isDisabled = item.state === 'disabled'
  const Icon = item.icon
  const label = getDisplayLabel(item)

  const button = (
    <button
      type="button"
      onClick={() => onSelect(item)}
      disabled={isDisabled}
      title={isDisabled ? item.disabledReason : undefined}
      className={cn(
        'group flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-[0.9rem] font-semibold leading-none transition-colors',
        'text-sidebar-foreground hover:bg-muted/50 hover:text-foreground',
        compact && 'h-8 gap-2 rounded-lg px-2.5 text-[0.8rem]',
        item.isActive &&
          'border-l-[3px] border-sidebar-primary bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        isDisabled &&
          'cursor-not-allowed text-sidebar-foreground/55 hover:bg-transparent hover:text-sidebar-foreground/55'
      )}
    >
      <Icon
        className={cn('h-[1.05rem] w-[1.05rem] shrink-0 text-current', compact && 'h-4 w-4')}
        strokeWidth={2.1}
      />
      <span className="min-w-0 truncate">{label}</span>
    </button>
  )

  if (isDisabled && item.disabledReason) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="right">{item.disabledReason}</TooltipContent>
      </Tooltip>
    )
  }

  return button
}

function SidebarEmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-sidebar-border bg-muted/35 p-4 text-sm text-sidebar-foreground">
      No menu items available for your account.
    </div>
  )
}

function SidebarSectionList({
  groups,
  onActionClick,
  compactActions = false,
}: {
  groups: SidebarGroupConfig[]
  onActionClick: (item: SidebarActionItem) => void
  compactActions?: boolean
}) {
  const sections = buildSidebarSections(groups)
  const settingsSection = sections.find(section => section.category === 'settings')
  const primarySections = sections.filter(section => section.category !== 'settings')

  if (sections.length === 0) {
    return <SidebarEmptyState />
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className={cn('space-y-5', compactActions && 'space-y-3')}>
        {primarySections.map(section => (
          <section key={section.category} className="space-y-2.5" aria-label={section.label}>
            <p className="px-3 text-xs font-bold uppercase text-sidebar-foreground/60">
              {section.label}
            </p>

            <div className="space-y-1">
              {section.items.map(item => (
                <SidebarActionButton
                  key={item.key}
                  item={item}
                  onSelect={onActionClick}
                  compact={compactActions}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {settingsSection ? (
        <section
          className="mt-auto border-t border-sidebar-border pt-3"
          aria-label={settingsSection.label}
        >
          <div className="space-y-1">
            {settingsSection.items.map(item => (
              <SidebarActionButton
                key={item.key}
                item={item}
                onSelect={onActionClick}
                compact={compactActions}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

function SidebarBrand({
  collapsed = false,
  onToggleSidebarCollapsed,
}: {
  collapsed?: boolean
  onToggleSidebarCollapsed: () => void
}) {
  if (collapsed) {
    return (
      <div className="flex justify-center border-b border-sidebar-border px-2 py-3">
        <button
          type="button"
          onClick={onToggleSidebarCollapsed}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-sidebar-primary/35 bg-sidebar-accent text-sidebar-primary"
          aria-label="Expand sidebar"
          title="Expand sidebar"
        >
          <Home className="h-5 w-5" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 px-3.5 py-3.5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sidebar-primary/35 bg-sidebar-accent text-sidebar-primary shadow-[0_0_0_1px_rgba(243,183,59,0.06)]">
        <Home className="h-5 w-5" strokeWidth={2.3} />
      </div>

      <button
        type="button"
        onClick={onToggleSidebarCollapsed}
        className="flex min-w-0 flex-1 items-center justify-between gap-2.5 rounded-lg text-left text-foreground"
        aria-label="Collapse sidebar"
        title="Collapse sidebar"
      >
        <span className="min-w-0 truncate text-[1.12rem] font-bold tracking-normal">AurSwift</span>
        <ChevronLeft className="h-5 w-5 shrink-0 text-sidebar-foreground" />
      </button>
    </div>
  )
}

function SidebarSearchBox() {
  return (
    <div className="px-2.5 pb-4">
      <div className="flex h-11 items-center gap-2.5 rounded-xl bg-muted px-3.5 text-sidebar-foreground/75">
        <Search className="h-5 w-5 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-sm font-medium">Search workspace</span>
        <span className="rounded-lg border border-sidebar-border bg-background/35 px-2 py-1 text-xs font-medium text-sidebar-foreground/75">
          ⌘K
        </span>
      </div>
    </div>
  )
}

function getUserInitials(displayName: string) {
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')

  return initials || 'AU'
}

function SidebarUserFooter() {
  const { user } = useAuth()
  const dashboardActions = useOptionalDashboardActions()
  const displayName = user ? getUserDisplayName(user) : 'Admin User'
  const roleName = user ? getUserRoleName(user) : 'admin'
  const initials = getUserInitials(displayName)

  const handleUserAction = (actionId: SystemSettingsExtraActionId) => {
    dashboardActions?.handleActionClick('system-settings', actionId)
  }

  return (
    <div className="border-t border-sidebar-border px-3.5 py-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sidebar-primary/45 bg-sidebar-accent text-xs font-bold text-sidebar-primary">
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold leading-tight text-foreground">{displayName}</p>
          <p className="mt-1 truncate text-xs font-semibold leading-tight text-sidebar-foreground">
            {roleName || 'admin'}
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sidebar-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="User menu"
              title="User menu"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="top"
            className="w-48 border-sidebar-border bg-popover text-popover-foreground"
          >
            {TOPBAR_USER_ACTIONS.map(action => {
              const Icon = action.icon
              return (
                <DropdownMenuItem key={action.id} onSelect={() => handleUserAction(action.id)}>
                  <Icon className="h-4 w-4" />
                  <span>{action.label}</span>
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

function CollapsedSidebarUserFooter() {
  const { user } = useAuth()
  const dashboardActions = useOptionalDashboardActions()
  const displayName = user ? getUserDisplayName(user) : 'Admin User'
  const roleName = user ? getUserRoleName(user) : 'admin'
  const initials = getUserInitials(displayName)

  const handleUserAction = (actionId: SystemSettingsExtraActionId) => {
    dashboardActions?.handleActionClick('system-settings', actionId)
  }

  return (
    <div className="border-t border-sidebar-border px-2 py-3">
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-sidebar-primary/45 bg-sidebar-accent text-sm font-bold text-sidebar-primary transition-colors hover:bg-muted hover:text-sidebar-accent-foreground"
                aria-label="User menu"
                title="User menu"
              >
                {initials}
              </button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">
            {displayName}
            <span className="ml-2 text-sidebar-foreground/70">{roleName || 'admin'}</span>
          </TooltipContent>
        </Tooltip>

        <DropdownMenuContent
          align="start"
          side="right"
          className="w-48 border-sidebar-border bg-popover text-popover-foreground"
        >
          {TOPBAR_USER_ACTIONS.map(action => {
            const Icon = action.icon
            return (
              <DropdownMenuItem key={action.id} onSelect={() => handleUserAction(action.id)}>
                <Icon className="h-4 w-4" />
                <span>{action.label}</span>
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function ExpandedSidebarContent({
  groups,
  onActionClick,
  onToggleSidebarCollapsed,
  compactActions = false,
}: {
  groups: SidebarGroupConfig[]
  onActionClick: (item: SidebarActionItem) => void
  onToggleSidebarCollapsed: () => void
  compactActions?: boolean
}) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
      <SidebarBrand onToggleSidebarCollapsed={onToggleSidebarCollapsed} />
      <SidebarSearchBox />

      <div
        className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-4"
        data-testid="sidebar-scroll-region"
      >
        <SidebarSectionList
          groups={groups}
          onActionClick={onActionClick}
          compactActions={compactActions}
        />
      </div>

      <SidebarUserFooter />
    </div>
  )
}

function CollapsedSidebarContent({
  groups,
  onActionClick,
  onToggleSidebarCollapsed,
}: {
  groups: SidebarGroupConfig[]
  onActionClick: (item: SidebarActionItem) => void
  onToggleSidebarCollapsed: () => void
}) {
  const items = flattenSidebarItems(groups)

  return (
    <div className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
      <SidebarBrand collapsed onToggleSidebarCollapsed={onToggleSidebarCollapsed} />

      <div className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto px-2 py-3">
        {items.map(({ item, sectionLabel }) => {
          const Icon = item.icon
          const label = getDisplayLabel(item)
          const isDisabled = item.state === 'disabled'
          const iconButton = (
            <button
              type="button"
              onClick={() => onActionClick(item)}
              disabled={isDisabled}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl text-sidebar-foreground transition-colors hover:bg-muted hover:text-foreground',
                item.isActive &&
                  'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                isDisabled &&
                  'cursor-not-allowed text-sidebar-foreground/45 hover:bg-transparent hover:text-sidebar-foreground/45'
              )}
              aria-label={label}
              title={isDisabled ? item.disabledReason : label}
            >
              <Icon className="h-5 w-5" strokeWidth={2.1} />
            </button>
          )

          return (
            <Tooltip key={item.key}>
              <TooltipTrigger asChild>{iconButton}</TooltipTrigger>
              <TooltipContent side="right">
                {label}
                <span className="ml-2 text-sidebar-foreground/70">{sectionLabel}</span>
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>

      <CollapsedSidebarUserFooter />
    </div>
  )
}

export function BackOfficeSidebar({
  groups,
  layoutMode,
  isMobileDrawerOpen,
  onMobileDrawerOpenChange,
  onActionClick,
  onToggleSidebarCollapsed,
}: BackOfficeSidebarProps) {
  if (layoutMode === 'mobile-drawer') {
    return (
      <Sheet open={isMobileDrawerOpen} onOpenChange={onMobileDrawerOpenChange}>
        <SheetContent
          side="left"
          className="flex w-72 max-w-[96vw] flex-col border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Back Office Navigation</SheetTitle>
          </SheetHeader>

          <ExpandedSidebarContent
            groups={groups}
            onActionClick={onActionClick}
            onToggleSidebarCollapsed={onToggleSidebarCollapsed}
            compactActions
          />
        </SheetContent>
      </Sheet>
    )
  }

  const isCollapsed = layoutMode === 'collapsed'

  return (
    <aside
      className={cn(
        'hidden h-full shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-in-out md:flex',
        isCollapsed ? 'w-16' : 'w-72'
      )}
    >
      {isCollapsed ? (
        <CollapsedSidebarContent
          groups={groups}
          onActionClick={onActionClick}
          onToggleSidebarCollapsed={onToggleSidebarCollapsed}
        />
      ) : (
        <ExpandedSidebarContent
          groups={groups}
          onActionClick={onActionClick}
          onToggleSidebarCollapsed={onToggleSidebarCollapsed}
        />
      )}
    </aside>
  )
}
