/**
 * Transaction Row Component
 *
 * Individual transaction row for the table.
 * Handles display of transaction data and expand/collapse functionality.
 */
import { CheckCircle, ChevronDown, ChevronRight, RefreshCw, XCircle } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { cn } from '@/shared/utils/cn'

import type { Transaction } from './sales-reports-transaction-list'

export interface TransactionRowProps {
  transaction: Transaction
  isExpanded: boolean
  onToggleExpand: () => void
  showItemsColumn?: boolean
  /** When true, render only table cells (no TableRow). Used when embedding in a row with checkbox/actions. */
  cellsOnly?: boolean
}

export function TransactionRow({
  transaction,
  isExpanded,
  onToggleExpand,
  showItemsColumn = true,
  cellsOnly = false,
}: TransactionRowProps) {
  const getTypeIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'sale':
        return <CheckCircle className="h-4 w-4" />
      case 'refund':
        return <RefreshCw className="h-4 w-4" />
      case 'void':
        return <XCircle className="h-4 w-4" />
    }
  }

  const getTypeBadgeColor = (type: Transaction['type']) => {
    switch (type) {
      case 'sale':
        return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
      case 'refund':
        return 'border-rose-500/30 bg-rose-500/10 text-rose-300'
      case 'void':
        return 'border-primary/35 bg-primary/10 text-primary'
    }
  }

  const getPaymentMethodBadgeColor = (method: Transaction['paymentMethod']) => {
    switch (method) {
      case 'cash':
        return 'border-primary/35 bg-primary/10 text-primary'
      case 'card':
        return 'border-sky-500/30 bg-sky-500/10 text-sky-300'
      case 'mixed':
        return 'border-violet-500/30 bg-violet-500/10 text-violet-300'
    }
  }

  const dataCells = (
    <>
      <TableCell className="w-20 px-4">
        <div
          className={cn(
            'flex items-center justify-center w-8 h-8 rounded-full border',
            getTypeBadgeColor(transaction.type)
          )}
        >
          {getTypeIcon(transaction.type)}
        </div>
      </TableCell>
      <TableCell className="px-4 font-bold text-foreground">#{transaction.receiptNumber}</TableCell>
      <TableCell className="px-4 text-sm text-muted-foreground">
        {new Date(transaction.timestamp).toLocaleString()}
      </TableCell>
      {showItemsColumn && (
        <TableCell className="hidden px-4 text-sm text-muted-foreground sm:table-cell">
          {transaction.items.length} item
          {transaction.items.length !== 1 ? 's' : ''}
        </TableCell>
      )}
      <TableCell className="px-4">
        <div className="flex flex-wrap items-center gap-1">
          <Badge
            variant="outline"
            className={cn(
              'text-xs font-bold uppercase tracking-wider',
              getPaymentMethodBadgeColor(transaction.paymentMethod)
            )}
          >
            {transaction.paymentMethod}
          </Badge>
          {transaction.type === 'refund' && (
            <Badge
              variant="outline"
              className="border-rose-500/30 bg-rose-500/10 text-xs font-bold text-rose-300"
            >
              REFUNDED
            </Badge>
          )}
          {transaction.type === 'void' && (
            <Badge
              variant="outline"
              className="border-primary/35 bg-primary/10 text-xs font-bold text-primary"
            >
              VOIDED
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell className="px-4 text-right">
        <div
          className={cn(
            'font-semibold',
            transaction.type === 'sale' ? 'text-emerald-300' : 'text-rose-300'
          )}
        >
          {transaction.type === 'sale'
            ? `+£${Math.abs(transaction.total).toFixed(2)}`
            : `-£${Math.abs(transaction.total).toFixed(2)}`}
        </div>
      </TableCell>
    </>
  )

  if (cellsOnly) {
    return dataCells
  }

  return (
    <TableRow
      className={cn('cursor-pointer hover:bg-muted/50', isExpanded && 'bg-muted/30')}
      onClick={onToggleExpand}
    >
      <TableCell className="w-12">
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={e => {
            e.stopPropagation()
            onToggleExpand()
          }}
        >
          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </Button>
      </TableCell>
      {dataCells}
    </TableRow>
  )
}
