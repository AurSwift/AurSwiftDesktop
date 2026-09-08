/**
 * Auth UI color utilities for the dark-themed login screen.
 * Colors are hex strings used in inline styles (not Tailwind classes)
 * to work with the dark atmospheric design.
 */

const ROLE_COLORS: Record<string, string> = {
  admin: '#f3b73b',
  manager: '#22c55e',
  cashier: '#a5abb8',
}

const CASHIER_COLORS = ['#a5abb8', '#f8c24a', '#8b93a3', '#d5a331']

export const getUserColor = (role: string, index: number): string => {
  if (role === 'cashier') {
    return CASHIER_COLORS[index % CASHIER_COLORS.length]
  }
  return ROLE_COLORS[role] || '#a5abb8'
}

/**
 * Get initials from a user's first and last name.
 */
export const getInitials = (firstName: string, lastName: string): string => {
  const first = firstName?.charAt(0) || ''
  const last = lastName?.charAt(0) || ''
  return (first + last).toUpperCase()
}
