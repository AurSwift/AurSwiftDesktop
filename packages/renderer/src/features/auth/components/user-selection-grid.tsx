import { Check } from 'lucide-react'

import { cn } from '@/shared/utils/cn'
import type { UserForLogin } from '@/types/domain'

import { getInitials } from './utils'

interface UserSelectionGridProps {
  users: UserForLogin[]
  selectedUser: UserForLogin | null
  onUserSelect: (user: UserForLogin) => void
}

/**
 * Left-panel vertical list of user cards for the auth shell.
 * Each card shows avatar initials, name, role, and a check icon when active.
 */
export function UserSelectionGrid({ users, selectedUser, onUserSelect }: UserSelectionGridProps) {
  if (users.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-center text-sm text-muted-foreground">
          No users found.
          <br />
          Please contact administrator.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto">
      {users.map((user, index) => {
        const isActive = selectedUser?.id === user.id
        const initials = getInitials(user.firstName, user.lastName)
        const color = user.color

        return (
          <button
            key={user.id}
            onClick={() => onUserSelect(user)}
            className={cn(
              'relative flex cursor-pointer items-center gap-3.5 overflow-hidden rounded-[14px] border px-4 py-3 text-left transition-all duration-200',
              isActive
                ? 'border-sidebar-primary bg-sidebar-accent text-sidebar-accent-foreground shadow-[0_0_0_1px_rgba(243,183,59,0.18),0_8px_24px_rgba(0,0,0,0.18)]'
                : 'border-sidebar-border bg-muted/30 text-sidebar-foreground hover:translate-x-1 hover:border-sidebar-primary/45 hover:bg-sidebar-accent/65 hover:text-foreground'
            )}
            style={{
              animationDelay: `${0.4 + index * 0.1}s`,
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                background: 'linear-gradient(90deg, rgba(243,183,59,0.14), transparent)',
                opacity: isActive ? 1 : 0,
              }}
            />

            <div
              className="relative flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full"
              style={{
                background: `${color}22`,
                border: `1.5px solid ${color}55`,
              }}
            >
              <div
                className="absolute -inset-0.5 rounded-full transition-all duration-250"
                style={{
                  border: `2px solid ${isActive ? '#f3b73b' : 'transparent'}`,
                }}
              />
              <span className="relative z-10 text-xs font-bold" style={{ color }}>
                {initials}
              </span>
            </div>

            <div className="relative z-10 min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-foreground">
                {user.firstName} {user.lastName}
              </div>
              <div className="mt-px text-[11px] capitalize text-muted-foreground">
                {user.roleName}
              </div>
            </div>

            {isActive && (
              <div className="relative z-10 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground">
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
