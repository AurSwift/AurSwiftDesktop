import { format } from 'date-fns'
import { Edit, Eye, MoreHorizontal, Trash2, Users } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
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
import { TableCell, TableRow } from '@/components/ui/table'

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

interface RoleTableRowProps {
  role: Role
  userCount: number
  selected: boolean
  onToggleSelected: (id: string) => void
  showPermissions: boolean
  showCreated: boolean
  showStatus: boolean
  onView: (role: Role) => void
  onEdit: (role: Role) => void
  onDelete: (role: Role) => void
  onViewUsers: (role: Role) => void
  canEdit: boolean
}

export function RoleTableRow({
  role,
  userCount,
  selected,
  onToggleSelected,
  showPermissions,
  showCreated,
  showStatus,
  onView,
  onEdit,
  onDelete,
  onViewUsers,
  canEdit,
}: RoleTableRowProps) {
  return (
    <TableRow className="group h-28 border-border hover:bg-muted/25">
      <TableCell className="w-16 px-4">
        <Checkbox
          checked={selected}
          onCheckedChange={() => onToggleSelected(role.id)}
          aria-label={`Select ${role.displayName}`}
        />
      </TableCell>

      {/* Role name & description */}
      <TableCell className="py-5">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground sm:text-base">
              {role.displayName}
              {role.isSystemRole && (
                <Badge
                  variant="secondary"
                  className="rounded-full bg-muted px-2.5 py-1 text-[0.65rem] font-bold uppercase text-muted-foreground hover:bg-muted"
                >
                  SYSTEM
                </Badge>
              )}
            </div>
            {role.description && (
              <p className="mt-2 line-clamp-1 text-sm text-muted-foreground">{role.description}</p>
            )}
          </div>
        </div>
      </TableCell>

      {/* Permissions count */}
      {showPermissions && (
        <TableCell className="hidden py-5 sm:table-cell">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/40 text-sm font-medium text-muted-foreground">
            {role.permissions.length}
          </span>
        </TableCell>
      )}

      {/* User count */}
      <TableCell className="py-5">
        <div className="flex items-center gap-1 text-muted-foreground">
          <span className="text-sm">{userCount}</span>
        </div>
      </TableCell>

      {/* Created */}
      {showCreated && (
        <TableCell className="hidden py-5 font-mono text-sm text-muted-foreground md:table-cell">
          {format(new Date(role.createdAt), 'dd MMM yyyy')}
        </TableCell>
      )}

      {/* Status */}
      {showStatus && (
        <TableCell className="py-5">
          <Badge
            variant="outline"
            className={
              role.isActive
                ? 'rounded-lg border-primary/35 bg-primary/10 px-3 py-1 text-xs font-bold text-primary hover:bg-primary/10'
                : 'rounded-lg border-border bg-muted/40 px-3 py-1 text-xs font-bold text-muted-foreground'
            }
          >
            {role.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </TableCell>
      )}

      {/* Actions */}
      <TableCell className="py-5 pr-4 text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onView(role)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onViewUsers(role)}>
              <Users className="mr-2 h-4 w-4" />
              View Users
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onEdit(role)} disabled={!canEdit}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Role
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => onDelete(role)}
              disabled={role.isSystemRole || !canEdit}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Role
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}
