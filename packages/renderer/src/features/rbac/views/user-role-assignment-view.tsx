import { Check, Loader2, Plus, ShieldCheck, UsersRound } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useStaffUsers } from '@/features/users/hooks/use-staff-users'
import type { StaffUser } from '@/features/users/schemas/types'
import { cn } from '@/shared/utils/cn'

import { AssignRoleDialog, UserRolesList } from '../components'
import { useAssignRole, useRevokeRole, useRoles, useUserRoles } from '../hooks'

export default function UserRoleAssignmentView() {
  const { data: roles } = useRoles()
  const { staffUsers } = useStaffUsers()
  const { mutate: assignRole, isPending: isAssigning } = useAssignRole()
  const { mutate: revokeRole, isPending: isRevoking } = useRevokeRole()

  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false)

  const { data: userRoles, refetch: refetchUserRoles } = useUserRoles(selectedUserId)

  const handleAssignRole = (data: { userId: string; roleId: string }) => {
    assignRole(
      {
        userId: data.userId,
        roleId: data.roleId,
      },
      {
        onSuccess: () => {
          setIsAssignDialogOpen(false)
          refetchUserRoles()
        },
      }
    )
  }

  const handleRevokeRole = (userId: string, roleId: string) => {
    revokeRole(
      {
        userId,
        roleId,
      },
      {
        onSuccess: () => {
          refetchUserRoles()
        },
      }
    )
  }

  const selectedUser = staffUsers?.find(u => u.id === selectedUserId)
  const selectedUserName = selectedUser ? getStaffUserName(selectedUser) : ''
  const staffUserCount = staffUsers?.length ?? 0

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#0d1117] px-5 py-8 text-[#f4f0e8] sm:px-8 lg:px-10 xl:px-12">
      <div className="mx-auto flex w-full max-w-[1660px] flex-1 flex-col">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-bold uppercase text-[#e8ad37] sm:text-sm">
              <span className="h-3 w-3 rounded-full bg-[#e8ad37]" />
              <span>Access control</span>
              <span className="text-[#e8ad37]/70">/</span>
              <span>Assignments</span>
            </div>

            <h1 className="mt-7 font-mono text-4xl font-bold leading-tight text-[#f4f0e8] sm:text-5xl">
              User role assignment
            </h1>
            <p className="mt-4 max-w-3xl text-base font-medium text-[#949aa8] sm:text-lg">
              Choose a team member and manage the roles assigned to their account.
            </p>
          </div>

          {selectedUser ? (
            <div className="inline-flex w-fit items-center gap-3 rounded-full border border-[#5f4926] bg-[#28251f] px-5 py-3 text-sm font-bold text-[#e8ad37] shadow-[0_0_0_1px_rgba(232,173,55,0.12)]">
              <span className="h-3 w-3 rounded-full bg-[#e8ad37]" />
              <span>Editing {selectedUserName}</span>
            </div>
          ) : null}
        </header>

        <div className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(320px,0.85fr)_minmax(560px,1.5fr)]">
          <section className="rounded-lg border border-[#2a303c] bg-[#181d27] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.22)] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-mono text-2xl font-bold text-[#f4f0e8]">Select user</h2>
                <p className="mt-3 text-base text-[#949aa8]">
                  Choose a user to manage their roles.
                </p>
              </div>

              <div className="shrink-0 rounded-full bg-[#252b36] px-4 py-2 font-mono text-sm font-medium text-[#9ea5b4]">
                {staffUserCount} {staffUserCount === 1 ? 'user' : 'users'}
              </div>
            </div>

            <div className="mt-9 space-y-5">
              <label className="block text-sm font-bold uppercase text-[#9ea5b4]">
                Team member
              </label>

              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger
                  className={cn(
                    'h-16 rounded-lg border-2 border-[#e8ad37] bg-[#0f131b] px-5 font-mono text-lg font-bold text-[#f4f0e8] shadow-[0_0_0_3px_rgba(232,173,55,0.14)]',
                    'hover:bg-[#111722] focus-visible:ring-[#e8ad37]/35'
                  )}
                >
                  <SelectValue placeholder="Select a user" />
                </SelectTrigger>
                <SelectContent className="border-[#2a303c] bg-[#121720] text-[#f4f0e8]">
                  {staffUsers?.map(staffUser => (
                    <SelectItem key={staffUser.id} value={staffUser.id}>
                      {getStaffUserName(staffUser)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedUser ? (
                <div className="flex min-h-24 items-center gap-5 rounded-lg border border-[#7d5f2b] bg-[#2b2923] p-5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#7d5f2b] bg-[#3a321f] font-mono text-sm font-bold text-[#e8ad37]">
                    {getStaffUserInitials(selectedUser)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-bold text-[#f4f0e8]">{selectedUserName}</p>
                    <p className="mt-1 truncate text-sm text-[#949aa8]">{selectedUser.email}</p>
                  </div>
                  <Check className="h-5 w-5 shrink-0 text-[#e8ad37]" />
                </div>
              ) : (
                <div className="flex min-h-[245px] flex-col items-center justify-center rounded-lg border border-dashed border-[#2a303c] bg-[#151922] p-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2a303c] text-[#9ea5b4]">
                    <UsersRound className="h-7 w-7" />
                  </div>
                  <p className="mt-5 text-base font-bold text-[#9ea5b4]">No user selected</p>
                  <p className="mt-3 max-w-xs text-sm leading-7 text-[#6f7583]">
                    Select a team member above to view and manage their access.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-lg border border-[#2a303c] bg-[#181d27] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.22)] sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h2 className="font-mono text-2xl font-bold text-[#f4f0e8]">Assigned roles</h2>
                <p className="mt-3 text-base text-[#949aa8]">
                  {selectedUser
                    ? `Roles for ${selectedUserName}`
                    : 'Select a user to view their roles.'}
                </p>
              </div>

              {selectedUserId ? (
                <Button
                  onClick={() => setIsAssignDialogOpen(true)}
                  className="h-14 rounded-lg bg-[#e8ad37] px-6 text-base font-bold text-[#11141b] shadow-none hover:bg-[#f0bd50]"
                >
                  <Plus className="h-5 w-5" />
                  Assign role
                </Button>
              ) : null}
            </div>

            <div className="mt-9">
              {!selectedUserId ? (
                <EmptyRoleState
                  icon={<ShieldCheck className="h-7 w-7" />}
                  title="Please select a user from the list"
                  description="Assigned roles and permissions will appear here."
                />
              ) : userRoles ? (
                <UserRolesList
                  userRoles={userRoles}
                  onRevoke={handleRevokeRole}
                  isRevoking={isRevoking}
                />
              ) : (
                <EmptyRoleState
                  icon={<Loader2 className="h-7 w-7 animate-spin" />}
                  title="Loading roles"
                  description={`Checking assigned roles for ${selectedUserName}.`}
                />
              )}
            </div>
          </section>
        </div>
      </div>

      {selectedUserId && (
        <AssignRoleDialog
          users={staffUsers || []}
          roles={roles || []}
          open={isAssignDialogOpen}
          onOpenChange={setIsAssignDialogOpen}
          onSubmit={handleAssignRole}
          isLoading={isAssigning}
          preselectedUserId={selectedUserId}
        />
      )}
    </div>
  )
}

function EmptyRoleState({
  icon,
  title,
  description,
}: {
  icon: ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex min-h-[335px] flex-col items-center justify-center rounded-lg border border-dashed border-[#2a303c] bg-[#151922] p-8 text-center">
      <div className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-[#2a303c] text-[#9ea5b4]">
        {icon}
      </div>
      <p className="mt-6 text-lg font-bold text-[#b7bdc9]">{title}</p>
      <p className="mt-3 max-w-lg text-sm leading-7 text-[#747a87]">{description}</p>
    </div>
  )
}

function getStaffUserName(user: StaffUser) {
  const fullName = `${user.firstName} ${user.lastName}`.trim()
  return fullName || user.username || 'Unnamed user'
}

function getStaffUserInitials(user: StaffUser) {
  const initials = [user.firstName, user.lastName]
    .map(name => name?.[0])
    .filter(Boolean)
    .join('')

  return (initials || user.username.slice(0, 2) || 'U').toUpperCase()
}
