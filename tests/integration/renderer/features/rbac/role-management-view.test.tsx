import '@testing-library/jest-dom'
import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import RoleManagementView from '../../../../../packages/renderer/src/features/rbac/views/role-management-view'
import { createMockRoles } from '../../../../shared/factories/rbac.fixture'
import { render, screen, userEvent, waitFor } from '../../../../shared/utils/render-helpers'

const adminUser = {
  id: 'user-1',
  businessId: 'business-1',
  primaryRole: { name: 'admin' },
}

vi.mock('@/shared/hooks/use-auth', () => ({
  useAuth: () => ({ user: adminUser }),
}))

describe('RoleManagementView', () => {
  beforeEach(() => {
    vi.mocked((window as any).authStore.get).mockResolvedValue('token')
    const roles = createMockRoles(3)
    vi.mocked((window as any).rbacAPI.roles.list).mockResolvedValue({
      success: true,
      data: roles,
    })
    vi.mocked((window as any).rbacAPI.roles.getUsersByRole).mockResolvedValue({
      success: true,
      data: [],
    })
  })

  it('renders and loads roles on mount', async () => {
    render(<RoleManagementView />)
    await waitFor(() => {
      expect((window as any).rbacAPI.roles.list).toHaveBeenCalledWith('token', 'business-1')
    })
    expect(screen.getByText('Role management')).toBeInTheDocument()
    expect(screen.getByText(/access control/i)).toBeInTheDocument()
    expect(screen.getByText(/define who can do what across your store/i)).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByText('Role 0')).toBeInTheDocument()
    })
  })

  it('search filters roles', async () => {
    const user = userEvent.setup()
    render(<RoleManagementView />)
    await waitFor(() => {
      expect(screen.getByText('Role 0')).toBeInTheDocument()
    })
    const searchInput = screen.getByPlaceholderText(/search roles/i)
    await user.type(searchInput, 'Role 0')
    await waitFor(() => {
      expect(screen.getByText('Role 0')).toBeInTheDocument()
      expect(screen.queryByText('Role 1')).not.toBeInTheDocument()
    })
  })

  it('New button opens create drawer', async () => {
    const user = userEvent.setup()
    render(<RoleManagementView />)
    await waitFor(() => {
      expect(screen.getByText('Role 0')).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: /new role/i }))
    expect(screen.getByPlaceholderText(/inventory_specialist/i)).toBeInTheDocument()
  })

  it('renders table actions in the redesigned toolbar', async () => {
    render(<RoleManagementView />)
    await waitFor(() => {
      expect(screen.getByText('Role 0')).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: /filters/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sort/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /compact/i })).toBeInTheDocument()
  })

  it('shows pagination when many roles', async () => {
    vi.mocked((window as any).rbacAPI.roles.list).mockResolvedValue({
      success: true,
      data: createMockRoles(15),
    })
    render(<RoleManagementView />)
    await waitFor(() => {
      expect((window as any).rbacAPI.roles.list).toHaveBeenCalled()
    })
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
  })
})
