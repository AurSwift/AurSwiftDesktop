import { flexRender } from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { Calendar, Download, Filter, Mail, Search, SlidersHorizontal, View, X } from 'lucide-react'
import { useMemo } from 'react'

import {
  ColumnHeader,
  TableRowActions,
  columnHelpers,
  exportTableToCSV,
  useDataTable,
} from '@/components/data-table'
import type { FilterOption } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Pagination } from '@/components/ui/pagination'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { UserAvatar } from '@/components/user-avatar'
import { getUserRoleDisplayName } from '@/shared/utils/rbac-helpers'

import type { StaffUser } from '../schemas/types'
import { getStaffDisplayName } from '../utils/user-helpers'
import { EmptyState } from './empty-state'

interface UserDataTableProps {
  users: StaffUser[]
  isLoading: boolean
  searchTerm: string
  onSearchChange: (value: string) => void
  filterRole: string
  roleOptions: FilterOption[]
  onViewUser: (user: StaffUser) => void
  onEditUser: (user: StaffUser) => void
  onDeleteUser: (userId: string, userName: string) => void
  onAddUser: () => void
  /** When set, pagination is controlled by parent (e.g. shown in mini bar). */
  pagination?: {
    currentPage: number
    pageSize: number
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
  }
}

/**
 * User Data Table Component
 * Uses the new reusable DataTable system
 */
export function UserDataTable({
  users,
  isLoading,
  searchTerm,
  onSearchChange,
  filterRole,
  roleOptions,
  onViewUser,
  onEditUser,
  onDeleteUser,
  onAddUser,
  pagination: controlledPagination,
}: UserDataTableProps) {
  // Define columns
  const columns = useMemo<ColumnDef<StaffUser>[]>(
    () => [
      // Selection column
      columnHelpers.selection<StaffUser>(),

      // Staff member column with avatar
      {
        accessorKey: 'name',
        id: 'name',
        header: ({ column }) => <ColumnHeader column={column} title="Staff Member" />,
        cell: ({ row }) => {
          const user = row.original
          const displayName = getStaffDisplayName(user)

          return (
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-[150px] sm:min-w-[200px]">
              <UserAvatar user={user} className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 shrink-0" />
              <div className="min-w-0">
                <div className="font-bold text-sm text-foreground truncate">{displayName}</div>
                <div className="text-xs text-muted-foreground truncate">{user.username}</div>
              </div>
            </div>
          )
        },
        enableSorting: true,
        sortingFn: (rowA, rowB) => {
          const nameA = getStaffDisplayName(rowA.original).toLowerCase()
          const nameB = getStaffDisplayName(rowB.original).toLowerCase()
          return nameA.localeCompare(nameB)
        },
      },

      // Email column
      {
        accessorKey: 'email',
        id: 'email',
        header: ({ column }) => <ColumnHeader column={column} title="Email" />,
        cell: ({ row }) => (
          <div className="flex items-center space-x-2 min-w-[220px]">
            <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
            <span className="text-xs sm:text-sm text-foreground/80 truncate">
              {row.original.email}
            </span>
          </div>
        ),
        enableSorting: true,
        enableHiding: true,
      },

      // Role column with badge
      {
        accessorKey: 'role',
        id: 'role',
        header: ({ column }) => <ColumnHeader column={column} title="Role" />,
        cell: ({ row }) => {
          const user = row.original
          const roleDisplayName = getUserRoleDisplayName(user)

          return (
            <Badge
              className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:bg-muted"
              title={
                user.primaryRole?.description ||
                `Role: ${roleDisplayName}${
                  user.primaryRoleId ? ` (ID: ${user.primaryRoleId})` : ''
                }`
              }
            >
              {roleDisplayName}
            </Badge>
          )
        },
        enableSorting: true,
        sortingFn: (rowA, rowB) => {
          const roleA = getUserRoleDisplayName(rowA.original).toLowerCase()
          const roleB = getUserRoleDisplayName(rowB.original).toLowerCase()
          return roleA.localeCompare(roleB)
        },
        filterFn: (row, _id, value) => {
          if (!value || value.length === 0) return true
          const userRole = row.original.primaryRole?.name || ''
          return value.includes(userRole)
        },
      },

      // Created date column
      {
        accessorKey: 'createdAt',
        id: 'createdAt',
        header: ({ column }) => <ColumnHeader column={column} title="Created" />,
        cell: ({ row }) => (
          <div className="flex items-center space-x-2 whitespace-nowrap text-xs sm:text-sm text-muted-foreground">
            <Calendar className="w-4 h-4 text-muted-foreground shrink-0" />
            <span>
              {new Date(row.original.createdAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        ),
        enableSorting: true,
        enableHiding: true,
      },

      // Status column
      {
        accessorKey: 'isActive',
        id: 'status',
        header: ({ column }) => <ColumnHeader column={column} title="Status" />,
        cell: ({ row }) => {
          const isActive = row.original.isActive
          return (
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="rounded-lg border border-primary/45 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                {isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          )
        },
        enableSorting: true,
        enableHiding: true,
        sortingFn: (rowA, rowB) => {
          return rowA.original.isActive === rowB.original.isActive
            ? 0
            : rowA.original.isActive
              ? -1
              : 1
        },
      },

      // Actions column
      columnHelpers.actions<StaffUser>({
        cell: ({ row }) => {
          const user = row.original
          const displayName = getStaffDisplayName(user)

          return (
            <div className="text-right whitespace-nowrap w-12">
              <TableRowActions
                row={user}
                className="h-9 w-9 opacity-100 transition-opacity hover:bg-muted/60 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                actions={[
                  {
                    label: 'View',
                    onSelect: user => onViewUser(user),
                  },
                  {
                    label: 'Edit',
                    onSelect: user => onEditUser(user),
                  },
                  { type: 'separator' },
                  {
                    label: 'Delete',
                    variant: 'destructive',
                    onSelect: user => onDeleteUser(user.id, displayName),
                  },
                ]}
              />
            </div>
          )
        },
      }),
    ],
    [onViewUser, onEditUser, onDeleteUser]
  )

  // Initialize table
  const { table } = useDataTable({
    data: users,
    columns,
    pagination: controlledPagination
      ? {
          mode: 'client',
          pageSize: controlledPagination.pageSize,
          pageIndex: controlledPagination.currentPage - 1, // Convert to 0-based
          onPaginationChange: state => {
            controlledPagination.onPageChange(state.pageIndex + 1) // Convert to 1-based
            controlledPagination.onPageSizeChange(state.pageSize)
          },
        }
      : {
          mode: 'client',
          pageSize: 10,
        },
    sorting: {
      mode: 'client',
      initialState: [{ id: 'createdAt', desc: true }],
    },
    filtering: {
      mode: 'client',
      globalFilter: searchTerm,
      columnFilters:
        filterRole && filterRole !== 'all' ? [{ id: 'role', value: [filterRole] }] : [],
      onGlobalFilterChange: onSearchChange,
    },
    selection: {
      enabled: true,
      mode: 'multiple',
    },
    columnVisibility: {
      storageKey: 'user-table-columns',
      initialState: {
        email: true,
        createdAt: true,
        status: true,
      },
    },
    getRowId: row => row.id,
  })

  const roleColumn = table.getColumn('role')
  const selectedRoles = new Set((roleColumn?.getFilterValue() as string[]) ?? [])
  const rows = table.getRowModel().rows
  const totalCount = table.getFilteredRowModel().rows.length
  const selectedCount = table.getFilteredSelectedRowModel().rows.length
  const currentPage = table.getState().pagination.pageIndex + 1
  const pageSize = table.getState().pagination.pageSize
  const totalPages = Math.max(1, table.getPageCount())
  const activeFilterCount = (searchTerm ? 1 : 0) + selectedRoles.size
  const hasActiveFilters = activeFilterCount > 0
  const sortState = table.getState().sorting[0]

  const toolbarButtonClassName =
    'h-11 rounded-lg border-border bg-background/40 px-4 text-sm font-semibold text-muted-foreground hover:bg-muted/45 hover:text-foreground'

  const setSearchValue = (value: string) => {
    table.setGlobalFilter(value)
    onSearchChange(value)
  }

  const toggleRoleFilter = (value: string) => {
    if (!roleColumn) return

    const next = new Set(selectedRoles)
    if (next.has(value)) {
      next.delete(value)
    } else {
      next.add(value)
    }
    const filterValues = Array.from(next)
    roleColumn.setFilterValue(filterValues.length ? filterValues : undefined)
  }

  const clearFilters = () => {
    setSearchValue('')
    roleColumn?.setFilterValue(undefined)
  }

  const setSort = (columnId: string) => {
    const column = table.getColumn(columnId)
    if (!column) return

    const isCurrentColumn = sortState?.id === columnId
    const nextDesc = isCurrentColumn ? !sortState.desc : columnId === 'createdAt'
    table.setSorting([{ id: columnId, desc: nextDesc }])
  }

  const handleExport = (selectedOnly = false) => {
    const timestamp = new Date().toISOString().split('T')[0]
    exportTableToCSV(table, `staff-members-${timestamp}`, {
      includeHeaders: true,
      selectedOnly,
      visibleColumnsOnly: true,
    })
  }

  const getColumnLabel = (columnId: string) => {
    const labels: Record<string, string> = {
      name: 'Staff member',
      email: 'Email',
      role: 'Role',
      createdAt: 'Created',
      status: 'Status',
    }

    return labels[columnId] ?? columnId
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex min-h-[220px] flex-1 items-center justify-center">
          <div className="text-xs text-muted-foreground sm:text-sm">Loading users...</div>
        </div>
      )
    }

    if (rows.length === 0) {
      return (
        <div className="flex-1 p-4 sm:p-6">
          <EmptyState
            searchTerm={searchTerm}
            filterRole={selectedRoles.size > 0 ? 'filtered' : 'all'}
            onAddUser={onAddUser}
          />
        </div>
      )
    }

    return (
      <>
        <div className="min-h-0 flex-1 overflow-auto">
          <Table className="min-w-[900px]">
            <TableHeader className="sticky top-0 z-10 bg-card">
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id} className="border-border bg-card hover:bg-card">
                  {headerGroup.headers.map(header => (
                    <TableHead
                      key={header.id}
                      className="h-14 px-4 text-xs font-bold uppercase text-muted-foreground"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? 'selected' : undefined}
                  className="group h-20 border-border bg-card hover:bg-muted/25 data-[state=selected]:bg-primary/10"
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id} className="px-4 py-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="shrink-0 border-t border-border bg-card">
          <div className="flex items-center justify-between gap-3 px-3 py-2 text-xs text-muted-foreground sm:px-4 sm:text-sm">
            <span>
              {selectedCount} of {totalCount} row(s) selected
            </span>
            <span className="hidden sm:inline">
              Page {currentPage} of {totalPages}
            </span>
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={totalCount}
            onPageChange={page => table.setPageIndex(page - 1)}
            onPageSizeChange={size => {
              table.setPageSize(size)
              table.setPageIndex(0)
            }}
            showPageSizeSelector={true}
            showPageInfo={false}
            variant="dark"
          />
        </div>
      </>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <div className="flex shrink-0 flex-col gap-3 rounded-xl border border-border bg-card/80 p-3 shadow-[0_1px_0_rgba(255,255,255,0.03)] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1 lg:max-w-xl">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search users"
              value={searchTerm}
              onChange={event => setSearchValue(event.target.value)}
              className="h-11 rounded-lg border-border bg-muted/40 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/30"
            />
            {searchTerm && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                onClick={() => setSearchValue('')}
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className={toolbarButtonClassName}>
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1 text-xs">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>Filter by role</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {roleOptions.map(option => (
                  <DropdownMenuCheckboxItem
                    key={option.value}
                    checked={selectedRoles.has(option.value)}
                    onCheckedChange={() => toggleRoleFilter(option.value)}
                  >
                    {option.label}
                  </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled={!hasActiveFilters} onSelect={clearFilters}>
                  Clear filters
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className={toolbarButtonClassName}>
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {[
                  ['name', 'Staff member'],
                  ['email', 'Email'],
                  ['role', 'Role'],
                  ['createdAt', 'Created'],
                  ['status', 'Status'],
                ].map(([columnId, label]) => (
                  <DropdownMenuItem key={columnId} onSelect={() => setSort(columnId)}>
                    {label}
                    {sortState?.id === columnId ? ` (${sortState.desc ? 'desc' : 'asc'})` : ''}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {selectedCount > 0 && (
              <div className="text-xs text-muted-foreground sm:text-sm">
                {selectedCount} selected
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={toolbarButtonClassName}
                disabled={totalCount === 0}
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export rows</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => handleExport(false)}>
                CSV - All rows
              </DropdownMenuItem>
              {selectedCount > 0 && (
                <DropdownMenuItem onSelect={() => handleExport(true)}>
                  CSV - Selected rows
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className={toolbarButtonClassName}>
                <View className="mr-2 h-4 w-4" />
                Compact
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table
                .getAllColumns()
                .filter(column => typeof column.accessorFn !== 'undefined' && column.getCanHide())
                .map(column => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={value => column.toggleVisibility(Boolean(value))}
                  >
                    {getColumnLabel(column.id)}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card/80 shadow-[0_1px_0_rgba(255,255,255,0.03)]">
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-4 text-sm text-muted-foreground">
          <span className="font-bold text-foreground">
            {totalCount} {totalCount === 1 ? 'user' : 'users'}
          </span>
          <span className="text-border">·</span>
          <span>Select a row to manage</span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">{renderContent()}</div>
      </div>
    </div>
  )
}
