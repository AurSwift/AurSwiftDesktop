/**
 * Sales Reports Transaction Table
 *
 * Table with toolbar (Filters, Sort, Export, View), checkbox selection,
 * and detail via onViewTransaction. Matches Role Management table pattern.
 */
import {
  Download,
  Filter,
  MoreHorizontal,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  View,
  X,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'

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
import { cn } from '@/shared/utils/cn'

import type { DateRange, TimePeriod } from './sales-reports-filters'
import type { Transaction } from './sales-reports-transaction-list'
import { TransactionRow } from './transaction-row'

export type SortField = 'timestamp' | 'receiptNumber' | 'total' | 'type' | 'paymentMethod'
export type SortDirection = 'asc' | 'desc'

export interface FilterSummary {
  transactionType: string
  paymentMethod: string
  timePeriod: TimePeriod
  dateRange: DateRange
}

export interface SalesReportsTransactionTableProps {
  transactions: Transaction[]
  isLoading?: boolean
  emptyStateMessage?: string
  className?: string
  searchTerm?: string
  onSearchChange?: (value: string) => void
  /** When set, pagination is controlled by parent (e.g. in MiniBar). */
  pagination?: {
    currentPage: number
    pageSize: number
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
  }
  onExport?: (format: 'csv' | 'pdf') => void
  onViewTransaction?: (transaction: Transaction) => void
  filterSummary?: FilterSummary
  onResetFilters?: () => void
}

function getTimePeriodLabel(period: TimePeriod): string {
  switch (period) {
    case 'today':
      return 'Today'
    case 'week':
      return 'This week'
    case 'month':
      return 'This month'
    case 'lastWeek':
      return 'Last week'
    case 'lastMonth':
      return 'Last month'
    case 'custom':
      return 'Custom'
    default:
      return ''
  }
}

export function SalesReportsTransactionTable({
  transactions,
  isLoading = false,
  emptyStateMessage = 'No transactions found',
  className,
  searchTerm = '',
  onSearchChange,
  pagination: controlledPagination,
  onExport,
  onViewTransaction,
  filterSummary,
  onResetFilters,
}: SalesReportsTransactionTableProps) {
  const [sortField, setSortField] = useState<SortField>('timestamp')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showItemsColumn, setShowItemsColumn] = useState(true)

  const pageSize = controlledPagination?.pageSize ?? 25
  const currentPage = controlledPagination?.currentPage ?? 1
  const setCurrentPage = controlledPagination?.onPageChange
  const setPageSize = controlledPagination?.onPageSizeChange

  const hasActiveFilters =
    filterSummary &&
    (filterSummary.transactionType !== 'all' ||
      filterSummary.paymentMethod !== 'all' ||
      filterSummary.timePeriod !== 'month')
  const activeFilterCount =
    filterSummary &&
    [
      filterSummary.transactionType !== 'all',
      filterSummary.paymentMethod !== 'all',
      filterSummary.timePeriod !== 'month',
    ].filter(Boolean).length

  const sortedTransactions = useMemo(() => {
    const sorted = [...transactions]
    sorted.sort((a, b) => {
      let aVal: string | number
      let bVal: string | number
      switch (sortField) {
        case 'timestamp':
          aVal = new Date(a.timestamp).getTime()
          bVal = new Date(b.timestamp).getTime()
          break
        case 'receiptNumber':
          aVal = a.receiptNumber
          bVal = b.receiptNumber
          break
        case 'total':
          aVal = a.total
          bVal = b.total
          break
        case 'type':
          aVal = a.type
          bVal = b.type
          break
        case 'paymentMethod':
          aVal = a.paymentMethod
          bVal = b.paymentMethod
          break
        default:
          return 0
      }
      const dir = sortDirection === 'asc' ? 1 : -1
      if (aVal < bVal) return -dir
      if (aVal > bVal) return dir
      return 0
    })
    return sorted
  }, [transactions, sortField, sortDirection])

  const totalItems = sortedTransactions.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const pageTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return sortedTransactions.slice(start, start + pageSize)
  }, [sortedTransactions, currentPage, pageSize])

  const existingTransactionIds = useMemo(
    () => new Set(transactions.map(transaction => transaction.id)),
    [transactions]
  )
  const activeSelectedIds = useMemo(() => {
    if (selectedIds.size === 0) return selectedIds

    const next = new Set<string>()
    selectedIds.forEach(id => {
      if (existingTransactionIds.has(id)) next.add(id)
    })
    return next
  }, [existingTransactionIds, selectedIds])

  const pruneSelection = useCallback(
    (ids: Set<string>) => {
      const next = new Set<string>()
      ids.forEach(id => {
        if (existingTransactionIds.has(id)) next.add(id)
      })
      return next
    },
    [existingTransactionIds]
  )

  const visibleIds = pageTransactions.map(t => t.id)
  const selectedVisibleCount = visibleIds.filter(id => activeSelectedIds.has(id)).length
  const allVisibleSelected =
    pageTransactions.length > 0 && selectedVisibleCount === pageTransactions.length
  const someVisibleSelected = selectedVisibleCount > 0 && !allVisibleSelected

  const toggleSelected = useCallback(
    (id: string) => {
      setSelectedIds(prev => {
        const next = pruneSelection(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
    },
    [pruneSelection]
  )

  const toggleSelectAllVisible = useCallback(() => {
    setSelectedIds(prev => {
      const next = pruneSelection(prev)
      if (allVisibleSelected) {
        visibleIds.forEach(id => next.delete(id))
      } else {
        visibleIds.forEach(id => next.add(id))
      }
      return next
    })
  }, [allVisibleSelected, visibleIds, pruneSelection])

  const setSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortDirection(d => (d === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortField(field)
        setSortDirection(field === 'timestamp' ? 'desc' : 'asc')
      }
    },
    [sortField]
  )

  const toolbarButtonClassName =
    'h-11 rounded-lg border-border bg-background/40 px-4 text-sm font-semibold text-muted-foreground hover:bg-muted/45 hover:text-foreground'

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col gap-6', className)}>
      {/* Toolbar */}
      <div className="flex shrink-0 flex-col gap-3 rounded-xl border border-border bg-card/80 p-3 shadow-[0_1px_0_rgba(255,255,255,0.03)] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1 lg:max-w-xl">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search transactions"
              value={searchTerm}
              onChange={event => onSearchChange?.(event.target.value)}
              className="h-11 rounded-lg border-border bg-muted/40 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/30"
            />
            {searchTerm && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                onClick={() => onSearchChange?.('')}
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
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {activeFilterCount != null && activeFilterCount > 0 && (
                    <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1 text-xs">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Active filters</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {filterSummary && (
                  <>
                    <DropdownMenuItem disabled>
                      Period: {getTimePeriodLabel(filterSummary.timePeriod)}
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled>
                      Type: {filterSummary.transactionType}
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled>
                      Payment: {filterSummary.paymentMethod}
                    </DropdownMenuItem>
                  </>
                )}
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
                <Button variant="outline" size="sm" className={toolbarButtonClassName}>
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setSort('timestamp')}>
                  Date {sortField === 'timestamp' ? `(${sortDirection})` : ''}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort('receiptNumber')}>
                  Receipt # {sortField === 'receiptNumber' ? `(${sortDirection})` : ''}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort('total')}>
                  Amount {sortField === 'total' ? `(${sortDirection})` : ''}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort('type')}>
                  Type {sortField === 'type' ? `(${sortDirection})` : ''}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort('paymentMethod')}>
                  Payment {sortField === 'paymentMethod' ? `(${sortDirection})` : ''}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {activeSelectedIds.size > 0 && (
              <span className="text-xs sm:text-sm text-muted-foreground">
                {activeSelectedIds.size} selected
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 justify-end">
          {onExport && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={toolbarButtonClassName}
                  disabled={transactions.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => onExport('csv')}>Export as CSV</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onExport('pdf')}>Export as PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className={toolbarButtonClassName}>
                <View className="h-4 w-4 mr-2" />
                Compact
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setShowItemsColumn(v => !v)}>
                {showItemsColumn ? 'Hide' : 'Show'} items column
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Table */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card/80 shadow-[0_1px_0_rgba(255,255,255,0.03)]">
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-4 text-sm text-muted-foreground">
          <span className="font-bold text-foreground">
            {totalItems} {totalItems === 1 ? 'transaction' : 'transactions'}
          </span>
          <span className="text-border">·</span>
          <span>Select a row to inspect</span>
        </div>

        <div className="w-full flex-1 min-h-0 flex flex-col">
          {isLoading ? (
            <div className="flex flex-1 items-center justify-center min-h-[220px]">
              <span className="text-xs sm:text-sm text-muted-foreground">
                Loading transactions...
              </span>
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-4 sm:p-6 flex-1 flex flex-col items-center justify-center text-center">
              <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-muted-foreground/70" />
              <p className="text-sm font-medium text-muted-foreground">{emptyStateMessage}</p>
              <p className="text-xs mt-1 text-muted-foreground">
                Transactions will appear here once processed
              </p>
            </div>
          ) : (
            <>
              <div className="flex-1 min-h-0 overflow-auto">
                <Table className="min-w-[900px]">
                  <TableHeader className="sticky top-0 z-10 bg-card">
                    <TableRow className="border-border bg-card hover:bg-card">
                      <TableHead className="h-14 w-12 px-4">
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
                          'text-xs uppercase tracking-wide text-muted-foreground cursor-pointer select-none',
                          'h-14 px-4 font-bold'
                        )}
                        onClick={() => setSort('type')}
                      >
                        Type
                      </TableHead>
                      <TableHead
                        className={cn(
                          'text-xs uppercase tracking-wide text-muted-foreground cursor-pointer select-none',
                          'h-14 px-4 font-bold'
                        )}
                        onClick={() => setSort('receiptNumber')}
                      >
                        Receipt #
                      </TableHead>
                      <TableHead
                        className={cn(
                          'text-xs uppercase tracking-wide text-muted-foreground cursor-pointer select-none',
                          'h-14 px-4 font-bold'
                        )}
                        onClick={() => setSort('timestamp')}
                      >
                        Date & Time
                      </TableHead>
                      {showItemsColumn && (
                        <TableHead className="hidden h-14 px-4 text-xs font-bold uppercase tracking-wide text-muted-foreground sm:table-cell">
                          Items
                        </TableHead>
                      )}
                      <TableHead
                        className={cn(
                          'text-xs uppercase tracking-wide text-muted-foreground cursor-pointer select-none',
                          'h-14 px-4 font-bold'
                        )}
                        onClick={() => setSort('paymentMethod')}
                      >
                        Payment
                      </TableHead>
                      <TableHead
                        className={cn(
                          'text-right text-xs uppercase tracking-wide text-muted-foreground cursor-pointer select-none',
                          'h-14 px-4 font-bold'
                        )}
                        onClick={() => setSort('total')}
                      >
                        Amount
                      </TableHead>
                      <TableHead className="h-14 w-12 px-4 text-right text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageTransactions.map(transaction => {
                      const isSelected = activeSelectedIds.has(transaction.id)
                      return (
                        <TableRow
                          key={transaction.id}
                          className={cn(
                            'group h-20 cursor-pointer border-border bg-card hover:bg-muted/25',
                            isSelected && 'bg-primary/10'
                          )}
                          onClick={() => onViewTransaction?.(transaction)}
                        >
                          <TableCell className="w-12 px-4" onClick={e => e.stopPropagation()}>
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => toggleSelected(transaction.id)}
                              aria-label={`Select ${transaction.receiptNumber}`}
                            />
                          </TableCell>
                          <TransactionRow
                            transaction={transaction}
                            isExpanded={false}
                            onToggleExpand={() => onViewTransaction?.(transaction)}
                            showItemsColumn={showItemsColumn}
                            cellsOnly
                          />
                          <TableCell
                            className="text-right w-12 px-4"
                            onClick={e => e.stopPropagation()}
                          >
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-9 w-9 opacity-100 transition-opacity hover:bg-muted/60 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                  <span className="sr-only">Actions</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onSelect={() => onViewTransaction?.(transaction)}>
                                  <View className="h-4 w-4 mr-2" />
                                  View details
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="border-t border-border bg-card shrink-0">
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
                  onPageChange={page => setCurrentPage?.(page)}
                  onPageSizeChange={size => {
                    setPageSize?.(size)
                    setCurrentPage?.(1)
                  }}
                  showPageSizeSelector={Boolean(setPageSize)}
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
