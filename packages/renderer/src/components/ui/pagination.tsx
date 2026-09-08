// Pagination component for handling table pagination
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/shared/utils/cn'

export interface PaginationProps {
  currentPage: number
  totalPages: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: number[]
  showPageSizeSelector?: boolean
  showPageInfo?: boolean
  variant?: 'default' | 'dark'
  className?: string
}

export function Pagination({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  showPageSizeSelector = true,
  showPageInfo = true,
  variant = 'default',
  className,
}: PaginationProps) {
  const startItem = (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)

  const canGoPrevious = currentPage > 1
  const canGoNext = currentPage < totalPages

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return
    onPageChange(page)
  }

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxPagesToShow = 7

    if (totalPages <= maxPagesToShow) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Show first page
      pages.push(1)

      if (currentPage > 3) {
        pages.push('...')
      }

      // Show pages around current page
      const startPage = Math.max(2, currentPage - 1)
      const endPage = Math.min(totalPages - 1, currentPage + 1)

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i)
      }

      if (currentPage < totalPages - 2) {
        pages.push('...')
      }

      // Show last page
      pages.push(totalPages)
    }

    return pages
  }

  const pageNumbers = getPageNumbers()
  const isDark = variant === 'dark'

  const buttonClassName = cn(
    'h-8 p-0',
    isDark &&
      'border-border bg-background/40 text-muted-foreground shadow-none hover:bg-muted/45 hover:text-foreground disabled:bg-muted/30 disabled:text-muted-foreground/50'
  )

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 border-t',
        isDark ? 'border-border bg-card' : 'bg-white',
        className
      )}
    >
      {/* Page Info */}
      {showPageInfo && (
        <div
          className={cn(
            'text-xs sm:text-sm order-3 sm:order-1',
            isDark ? 'text-muted-foreground' : 'text-gray-600'
          )}
        >
          Showing {totalItems > 0 ? startItem : 0} to {endItem} of {totalItems}{' '}
          {totalItems === 1 ? 'item' : 'items'}
        </div>
      )}

      {/* Page Navigation */}
      <div className="flex items-center gap-1 sm:gap-2 order-1 sm:order-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(1)}
          disabled={!canGoPrevious}
          className={cn(buttonClassName, 'w-8 hidden sm:flex')}
          aria-label="Go to first page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={!canGoPrevious}
          className={cn(buttonClassName, 'w-8 sm:w-auto sm:px-3 sm:p-2')}
          aria-label="Go to previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline ml-1">Previous</span>
        </Button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((page, index) =>
            page === '...' ? (
              <span
                key={`ellipsis-${index}`}
                className={cn(
                  'px-2 hidden sm:inline',
                  isDark ? 'text-muted-foreground/60' : 'text-gray-400'
                )}
              >
                ...
              </span>
            ) : (
              <Button
                key={page}
                variant={currentPage === page ? 'default' : 'outline'}
                size="sm"
                onClick={() => handlePageChange(page as number)}
                className={cn(
                  buttonClassName,
                  'w-8',
                  currentPage === page && 'font-semibold',
                  isDark &&
                    currentPage === page &&
                    'border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                )}
                aria-label={`Go to page ${page}`}
                aria-current={currentPage === page ? 'page' : undefined}
              >
                {page}
              </Button>
            )
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={!canGoNext}
          className={cn(buttonClassName, 'w-8 sm:w-auto sm:px-3 sm:p-2')}
          aria-label="Go to next page"
        >
          <span className="hidden sm:inline mr-1">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(totalPages)}
          disabled={!canGoNext}
          className={cn(buttonClassName, 'w-8 hidden sm:flex')}
          aria-label="Go to last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Page Size Selector */}
      {showPageSizeSelector && onPageSizeChange && (
        <div className="flex items-center gap-2 order-2 sm:order-3">
          <span
            className={cn(
              'text-xs sm:text-sm whitespace-nowrap',
              isDark ? 'text-muted-foreground' : 'text-gray-600'
            )}
          >
            Items per page:
          </span>
          <Select
            value={pageSize.toString()}
            onValueChange={value => onPageSizeChange(parseInt(value, 10))}
          >
            <SelectTrigger
              className={cn(
                'w-[70px] h-8 text-xs sm:text-sm',
                isDark && 'border-border bg-background/40 text-muted-foreground shadow-none'
              )}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map(size => (
                <SelectItem key={size} value={size.toString()}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  )
}
