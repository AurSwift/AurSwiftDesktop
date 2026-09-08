// Optimized: Import individual function to reduce bundle size (date-fns v4 supports tree-shaking with named imports)
import { format } from 'date-fns'
import { Clock, Trash2, UserCog } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface UserRole {
  id: string
  userId: string
  roleId: string
  assignedBy: string
  assignedAt: number
  expiresAt: number | null
  isActive: boolean
  role?: {
    id: string
    name: string
    displayName: string
    permissions: string[]
  }
}

interface UserRolesListProps {
  userRoles: UserRole[]
  onRevoke: (userId: string, roleId: string) => void
  isRevoking?: boolean
  currentUserId?: string
}

export function UserRolesList({ userRoles, onRevoke, isRevoking = false }: UserRolesListProps) {
  if (userRoles.length === 0) {
    return (
      <div className="flex min-h-[335px] flex-col items-center justify-center rounded-lg border border-dashed border-[#2a303c] bg-[#151922] p-8 text-center">
        <div className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border border-[#5f4926] bg-[#302b22] text-[#e8ad37]">
          <UserCog className="h-7 w-7" />
        </div>
        <p className="mt-6 text-lg font-bold text-[#f4f0e8]">No roles assigned</p>
        <p className="mt-3 max-w-md text-sm leading-7 text-[#949aa8]">
          This user does not have any active roles yet. Assign one to get started.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {userRoles.map(userRole => (
        <article key={userRole.id} className="rounded-lg border border-[#2a303c] bg-[#121720] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h3 className="truncate font-mono text-xl font-bold text-[#f4f0e8]">
                {userRole.role?.displayName || 'Unknown Role'}
              </h3>
              <p className="mt-1 truncate text-xs text-[#949aa8]">{userRole.role?.name || 'N/A'}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {userRole.expiresAt && (
                <Badge
                  variant="outline"
                  className="border-[#2a303c] bg-[#181d27] text-xs text-[#b7bdc9]"
                >
                  <Clock className="mr-1 h-3 w-3" />
                  Expires {format(new Date(userRole.expiresAt), 'PP')}
                </Badge>
              )}
              <Badge
                variant="outline"
                className={
                  userRole.isActive
                    ? 'border-[#5f4926] bg-[#302b22] text-[#e8ad37]'
                    : 'border-[#2a303c] bg-[#181d27] text-[#949aa8]'
                }
              >
                {userRole.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="text-sm text-[#949aa8]">
              Assigned on{' '}
              <span className="text-[#c8cdd7]">{format(new Date(userRole.assignedAt), 'PPP')}</span>
            </div>

            {userRole.role && userRole.role.permissions.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-bold text-[#c8cdd7]">
                  Permissions ({userRole.role.permissions.length}):
                </div>
                <div className="flex flex-wrap gap-1">
                  {userRole.role.permissions.map(permission => (
                    <Badge
                      key={permission}
                      variant="outline"
                      className="border-[#2a303c] bg-[#181d27] text-xs text-[#9ea5b4]"
                    >
                      {permission}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              className="h-10 w-full rounded-lg border-[#3a2430] bg-[#1d151c] text-destructive shadow-none hover:bg-[#281923] hover:text-destructive"
              onClick={() => onRevoke(userRole.userId, userRole.roleId)}
              disabled={isRevoking}
            >
              <Trash2 className="h-4 w-4" />
              {isRevoking ? 'Revoking...' : 'Revoke Role'}
            </Button>
          </div>
        </article>
      ))}
    </div>
  )
}
