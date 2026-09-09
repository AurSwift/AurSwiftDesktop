import { Plus, Shield } from 'lucide-react'
import { Suspense, lazy, useRef, useState } from 'react'

import { PERMISSIONS } from '@app/shared/constants/permissions'

import { Button } from '@/components/ui/button'
import { useUserPermissions } from '@/features/dashboard/hooks/use-user-permissions'
import { useAuth } from '@/shared/hooks/use-auth'
import { getLogger } from '@/shared/utils/logger'

import { UserDataTable } from '../components'
import {
  useCreateUser,
  useDeleteUser,
  useStaffUsers,
  useUpdateUser,
  useUserDialogs,
  useUserFilters,
} from '../hooks'
import type { UserCreateFormData, UserUpdateFormData } from '../schemas'

const logger = getLogger('user-management-view')

// Lazy load modal components for better performance
const AddUserModal = lazy(() =>
  import('../components').then(mod => ({ default: mod.AddUserModal }))
)
const EditUserModal = lazy(() =>
  import('../components').then(mod => ({ default: mod.EditUserModal }))
)
const ViewUserModal = lazy(() =>
  import('../components').then(mod => ({ default: mod.ViewUserModal }))
)
const DeleteConfirmationDialog = lazy(() =>
  import('../components').then(mod => ({
    default: mod.DeleteConfirmationDialog,
  }))
)

export default function UserManagementView() {
  const safeFocusRef = useRef<HTMLDivElement>(null)
  const { user } = useAuth()
  const { hasPermission, isLoading: isLoadingPermissions } = useUserPermissions()
  const { staffUsers, isLoading: isLoadingUsers, refetch } = useStaffUsers()
  const { searchTerm, setSearchTerm, filterRole, filteredUsers } = useUserFilters(staffUsers)
  const {
    isAddDialogOpen,
    isEditDialogOpen,
    isViewDialogOpen,
    selectedUser,
    openAddDialog,
    closeAddDialog,
    openEditDialog,
    closeEditDialog,
    openViewDialog,
    closeViewDialog,
    setIsAddDialogOpen,
    setIsEditDialogOpen,
    setIsViewDialogOpen,
  } = useUserDialogs()
  const { createStaffUser, isLoading: isCreating } = useCreateUser()
  const { updateStaffUser, isLoading: isUpdating } = useUpdateUser()
  const { deleteStaffUser, isLoading: isDeleting } = useDeleteUser()

  const canManageUsers = hasPermission(PERMISSIONS.USERS_MANAGE)

  // Role options for filter
  const roleOptions = [
    { label: 'Admin', value: 'admin' },
    { label: 'Manager', value: 'manager' },
    { label: 'Cashier', value: 'cashier' },
    { label: 'Staff', value: 'staff' },
  ]

  // Delete confirmation dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<{
    id: string
    name: string
  } | null>(null)

  // Handle loading state
  if (!user || isLoadingPermissions) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs sm:text-sm md:text-base lg:text-base text-muted-foreground">
            Loading...
          </p>
        </div>
      </div>
    )
  }

  // Handle access denied
  if (!canManageUsers) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Shield className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 text-gray-400 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl font-semibold text-gray-900 mb-2">
            Access Denied
          </h3>
          <p className="text-xs sm:text-sm md:text-base lg:text-base text-gray-600">
            You don't have permission to access user management.
          </p>
        </div>
      </div>
    )
  }

  // Handle create user
  const handleCreateUser = async (data: UserCreateFormData) => {
    logger.info('handleCreateUser called with:', data)
    try {
      const result = await createStaffUser(data)
      logger.info('Create result:', result)
      if (result.success) {
        // Close immediately for better UX; refresh list in background
        closeAddDialog()
        // Prevent any "Enter" key repeat from activating the Back button after the drawer closes
        requestAnimationFrame(() => safeFocusRef.current?.focus())
        void refetch()
      } else {
        logger.error('Create failed:', result.errors)
        // Error is already shown by the hook via toast
      }
    } catch (error) {
      logger.error('Error in handleCreateUser:', error)
      // Error handling is done in the hook
    }
  }

  // Handle update user
  const handleUpdateUser = async (data: UserUpdateFormData) => {
    logger.info('handleUpdateUser called with:', data)
    const result = await updateStaffUser(data)
    logger.info('Update result:', result)
    if (result.success) {
      await refetch()
      closeEditDialog()
    } else {
      // Error is already shown by the hook via toast
      logger.error('Update failed:', result.errors)
    }
  }

  // Handle delete user - now with proper confirmation dialog
  const handleDeleteUser = (userId: string, userName: string) => {
    setUserToDelete({ id: userId, name: userName })
    setDeleteDialogOpen(true)
  }

  // Confirm delete action
  const confirmDelete = async () => {
    if (!userToDelete) return

    const result = await deleteStaffUser(userToDelete.id, userToDelete.name)
    if (result.success) {
      await refetch()
      setDeleteDialogOpen(false)
      setUserToDelete(null)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      {/* Focus target to avoid accidental navigation on drawer close */}
      <div ref={safeFocusRef} tabIndex={-1} className="sr-only" aria-hidden="true" />

      <header className="flex shrink-0 flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-5 font-mono text-xs font-bold uppercase text-primary">
            ACCESS CONTROL <span className="mx-3 text-primary/80">/</span> USERS
          </p>
          <h1 className="font-mono text-3xl font-bold leading-tight text-foreground sm:text-4xl">
            User management
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Manage staff access and account details across your store.
          </p>
        </div>

        <Button
          className="h-12 w-full shrink-0 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground hover:bg-primary/90 sm:w-auto"
          onClick={openAddDialog}
          aria-label="Add staff member"
        >
          <Plus className="mr-2 h-4 w-4" />
          New user
        </Button>
      </header>

      {/* Staff Table - fills remaining height */}
      <div className="flex-1 min-h-0 flex flex-col">
        <UserDataTable
          users={filteredUsers}
          isLoading={isLoadingUsers}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filterRole={filterRole}
          roleOptions={roleOptions}
          onViewUser={openViewDialog}
          onEditUser={openEditDialog}
          onDeleteUser={handleDeleteUser}
          onAddUser={openAddDialog}
        />
      </div>

      {/* Add User Modal (Drawer variant) */}
      <Suspense fallback={null}>
        <AddUserModal
          variant="drawer"
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          onSubmit={handleCreateUser}
          isLoading={isCreating}
        />
      </Suspense>

      {/* Edit User Modal (Drawer variant) */}
      {selectedUser && (
        <Suspense fallback={null}>
          <EditUserModal
            variant="drawer"
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            user={selectedUser}
            onSubmit={handleUpdateUser}
            isLoading={isUpdating}
          />
        </Suspense>
      )}

      {/* View User Modal (Drawer variant) */}
      {selectedUser && (
        <Suspense fallback={null}>
          <ViewUserModal
            variant="drawer"
            open={isViewDialogOpen}
            onOpenChange={setIsViewDialogOpen}
            user={selectedUser}
            onEdit={() => {
              closeViewDialog()
              openEditDialog(selectedUser)
            }}
          />
        </Suspense>
      )}

      {/* Delete Confirmation Dialog */}
      {userToDelete && (
        <Suspense fallback={null}>
          <DeleteConfirmationDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            userName={userToDelete.name}
            onConfirm={confirmDelete}
            isLoading={isDeleting}
          />
        </Suspense>
      )}
    </div>
  )
}
