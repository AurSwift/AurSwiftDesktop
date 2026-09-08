import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/shared/hooks/use-auth'
import { getLogger } from '@/shared/utils/logger'
import { getUserRoleName } from '@/shared/utils/rbac-helpers'

import {
  CreateRoleDrawer,
  DeleteRoleDialog,
  EditRoleDialog,
  RoleTable,
  ViewRoleUsersDialog,
} from '../components'
import { useCreateRole, useDeleteRole, useRoles, useUpdateRole, useUsersByRole } from '../hooks'
import type { RoleCreateFormData, RoleUpdateFormData } from '../schemas'

const logger = getLogger('role-management-view')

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

export default function RoleManagementView() {
  const safeFocusRef = useRef<HTMLDivElement>(null)
  const { user } = useAuth()
  const isAdmin = getUserRoleName(user) === 'admin'
  const { data: roles, isLoading, refetch } = useRoles()
  const { mutate: createRole, isPending: isCreating } = useCreateRole()
  const { mutate: updateRole, isPending: isUpdating } = useUpdateRole()
  const { mutate: deleteRole, isPending: isDeleting } = useDeleteRole()

  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isViewUsersDialogOpen, setIsViewUsersDialogOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [roleUserCounts, setRoleUserCounts] = useState<Record<string, number>>({})
  const { getUsersByRole } = useUsersByRole()

  const filteredRoles =
    roles?.filter(role => {
      const searchLower = searchTerm.toLowerCase()
      return (
        role.name.toLowerCase().includes(searchLower) ||
        role.displayName.toLowerCase().includes(searchLower) ||
        role.description?.toLowerCase().includes(searchLower)
      )
    }) ?? []

  const handleCreateRole = async (data: RoleCreateFormData) => {
    return new Promise<void>((resolve, reject) => {
      createRole(data, {
        onSuccess: () => {
          setIsCreateDialogOpen(false)
          // Prevent any "Enter" key repeat from activating nearby controls after the drawer closes
          requestAnimationFrame(() => safeFocusRef.current?.focus())
          refetch()
          resolve()
        },
        onError: (error: unknown) => {
          reject(error)
        },
      })
    })
  }

  const handleEditRole = (roleId: string, data: RoleUpdateFormData) => {
    updateRole(
      { roleId, data },
      {
        onSuccess: () => {
          setIsEditDialogOpen(false)
          setSelectedRole(null)
          refetch()
        },
      }
    )
  }

  const handleDeleteRole = (roleId: string) => {
    deleteRole(roleId, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false)
        setSelectedRole(null)
        refetch()
      },
    })
  }

  const openEditDialog = (role: Role) => {
    logger.info('[openEditDialog] Opening edit dialog for role:', role)
    setSelectedRole(role)
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (role: Role) => {
    setSelectedRole(role)
    setIsDeleteDialogOpen(true)
  }

  const openViewUsersDialog = (role: Role) => {
    setSelectedRole(role)
    setIsViewUsersDialogOpen(true)
  }

  const openViewDialog = (role: Role) => {
    // View details can open the edit dialog in view-only mode or a separate view dialog
    // For now, let's just open the view users dialog
    openViewUsersDialog(role)
  }

  // Load user counts for all roles
  useEffect(() => {
    if (!roles || roles.length === 0) return

    const loadUserCounts = async () => {
      const counts: Record<string, number> = {}
      for (const role of roles) {
        try {
          const users = await getUsersByRole(role.id)
          counts[role.id] = users?.length || 0
        } catch (error) {
          logger.error(`Failed to load user count for role ${role.id}:`, error)
          counts[role.id] = 0
        }
      }
      setRoleUserCounts(counts)
    }

    loadUserCounts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roles])

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      {/* Focus target to avoid accidental navigation on drawer close */}
      <div ref={safeFocusRef} tabIndex={-1} className="sr-only" aria-hidden="true" />

      <header className="flex shrink-0 flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-5 font-mono text-xs font-bold uppercase text-primary">
            ACCESS CONTROL <span className="mx-3 text-primary/80">/</span> ROLES
          </p>
          <h1 className="font-mono text-3xl font-bold leading-tight text-foreground sm:text-4xl">
            Role management
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Define who can do what across your store.
          </p>
        </div>

        <Button
          className="h-12 w-full shrink-0 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground hover:bg-primary/90 sm:w-auto"
          onClick={() => setIsCreateDialogOpen(true)}
        >
          <Plus className="mr-2 h-4 w-4" />
          New role
        </Button>
      </header>

      {/* Roles Table - fills remaining height */}
      <div className="flex-1 min-h-0 flex flex-col">
        <RoleTable
          roles={filteredRoles}
          roleUserCounts={roleUserCounts}
          isLoading={isLoading}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onResetFilters={() => setSearchTerm('')}
          onViewRole={openViewDialog}
          onEditRole={openEditDialog}
          onDeleteRole={openDeleteDialog}
          onViewUsers={openViewUsersDialog}
          onAddRole={() => setIsCreateDialogOpen(true)}
          canEdit={isAdmin}
        />
      </div>

      {/* Dialogs */}
      <CreateRoleDrawer
        open={isCreateDialogOpen}
        onOpenChange={open => {
          setIsCreateDialogOpen(open)
          if (!open) {
            // Reset state when drawer closes
            setSelectedRole(null)
          }
        }}
        onSubmit={handleCreateRole}
        isLoading={isCreating}
      />

      <EditRoleDialog
        role={selectedRole}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSubmit={handleEditRole}
        isLoading={isUpdating}
      />

      <DeleteRoleDialog
        role={selectedRole}
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteRole}
        isLoading={isDeleting}
      />

      <ViewRoleUsersDialog
        role={selectedRole}
        open={isViewUsersDialogOpen}
        onOpenChange={setIsViewUsersDialogOpen}
      />
    </div>
  )
}
