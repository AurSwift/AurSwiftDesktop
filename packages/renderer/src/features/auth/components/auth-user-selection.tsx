import { useCallback, useEffect, useRef, useState } from 'react'

import { useAuth } from '@/shared/hooks'
import { getLogger } from '@/shared/utils/logger'
import { getUserRoleName } from '@/shared/utils/rbac-helpers'
import { getAppVersion } from '@/shared/utils/version'
import type { UserForLogin } from '@/types/domain'

import { AuthHeader } from './auth-header'
import { PinEntryScreen } from './pin-entry-screen'
import { UserSelectionGrid } from './user-selection-grid'
import { getUserColor } from './utils'

const logger = getLogger('auth-user-selection')

/**
 * Full-screen auth component with the operator list and PIN entry visible together.
 */
export function AuthUserSelection() {
  const [users, setUsers] = useState<UserForLogin[]>([])
  const [selectedUser, setSelectedUser] = useState<UserForLogin | null>(null)
  const [pin, setPin] = useState('')
  const [loginError, setLoginError] = useState('')
  const { login, isLoading } = useAuth()
  const loginInFlightRef = useRef(false)

  const logoSrc = `${import.meta.env.BASE_URL}logo.png`

  const loadUsers = useCallback(async () => {
    try {
      const response = await window.authAPI.getAllActiveUsers()
      if (response.success && response.users) {
        const cashierCount = { count: 0 }
        const mappedUsers = response.users.map((user: UserForLogin) => {
          const roleName = getUserRoleName(user)
          const color = getUserColor(roleName, cashierCount.count)
          if (roleName === 'cashier') {
            cashierCount.count++
          }
          return {
            id: user.id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            roleName: roleName,
            color,
          }
        })
        setUsers(mappedUsers)
      }
    } catch (error) {
      logger.error('Failed to fetch users:', error)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const handleUserSelect = (user: UserForLogin) => {
    setSelectedUser(user)
    setPin('')
    setLoginError('')
  }

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + digit)
    }
  }

  const handleDeletePin = () => {
    setPin(prev => prev.slice(0, -1))
  }

  const attemptLogin = useCallback(async () => {
    if (!selectedUser || pin.length !== 4) return
    if (isLoading || loginInFlightRef.current) return

    loginInFlightRef.current = true
    try {
      setLoginError('')
      const result = await login(selectedUser.username, pin, false)
      if (!result.success) {
        setLoginError(result.message)
        setPin('')
      }
    } finally {
      loginInFlightRef.current = false
    }
  }, [isLoading, login, pin, selectedUser])

  useEffect(() => {
    if (pin.length === 4 && selectedUser) {
      void attemptLogin()
    }
  }, [attemptLogin, pin.length, selectedUser])

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      <AuthHeader />

      <div className="relative mt-[52px] flex h-[calc(100%_-_52px)] w-[340px] shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar px-8 py-10 shadow-[2px_0_24px_rgba(0,0,0,0.2)]">
        <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-sidebar-primary/70 to-transparent" />

        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-[42px] w-[42px] items-center justify-center overflow-hidden rounded-xl border border-sidebar-primary/40 bg-sidebar-accent text-lg font-bold text-sidebar-accent-foreground shadow-[0_0_18px_rgba(243,183,59,0.18)]">
            <img
              src={logoSrc}
              alt="Logo"
              className="h-full w-full object-contain p-1.5"
              onError={event => {
                const target = event.target as HTMLImageElement
                target.style.display = 'none'
              }}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold uppercase text-foreground">AURSWIFT</span>
            <span className="text-[10px] font-normal uppercase text-muted-foreground">
              Point of Sale &middot; v{getAppVersion()}
            </span>
          </div>
        </div>

        <div className="mb-4 text-[10px] font-semibold uppercase text-muted-foreground">
          Select Operator
        </div>

        <UserSelectionGrid
          users={users}
          selectedUser={selectedUser}
          onUserSelect={handleUserSelect}
        />
      </div>

      <div className="mt-[52px] flex h-[calc(100%_-_52px)] flex-1 flex-col items-center justify-center bg-background px-11 py-10">
        <PinEntryScreen
          user={selectedUser}
          pin={pin}
          loginError={loginError}
          isLoading={isLoading}
          onPinInput={handlePinInput}
          onDeletePin={handleDeletePin}
          onUnlock={attemptLogin}
        />
      </div>
    </div>
  )
}
