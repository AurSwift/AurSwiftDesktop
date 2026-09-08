import { Download, Filter, SlidersHorizontal, View } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Pagination } from '@/components/ui/pagination'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/shared/utils/cn'

import { RoleEmptyState } from './role-empty-state'
import { RoleFilters } from './role-filters'
import { RoleTableRow } from './role-table-row'

interface Role {
  id: string
  name: string
  displayName: string
  description: string | null
  permissions: string[]
  businessId: string
  isSystemRole: boolean
  isActive: boolean
  createdAt: number
  updatedAt: number
}

interface RoleTableProps {
  roles: Role[]
  roleUserCounts: Record<string, number>
  isLoading: boolean
  searchTerm: string
  onSearchChange?: (value: string) => void
  onResetFilters?: () => void
  onViewRole: (role: Role) => void
  onEditRole: (role: Role) => void
  onDeleteRole: (role: Role) => void
  onViewUsers: (role: Role) => void
  onAddRole: () => void
  canEdit: boolean
  /** When set, pagination is controlled by parent. */
  pagination?: {
    currentPage: number
    pageSize: number
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
  }
}

type SortKey = 'name' | 'permissions' | 'users' | 'createdAt' | 'status'
type SortDirection = 'asc' | 'desc'

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function toCsvValue(value: unknown) {
  const str = String(value ?? '')
  // Escape quotes and wrap in quotes if needed
  const escaped = str.replace(/"/g, '""')
  return /[",\n]/.test(escaped) ? `"${escaped}"` : escaped
}

export function RoleTable({
  roles,
  roleUserCounts,
  isLoading,
  searchTerm,
  onSearchChange = () => undefined,
  onResetFilters,
  onViewRole,
  onEditRole,
  onDeleteRole,
  onViewUsers,
  onAddRole,
  canEdit,
  pagination: controlledPagination,
}: RoleTableProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [sortKey, setSortKey] = useState<SortKey>('createdAt')
  const [sortDir, setSortDir] = useState<SortDirection>('desc')

  const [showPermissions, setShowPermissions] = useState(true)
  const [showCreated, setShowCreated] = useState(true)
  const [showStatus, setShowStatus] = useState(true)

  const [internalPageSize, setInternalPageSize] = useState(10)
  const [internalCurrentPage, setInternalCurrentPage] = useState(1)

  const pageSize = controlledPagination?.pageSize ?? internalPageSize
  const currentPage = controlledPagination?.currentPage ?? internalCurrentPage
  const setPageSize = controlledPagination?.onPageSizeChange ?? setInternalPageSize
  const setCurrentPage = controlledPagination?.onPageChange ?? setInternalCurrentPage

  const hasActiveFilters = Boolean(searchTerm)
  const activeFilterCount = searchTerm ? 1 : 0

  const sortedRoles = useMemo(() => {
    const copy = [...roles]

    const dir = sortDir === 'asc' ? 1 : -1
    const getValue = (r: Role) => {
      switch (sortKey) {
        case 'name':
          return r.displayName.toLowerCase()
        case 'permissions':
          return r.permissions.length
        case 'users':
          return roleUserCounts[r.id] ?? 0
        case 'status':
          return r.isActive ? 1 : 0
        case 'createdAt':
        default:
          return new Date(r.createdAt).getTime()
      }
    }

    copy.sort((a, b) => {
      const av = getValue(a)
      const bv = getValue(b)
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
      return String(av).localeCompare(String(bv)) * dir
    })

    return copy
  }, [roles, sortKey, sortDir, roleUserCounts])

  const totalItems = sortedRoles.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages)
  }, [currentPage, totalPages, setCurrentPage])

  const pageRoles = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return sortedRoles.slice(start, end)
  }, [sortedRoles, currentPage, pageSize])

  const existingRoleIds = useMemo(() => new Set(roles.map(role => role.id)), [roles])
  const activeSelectedIds = useMemo(() => {
    if (selectedIds.size === 0) return selectedIds

    const next = new Set<string>()
    selectedIds.forEach(id => {
      if (existingRoleIds.has(id)) next.add(id)
    })
    return next
  }, [existingRoleIds, selectedIds])

  const pruneSelection = (ids: Set<string>) => {
    const next = new Set<string>()
    ids.forEach(id => {
      if (existingRoleIds.has(id)) next.add(id)
    })
    return next
  }

  const visibleIds = pageRoles.map(r => r.id)
  const selectedVisibleCount = visibleIds.filter(id => activeSelectedIds.has(id)).length
  const allVisibleSelected = pageRoles.length > 0 && selectedVisibleCount === pageRoles.length
  const someVisibleSelected = selectedVisibleCount > 0 && !allVisibleSelected

  const toggleSelected = (id: string) => {
    setSelectedIds(prev => {
      const next = pruneSelection(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAllVisible = () => {
    setSelectedIds(prev => {
      const next = pruneSelection(prev)
      if (allVisibleSelected) {
        visibleIds.forEach(id => next.delete(id))
      } else {
        visibleIds.forEach(id => next.add(id))
      }
      return next
    })
  }

  const handleExportCsv = () => {
    const rows = pageRoles.map(r => ({
      name: r.displayName,
      description: r.description ?? '',
      permissions: r.permissions.length,
      users: roleUserCounts[r.id] ?? 0,
      status: r.isActive ? 'Active' : 'Inactive',
      type: r.isSystemRole ? 'System' : 'Custom',
      createdAt: new Date(r.createdAt).toISOString(),
    }))

    const headers = ['Name', 'Description', 'Permissions', 'Users', 'Status', 'Type', 'Created At']
    const csv =
      headers.join(',') +
      '\n' +
      rows
        .map(r =>
          [
            toCsvValue(r.name),
            toCsvValue(r.description),
            toCsvValue(r.permissions),
            toCsvValue(r.users),
            toCsvValue(r.status),
            toCsvValue(r.type),
            toCsvValue(r.createdAt),
          ].join(',')
        )
        .join('\n')

    downloadCsv(`roles-${new Date().toISOString().slice(0, 10)}.csv`, csv)
  }

  const setSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortKey(key)
    setSortDir(key === 'createdAt' ? 'desc' : 'asc')
  }

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-6">
      <div className="flex shrink-0 flex-col gap-3 rounded-xl border border-border bg-card/80 p-3 shadow-[0_1px_0_rgba(255,255,255,0.03)] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1 lg:max-w-xl">
            <RoleFilters
              variant="miniBar"
              searchTerm={searchTerm}
              onSearchChange={onSearchChange}
              placeholder="Search roles"
            />
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-11 rounded-lg border-border bg-background/40 px-4 text-sm font-semibold text-muted-foreground hover:bg-muted/45 hover:text-foreground"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1 text-xs">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Active filters</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled>
                  Search: {searchTerm ? `"${searchTerm}"` : '—'}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={!hasActiveFilters || !onResetFilters}
                  onSelect={() => onResetFilters?.()}
                >
                  Clear filters
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-11 rounded-lg border-border bg-background/40 px-4 text-sm font-semibold text-muted-foreground hover:bg-muted/45 hover:text-foreground"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setSort('name')}>
                  Name {sortKey === 'name' ? `(${sortDir})` : ''}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort('permissions')}>
                  Permissions {sortKey === 'permissions' ? `(${sortDir})` : ''}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort('users')}>
                  Users {sortKey === 'users' ? `(${sortDir})` : ''}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort('status')}>
                  Status {sortKey === 'status' ? `(${sortDir})` : ''}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort('createdAt')}>
                  Created {sortKey === 'createdAt' ? `(${sortDir})` : ''}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {activeSelectedIds.size > 0 && (
              <div className="text-xs sm:text-sm text-muted-foreground">
                {activeSelectedIds.size} selected
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-11 rounded-lg border-border bg-background/40 px-4 text-sm font-semibold text-muted-foreground hover:bg-muted/45 hover:text-foreground"
            onClick={handleExportCsv}
            disabled={pageRoles.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-11 rounded-lg border-border bg-background/40 px-4 text-sm font-semibold text-muted-foreground hover:bg-muted/45 hover:text-foreground"
              >
                <View className="h-4 w-4 mr-2" />
                Compact
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setShowPermissions(v => !v)}>
                {showPermissions ? 'Hide' : 'Show'} permissions
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setShowCreated(v => !v)}>
                {showCreated ? 'Hide' : 'Show'} created
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setShowStatus(v => !v)}>
                {showStatus ? 'Hide' : 'Show'} status
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card/80 shadow-[0_1px_0_rgba(255,255,255,0.03)]">
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-4 text-sm text-muted-foreground">
          <span className="font-bold text-foreground">
            {totalItems} {totalItems === 1 ? 'role' : 'roles'}
          </span>
          <span className="text-border">·</span>
          <span>Select a row to manage</span>
        </div>

        <div className="w-full flex-1 min-h-0 flex flex-col">
          {isLoading ? (
            <div className="flex items-center justify-center flex-1 min-h-[200px]">
              <div className="text-xs sm:text-sm text-muted-foreground">Loading roles...</div>
            </div>
          ) : roles.length === 0 ? (
            <div className="p-4 sm:p-6 flex-1">
              <RoleEmptyState searchTerm={searchTerm} onAddRole={onAddRole} />
            </div>
          ) : (
            <>
              <div className="flex-1 min-h-0 overflow-auto">
                <Table className="min-w-[900px]">
                  <TableHeader className="sticky top-0 z-10 bg-card">
                    <TableRow className="border-border bg-card hover:bg-card">
                      <TableHead className="h-14 w-16 px-4">
                        <Checkbox
                          checked={
                            allVisibleSelected
                              ? true
                              : someVisibleSelected
                                ? 'indeterminate'
                                : false
                          }
                          onCheckedChange={toggleSelectAllVisible}
                          aria-label="Select all visible rows"
                        />
                      </TableHead>
                      <TableHead
                        className={cn(
                          'h-14 text-xs font-bold uppercase text-muted-foreground',
                          'cursor-pointer select-none'
                        )}
                        onClick={() => setSort('name')}
                      >
                        Role
                      </TableHead>
                      {showPermissions && (
                        <TableHead
                          className={cn(
                            'hidden h-14 text-xs font-bold uppercase text-muted-foreground sm:table-cell',
                            'cursor-pointer select-none'
                          )}
                          onClick={() => setSort('permissions')}
                        >
                          Permissions
                        </TableHead>
                      )}
                      <TableHead
                        className={cn(
                          'h-14 text-xs font-bold uppercase text-muted-foreground',
                          'cursor-pointer select-none'
                        )}
                        onClick={() => setSort('users')}
                      >
                        Users
                      </TableHead>
                      {showCreated && (
                        <TableHead
                          className={cn(
                            'hidden h-14 text-xs font-bold uppercase text-muted-foreground md:table-cell',
                            'cursor-pointer select-none'
                          )}
                          onClick={() => setSort('createdAt')}
                        >
                          Created
                        </TableHead>
                      )}
                      {showStatus && (
                        <TableHead
                          className={cn(
                            'h-14 text-xs font-bold uppercase text-muted-foreground',
                            'cursor-pointer select-none'
                          )}
                          onClick={() => setSort('status')}
                        >
                          Status
                        </TableHead>
                      )}
                      <TableHead className="h-14 w-16 text-right text-xs font-bold uppercase text-muted-foreground" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageRoles.map(role => (
                      <RoleTableRow
                        key={role.id}
                        role={role}
                        userCount={roleUserCounts[role.id] ?? 0}
                        selected={activeSelectedIds.has(role.id)}
                        onToggleSelected={toggleSelected}
                        showPermissions={showPermissions}
                        showCreated={showCreated}
                        showStatus={showStatus}
                        onView={onViewRole}
                        onEdit={onEditRole}
                        onDelete={onDeleteRole}
                        onViewUsers={onViewUsers}
                        canEdit={canEdit}
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="shrink-0 border-t border-border bg-card">
                <div className="px-3 sm:px-4 py-2 text-xs sm:text-sm text-muted-foreground flex items-center justify-between gap-3">
                  <span>
                    {activeSelectedIds.size} of {totalItems} row(s) selected
                  </span>
                  <span className="hidden sm:inline">
                    Page {currentPage} of {totalPages}
                  </span>
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={totalItems}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={size => {
                    setPageSize(size)
                    setCurrentPage(1)
                  }}
                  showPageSizeSelector={true}
                  showPageInfo={false}
                  variant="dark"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
