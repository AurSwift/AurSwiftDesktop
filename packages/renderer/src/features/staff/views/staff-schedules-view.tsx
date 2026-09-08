// Optimized: Import individual functions to reduce bundle size (date-fns v4 supports tree-shaking with named imports)
import {
  addWeeks,
  eachDayOfInterval,
  endOfWeek,
  format,
  isSameDay,
  isToday,
  startOfDay,
  startOfWeek,
} from 'date-fns'
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  MoreHorizontal,
  Plus,
  Search,
  Table as TableIcon,
  User,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { PERMISSIONS } from '@app/shared/constants/permissions'

import { TimePicker } from '@/components/time-picker'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AdaptiveKeyboard, AdaptiveTextarea } from '@/features/adaptive-keyboard'
import { useUserPermissions } from '@/features/dashboard/hooks/use-user-permissions'
import { useKeyboardWithRHF } from '@/shared/hooks'
import { useAuth } from '@/shared/hooks/use-auth'
import { cn } from '@/shared/utils/cn'
import { getLogger } from '@/shared/utils/logger'
import { getUserRoleDisplayName, getUserRoleName } from '@/shared/utils/rbac-helpers'

import { useScheduleForm } from '../hooks/use-schedule-form'
import type { ScheduleFormData, ScheduleUpdateData } from '../schemas/schedule-schema'

const logger = getLogger('staff-schedules-view')

// Using database interfaces with RBAC support
interface Staff {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  businessName: string
  businessId: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  // RBAC fields (from backend)
  primaryRoleId?: string
  roleName?: string // From backend join query (lowercase role name)
  primaryRole?: {
    id: string
    name: string
    displayName: string
    description?: string
    permissions?: unknown[]
  }
}

interface Schedule {
  id: string
  staffId: string
  businessId: string
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  status: 'upcoming' | 'active' | 'completed' | 'missed'
  assignedRegister?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

interface StaffSchedulesViewProps {
  onBack: () => void
}

const StaffSchedulesView: React.FC<StaffSchedulesViewProps> = ({ onBack }) => {
  const { user } = useAuth()
  const { hasPermission, isLoading: isLoadingPermissions } = useUserPermissions()

  // RBAC: Determine which roles the current user can schedule
  // Admin: can schedule both cashiers and managers (has SCHEDULES_MANAGE_ALL)
  // Manager: can only schedule cashiers (has SCHEDULES_MANAGE_CASHIERS)
  const canScheduleAll = hasPermission(PERMISSIONS.SCHEDULES_MANAGE_ALL)
  const canScheduleCashiers = hasPermission(PERMISSIONS.SCHEDULES_MANAGE_CASHIERS)

  // State for cashiers - will be loaded from database (filtered by permissions for form dropdown)
  const [cashiers, setCashiers] = useState<Staff[]>([])

  // State for all staff members - for displaying schedule cards (not filtered by permissions)
  const [allStaff, setAllStaff] = useState<Staff[]>([])

  // State for schedules - will be loaded from database
  const [schedules, setSchedules] = useState<Schedule[]>([])

  // Loading states
  const [isLoadingCashiers, setIsLoadingCashiers] = useState(true)
  const [isLoadingSchedules, setIsLoadingSchedules] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)

  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // Delete confirmation dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [scheduleToDelete, setScheduleToDelete] = useState<Schedule | null>(null)

  // Get business ID from current authenticated user
  const businessId = user?.businessId || ''

  // Load cashiers/staff users
  useEffect(() => {
    const loadCashiers = async () => {
      if (!businessId || isLoadingPermissions) {
        setIsLoadingCashiers(false)
        return
      }

      try {
        setIsLoadingCashiers(true)
        const response = await window.scheduleAPI.getCashierUsers(businessId)
        if (response.success && response.data) {
          const allUsers = response.data as Staff[]
          logger.info(`[loadCashiers] Received ${allUsers.length} users from API`)

          // Log all users for debugging
          allUsers.forEach(user => {
            const roleName = getUserRoleName(user)
            logger.info(
              `[loadCashiers] User: ${user.firstName} ${user.lastName} (${user.id}), roleName: ${user.roleName}, primaryRoleId: ${user.primaryRoleId}, resolved role: ${roleName}`
            )
          })

          // RBAC-based filtering: Filter staff members based on user's permissions
          // - Admin (SCHEDULES_MANAGE_ALL): can schedule cashiers and managers
          // - Manager (SCHEDULES_MANAGE_CASHIERS): can only schedule cashiers
          const filteredUsers = allUsers.filter(staffUser => {
            const staffRoleName = getUserRoleName(staffUser)

            // Skip admin users (they shouldn't have schedules)
            if (staffRoleName === 'admin') {
              return false
            }

            // If user can schedule all, include both cashiers and managers
            if (canScheduleAll) {
              return staffRoleName === 'cashier' || staffRoleName === 'manager'
            }

            // If user can only schedule cashiers, filter to cashiers only
            if (canScheduleCashiers) {
              return staffRoleName === 'cashier'
            }

            // No permission - don't show any users
            logger.warn(`[loadCashiers] User ${user?.id} has no schedule management permissions`)
            return false
          })

          logger.info(
            `[loadCashiers] Filtered to ${filteredUsers.length} staff members out of ${allUsers.length} total users (canScheduleAll: ${canScheduleAll}, canScheduleCashiers: ${canScheduleCashiers})`
          )

          if (filteredUsers.length === 0 && allUsers.length > 0) {
            logger.warn(
              `[loadCashiers] No staff members available for scheduling. Check permissions or ensure users have roles assigned.`
            )
          }

          setCashiers(filteredUsers)

          // Store ALL non-admin staff for display purposes (to show names in schedule cards)
          // This is separate from the filtered list - managers need to see schedule names
          // even if they can't edit those schedules (e.g., other managers' schedules)
          const allNonAdminStaff = allUsers.filter(staffUser => {
            const staffRoleName = getUserRoleName(staffUser)
            logger.info(
              `[loadCashiers] allStaff filter: ${staffUser.firstName} ${staffUser.lastName} (${staffUser.id}), roleName: ${staffRoleName}`
            )
            return staffRoleName !== 'admin'
          })
          logger.info(
            `[loadCashiers] Set allStaff to ${allNonAdminStaff.length} users (all non-admin staff for display)`
          )
          setAllStaff(allNonAdminStaff)
        } else {
          logger.error('Failed to load staff members:', response.message)
          toast.error('Failed to load staff members', {
            description: response.message || 'Please try again',
          })
        }
      } catch (error) {
        logger.error('Error loading cashiers:', error)
        toast.error('Error loading staff members', {
          description: 'Please refresh the page and try again',
        })
      } finally {
        setIsLoadingCashiers(false)
      }
    }

    loadCashiers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId, isLoadingPermissions, canScheduleAll, canScheduleCashiers])

  // Load schedules
  useEffect(() => {
    const loadSchedules = async () => {
      if (!businessId) {
        setIsLoadingSchedules(false)
        return
      }

      try {
        setIsLoadingSchedules(true)
        const response = await window.scheduleAPI.getByBusiness(businessId)
        if (response.success && response.data) {
          setSchedules(response.data as Schedule[])
        } else {
          toast.error('Failed to load schedules', {
            description: response.message || 'Please try again',
          })
        }
      } catch (error) {
        logger.error('Error loading schedules:', error)
        toast.error('Error loading schedules', {
          description: 'Please refresh the page and try again',
        })
      } finally {
        setIsLoadingSchedules(false)
      }
    }

    loadSchedules()
  }, [businessId])
  const safeFocusRef = useRef<HTMLDivElement>(null)
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('calendar')

  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'cashier' | 'manager' | 'staff'>('all')
  // Calendar view functions - memoized for performance
  const weekStart = useMemo(() => startOfWeek(currentWeek, { weekStartsOn: 1 }), [currentWeek])
  const weekEnd = useMemo(() => endOfWeek(currentWeek, { weekStartsOn: 1 }), [currentWeek])
  const weekDays = useMemo(
    () => eachDayOfInterval({ start: weekStart, end: weekEnd }),
    [weekStart, weekEnd]
  )

  // Memoized event handlers
  const goToPreviousWeek = useCallback(() => {
    setCurrentWeek(addWeeks(currentWeek, -1))
  }, [currentWeek])

  const goToNextWeek = useCallback(() => {
    setCurrentWeek(addWeeks(currentWeek, 1))
  }, [currentWeek])

  const goToToday = useCallback(() => {
    setCurrentWeek(new Date())
    setSelectedDate(new Date())
  }, [])

  const resetForm = useCallback(() => {
    setSelectedDate(new Date())
    setEditingSchedule(null)
  }, [])

  const setupDrawerForm = useCallback(
    (schedule?: Schedule, date?: Date) => {
      if (schedule) {
        setEditingSchedule(schedule)
        // Parse the date from the schedule's startTime (ISO format)
        const scheduleDate = new Date(schedule.startTime)
        setSelectedDate(scheduleDate)
      } else {
        resetForm()
        if (date) {
          setSelectedDate(date)
        }
      }
    },
    [resetForm]
  )

  const openDrawer = useCallback(
    (schedule?: Schedule, date?: Date) => {
      setupDrawerForm(schedule, date)
      setIsDrawerOpen(true)
    },
    [setupDrawerForm]
  )

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false)
    resetForm()
  }, [resetForm])

  // Configuration constants for shift validation
  const SHIFT_CONFIG = {
    MIN_DURATION_MINUTES: 60, // 1 hour minimum as recommended in shiftallCases.md
    MAX_DURATION_MINUTES: 16 * 60, // 16 hours maximum (configurable between 12-16)
    ALLOW_BACKDATED_SHIFTS: false, // Only managers should be able to create past shifts
  }

  // Helper function to calculate shift duration handling overnight shifts
  const calculateShiftDuration = (startTime: string, endTime: string) => {
    // Validate time format first
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return -1 // Invalid time format
    }

    const [startHour, startMinute] = startTime.split(':').map(Number)
    const [endHour, endMinute] = endTime.split(':').map(Number)

    // Check for invalid hour/minute values
    if (
      startHour < 0 ||
      startHour > 23 ||
      startMinute < 0 ||
      startMinute > 59 ||
      endHour < 0 ||
      endHour > 23 ||
      endMinute < 0 ||
      endMinute > 59
    ) {
      return -1 // Invalid time values
    }

    const startTotalMinutes = startHour * 60 + startMinute
    let endTotalMinutes = endHour * 60 + endMinute

    // Case 1: Start time = End time (Invalid)
    if (startTotalMinutes === endTotalMinutes) {
      return 0 // No duration
    }

    // If end time is earlier in the day than start time, assume it's next day (overnight shift)
    if (endTotalMinutes < startTotalMinutes) {
      endTotalMinutes += 24 * 60 // Add 24 hours
    }

    return endTotalMinutes - startTotalMinutes
  }

  // Helper function to check if shift is overnight
  const isOvernightShift = (startTime: string, endTime: string) => {
    const [startHour, startMinute] = startTime.split(':').map(Number)
    const [endHour, endMinute] = endTime.split(':').map(Number)

    const startTotalMinutes = startHour * 60 + startMinute
    const endTotalMinutes = endHour * 60 + endMinute

    return endTotalMinutes < startTotalMinutes
  }

  /**
   * Helper function to check for shift overlaps
   *
   * Overlap detection rules:
   * - Two shifts overlap if they have any time in common
   * - Exact boundaries are NOT considered overlaps (e.g., shift ending at 5pm and another starting at 5pm are allowed)
   * - Uses strict comparison (< and >) so shifts can be back-to-back
   * - Handles overnight shifts correctly by extending end time to next day
   *
   * @param newStartTime - Start time in HH:mm format
   * @param newEndTime - End time in HH:mm format
   * @param selectedDate - Date for the new shift
   * @param staffId - Staff member ID to check overlaps for
   * @param excludeScheduleId - Optional schedule ID to exclude from overlap check (for editing)
   * @returns true if there's an overlap, false otherwise
   */
  const checkShiftOverlap = (
    newStartTime: string,
    newEndTime: string,
    selectedDate: Date,
    staffId: string,
    excludeScheduleId?: string
  ) => {
    // Create proper Date objects for comparison using startOfDay for consistency
    const baseDate = startOfDay(selectedDate)
    const newStart = new Date(baseDate)
    const [startHour, startMinute] = newStartTime.split(':').map(Number)
    newStart.setHours(startHour, startMinute, 0, 0)

    const newEnd = new Date(baseDate)
    const [endHour, endMinute] = newEndTime.split(':').map(Number)
    newEnd.setHours(endHour, endMinute, 0, 0)

    // Handle overnight shifts (end time is next day)
    if (isOvernightShift(newStartTime, newEndTime)) {
      newEnd.setDate(newEnd.getDate() + 1)
    }

    // Check against existing schedules for this staff member
    return schedules.some(schedule => {
      // Skip the schedule being edited
      if (excludeScheduleId && schedule.id === excludeScheduleId) {
        return false
      }

      // Only check schedules for the same staff member
      if (schedule.staffId !== staffId) {
        return false
      }

      // Parse existing schedule times (already in ISO format from database)
      const existingStart = new Date(schedule.startTime)
      const existingEnd = new Date(schedule.endTime)

      // Overlap detection: shifts overlap if they have any time in common
      // Using strict comparison (< and >) means exact boundaries are NOT overlaps
      // Example: Shift 1 ends at 5:00 PM, Shift 2 starts at 5:00 PM → No overlap (allowed)
      // Example: Shift 1 ends at 5:00 PM, Shift 2 starts at 4:59 PM → Overlap (not allowed)
      const hasOverlap = newStart < existingEnd && newEnd > existingStart

      return hasOverlap
    })
  }

  // Schedule form component - using React Hook Form
  const ScheduleFormContent: React.FC<{
    editingSchedule: Schedule | null
    selectedDate: Date
    setSelectedDate: (date: Date) => void
    isDatePickerOpen: boolean
    setIsDatePickerOpen: (open: boolean) => void
    cashiers: Staff[]
    isLoadingCashiers: boolean
    businessId: string
    checkShiftOverlap: (
      newStartTime: string,
      newEndTime: string,
      selectedDate: Date,
      staffId: string,
      excludeScheduleId?: string
    ) => boolean
    canScheduleAll: boolean
    canScheduleCashiers: boolean
    onClose: () => void
    isOpen?: boolean
    showButtons?: boolean
    onSuccess: (schedule: Schedule) => void
  }> = ({
    editingSchedule,
    selectedDate,
    setSelectedDate,
    isDatePickerOpen,
    setIsDatePickerOpen,
    cashiers,
    isLoadingCashiers,
    businessId,
    checkShiftOverlap,
    canScheduleAll,
    canScheduleCashiers,
    onClose,
    isOpen = true,
    showButtons = true,
    onSuccess,
  }) => {
    const {
      form,
      handleSubmit: formHandleSubmit,
      isSubmitting,
      isEditMode,
    } = useScheduleForm({
      schedule: editingSchedule,
      selectedDate,
      businessId,
      onSubmit: async data => {
        // RBAC: Validate permission to schedule the selected staff member
        const selectedStaffMember = cashiers.find(c => c.id === data.staffId)
        if (!selectedStaffMember) {
          throw new Error('Selected staff member not found')
        }

        const staffRoleName = getUserRoleName(selectedStaffMember)

        // Check if user has permission to schedule this staff member
        if (staffRoleName === 'manager' && !canScheduleAll) {
          throw new Error(
            'You do not have permission to schedule managers. Only cashiers can be scheduled.'
          )
        }

        if (staffRoleName === 'cashier' && !canScheduleCashiers && !canScheduleAll) {
          throw new Error('You do not have permission to create schedules.')
        }

        // Check for overlapping shifts (business logic)
        if (
          checkShiftOverlap(
            data.startTime,
            data.endTime,
            new Date(data.date),
            data.staffId,
            editingSchedule?.id
          )
        ) {
          const staffMember = cashiers.find(c => c.id === data.staffId)
          const staffName = staffMember
            ? `${staffMember.firstName} ${staffMember.lastName}`
            : 'This staff member'
          throw new Error(`${staffName} already has an overlapping shift scheduled.`)
        }

        // Create proper Date objects in local timezone, then convert to ISO strings for UTC storage
        const [startHour, startMinute] = data.startTime.split(':').map(Number)
        const startDateTime = new Date(data.date)
        startDateTime.setHours(startHour, startMinute, 0, 0)

        const [endHour, endMinute] = data.endTime.split(':').map(Number)
        const endDateTime = new Date(data.date)
        endDateTime.setHours(endHour, endMinute, 0, 0)

        // Handle overnight shifts (crossing midnight)
        if (isOvernightShift(data.startTime, data.endTime)) {
          endDateTime.setDate(endDateTime.getDate() + 1)
        }

        // Convert to ISO strings for UTC storage in database
        const startDateTimeISO = startDateTime.toISOString()
        const endDateTimeISO = endDateTime.toISOString()

        if (isEditMode && editingSchedule) {
          const response = await window.scheduleAPI.update(editingSchedule.id, {
            staffId: data.staffId,
            startTime: startDateTimeISO,
            endTime: endDateTimeISO,
            assignedRegister: data.assignedRegister || undefined,
            notes: data.notes || undefined,
          })

          if (response.success && response.data) {
            keyboard.handleCloseKeyboard()
            onSuccess(response.data as Schedule)
          } else {
            throw new Error(response.message || 'Failed to update schedule')
          }
        } else {
          const response = await window.scheduleAPI.create({
            staffId: data.staffId,
            businessId: businessId,
            startTime: startDateTimeISO,
            endTime: endDateTimeISO,
            assignedRegister: data.assignedRegister || undefined,
            notes: data.notes || undefined,
          })

          if (response.success && response.data) {
            keyboard.handleCloseKeyboard()
            onSuccess(response.data as Schedule)
          } else {
            throw new Error(response.message || 'Failed to create schedule')
          }
        }
      },
      onSuccess: onClose,
    })

    const handleSubmit = formHandleSubmit

    // Keyboard integration
    const keyboard = useKeyboardWithRHF<ScheduleFormData | ScheduleUpdateData>({
      setValue: form.setValue,
      watch: form.watch,
      fieldConfigs: {
        notes: { keyboardMode: 'qwerty' },
      },
    })

    // Close keyboard when drawer closes
    useEffect(() => {
      if (!isOpen) {
        keyboard.handleCloseKeyboard()
      }
    }, [isOpen, keyboard])

    const startTime = form.watch('startTime')
    const endTime = form.watch('endTime')

    return (
      <Form {...form}>
        <form
          onSubmit={handleSubmit}
          className={showButtons ? 'space-y-4' : 'flex flex-col h-full'}
        >
          {/* Fixed Buttons Section - Only in drawer mode */}
          {!showButtons && (
            <div className="border-b bg-background shrink-0">
              <div className="flex space-x-2 px-6 pt-4 pb-4">
                <Button type="submit" className="flex-1" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : isEditMode ? 'Update Schedule' : 'Create Schedule'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    keyboard.handleCloseKeyboard()
                    onClose()
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Scrollable Form Content */}
          <div className={showButtons ? '' : 'p-6 overflow-y-auto flex-1 min-h-0 space-y-4'}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="staffId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Staff Member</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || ''}
                      disabled={isSubmitting || isLoadingCashiers}
                      onOpenChange={() => keyboard.handleCloseKeyboard()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={
                              isLoadingCashiers ? 'Loading staff...' : 'Select staff member'
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isLoadingCashiers ? (
                          <SelectItem value="loading" disabled>
                            Loading staff members...
                          </SelectItem>
                        ) : cashiers.length === 0 ? (
                          <SelectItem value="no-staff" disabled>
                            No staff members found. Create staff users first.
                          </SelectItem>
                        ) : (
                          cashiers.map(cashier => (
                            <SelectItem key={cashier.id} value={cashier.id}>
                              <div className="flex items-center gap-2">
                                <User className="w-4 h-4" />
                                <div>
                                  <div className="font-medium">
                                    {cashier.firstName} {cashier.lastName}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {cashier.email} • {getUserRoleDisplayName(cashier)}
                                  </div>
                                </div>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Schedule Date</FormLabel>
                    <Popover
                      open={isDatePickerOpen}
                      onOpenChange={open => {
                        keyboard.handleCloseKeyboard()
                        setIsDatePickerOpen(open)
                      }}
                    >
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                            type="button"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(new Date(field.value), 'PPP') : 'Pick a date'}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={date => {
                            if (date) {
                              setSelectedDate(date)
                              field.onChange(format(date, 'yyyy-MM-dd'))
                            }
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* <FormField
                  control={form.control}
                  name="assignedRegister"
                  render={() => (
                    <FormItem>
                      <FormLabel>Assigned Register</FormLabel>
                      <FormControl>
                        <AdaptiveFormField
                          variant="borderOnly"
                          id="assignedRegister"
                          label=""
                          value={keyboard.formValues.assignedRegister || ""}
                          placeholder="e.g. Register 1, Main POS"
                          readOnly
                          onClick={() =>
                            keyboard.handleFieldFocus("assignedRegister")
                          }
                          onFocus={() =>
                            keyboard.handleFieldFocus("assignedRegister")
                          }
                          error={
                            form.formState.errors.assignedRegister?.message
                          }
                          className={cn(
                            keyboard.activeField === "assignedRegister" &&
                              "ring-2 ring-primary border-primary",
                            isSubmitting && "opacity-50 cursor-not-allowed"
                          )}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                /> */}

              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <TimePicker
                        id="startTime"
                        label="Start Time"
                        value={field.value || ''}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <TimePicker
                        id="endTime"
                        label="End Time"
                        value={field.value || ''}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {startTime && endTime && (
                <div className="md:col-span-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Clock className="w-4 h-4 text-slate-600 shrink-0" />
                    <span className="font-medium text-slate-800 text-sm sm:text-base">
                      Shift Duration:
                    </span>
                    <span className="text-slate-700 text-sm sm:text-base">
                      {(() => {
                        const formatTime = (time: string) => {
                          const [hour, minute] = time.split(':').map(Number)
                          const period = hour >= 12 ? 'PM' : 'AM'
                          const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
                          return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`
                        }

                        const durationMinutes = calculateShiftDuration(startTime, endTime)

                        if (durationMinutes === -1) {
                          return 'Invalid time format'
                        }

                        if (durationMinutes === 0) {
                          return 'Start and end time cannot be the same'
                        }

                        const hours = Math.floor(durationMinutes / 60)
                        const minutes = durationMinutes % 60

                        const isOvernight = isOvernightShift(startTime, endTime)

                        let warningText = ''
                        if (durationMinutes < SHIFT_CONFIG.MIN_DURATION_MINUTES) {
                          warningText = ' ⚠️ Too short'
                        } else if (durationMinutes > SHIFT_CONFIG.MAX_DURATION_MINUTES) {
                          warningText = ' ⚠️ Too long'
                        }

                        return `${formatTime(startTime)} - ${formatTime(endTime)}${
                          isOvernight ? ' (+1 day)' : ''
                        } (${hours}h ${minutes}m)${warningText}`
                      })()}
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-2 md:col-span-2">
                <FormLabel>Quick Time Presets</FormLabel>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      form.setValue('startTime', '09:00')
                      form.setValue('endTime', '17:00')
                    }}
                    disabled={isSubmitting}
                  >
                    9 AM - 5 PM
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      form.setValue('startTime', '08:00')
                      form.setValue('endTime', '16:00')
                    }}
                    disabled={isSubmitting}
                  >
                    8 AM - 4 PM
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      form.setValue('startTime', '10:00')
                      form.setValue('endTime', '18:00')
                    }}
                    disabled={isSubmitting}
                  >
                    10 AM - 6 PM
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      form.setValue('startTime', '14:00')
                      form.setValue('endTime', '22:00')
                    }}
                    disabled={isSubmitting}
                  >
                    2 PM - 10 PM
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      form.setValue('startTime', '22:00')
                      form.setValue('endTime', '06:00')
                    }}
                    disabled={isSubmitting}
                  >
                    10 PM - 6 AM (Night)
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      form.setValue('startTime', '23:00')
                      form.setValue('endTime', '07:00')
                    }}
                    disabled={isSubmitting}
                  >
                    11 PM - 7 AM (Night)
                  </Button>
                </div>
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={() => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <AdaptiveTextarea
                        variant="borderOnly"
                        id="notes"
                        label=""
                        value={keyboard.formValues.notes || ''}
                        placeholder="Add any special instructions or notes for this schedule..."
                        readOnly
                        onClick={() => keyboard.handleFieldFocus('notes')}
                        onFocus={() => keyboard.handleFieldFocus('notes')}
                        error={form.formState.errors.notes?.message}
                        className={cn(
                          keyboard.activeField === 'notes' && 'ring-2 ring-primary border-primary',
                          isSubmitting && 'opacity-50 cursor-not-allowed'
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Actions - Only show if showButtons is true */}
          {showButtons && (
            <div
              className={cn(
                'flex flex-col sm:flex-row gap-2 sm:gap-2 pt-4',
                keyboard.showKeyboard && 'pb-[340px]'
              )}
            >
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 text-xs sm:text-sm md:text-base lg:text-base h-8 sm:h-9 md:h-10"
              >
                {isSubmitting ? 'Saving...' : isEditMode ? 'Update Schedule' : 'Create Schedule'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  keyboard.handleCloseKeyboard()
                  onClose()
                }}
                disabled={isSubmitting}
                className="flex-1 text-xs sm:text-sm md:text-base lg:text-base h-8 sm:h-9 md:h-10"
              >
                Cancel
              </Button>
            </div>
          )}

          {/* Adaptive Keyboard */}
          {keyboard.showKeyboard && (
            <div
              className={cn(
                showButtons
                  ? 'sticky bottom-0 left-0 right-0 z-50 mt-4 bg-background'
                  : 'border-t bg-background px-2 py-2 shrink-0'
              )}
            >
              <div className={showButtons ? '' : 'max-w-full overflow-hidden'}>
                <AdaptiveKeyboard
                  onInput={keyboard.handleInput}
                  onBackspace={keyboard.handleBackspace}
                  onClear={keyboard.handleClear}
                  onEnter={() => {
                    // Move to next field or submit if last field
                    if (keyboard.activeField === 'notes') {
                      handleSubmit()
                    } else {
                      keyboard.handleCloseKeyboard()
                    }
                  }}
                  initialMode={
                    (
                      keyboard.activeFieldConfig as {
                        keyboardMode?: 'qwerty' | 'numeric' | 'symbols'
                      }
                    )?.keyboardMode || 'qwerty'
                  }
                  visible={keyboard.showKeyboard}
                  onClose={keyboard.handleCloseKeyboard}
                />
              </div>
            </div>
          )}
        </form>
      </Form>
    )
  }

  const handleDeleteClick = useCallback((schedule: Schedule) => {
    setScheduleToDelete(schedule)
    setDeleteDialogOpen(true)
  }, [])

  const confirmDelete = useCallback(async () => {
    if (!scheduleToDelete) {
      setDeleteDialogOpen(false)
      return
    }

    setIsDeleting(true)
    const toastId = toast.loading('Deleting schedule...')

    try {
      const response = await window.scheduleAPI.delete(scheduleToDelete.id)
      if (response.success) {
        setSchedules(schedules.filter(schedule => schedule.id !== scheduleToDelete.id))
        toast.success('Schedule deleted successfully', { id: toastId })
      } else {
        toast.error('Failed to delete schedule', {
          description: response.message || 'Please try again',
          id: toastId,
        })
      }
    } catch (error) {
      logger.error('Error deleting schedule:', error)
      toast.error('An error occurred', {
        description: 'Failed to delete the schedule. Please try again.',
        id: toastId,
      })
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
      setScheduleToDelete(null)
    }
  }, [scheduleToDelete, schedules])

  // Filter schedules based on user permissions
  // Managers should only see cashier schedules, not their own or other managers' schedules
  const filteredSchedules = useMemo(() => {
    let filtered = schedules

    // RBAC filtering
    if (canScheduleAll) {
      filtered = schedules
    } else if (canScheduleCashiers) {
      filtered = schedules.filter(schedule => {
        const staffMember = allStaff.find(s => s.id === schedule.staffId)
        if (!staffMember) {
          logger.warn(
            `[filteredSchedules] Staff member not found for schedule ${schedule.id}, staffId: ${schedule.staffId}`
          )
          return false
        }
        const staffRoleName = getUserRoleName(staffMember)
        return staffRoleName === 'cashier'
      })
    } else {
      filtered = []
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(schedule => {
        const staffMember = allStaff.find(s => s.id === schedule.staffId)
        if (!staffMember) return false
        const staffName = `${staffMember.firstName} ${staffMember.lastName}`.toLowerCase()
        return staffName.includes(searchTerm.toLowerCase())
      })
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(schedule => {
        const staffMember = allStaff.find(s => s.id === schedule.staffId)
        if (!staffMember) return false
        return getUserRoleName(staffMember) === roleFilter
      })
    }

    return filtered
  }, [schedules, allStaff, canScheduleAll, canScheduleCashiers, searchTerm, roleFilter])

  // Memoized function to get schedules for a date
  const getSchedulesForDate = useCallback(
    (date: Date) => {
      return filteredSchedules.filter(schedule => {
        return isSameDay(new Date(schedule.startTime), date)
      })
    },
    [filteredSchedules]
  )

  const getStaffName = useCallback(
    (staffId: string) => {
      const staffMember = allStaff.find(staff => staff.id === staffId)
      return staffMember
        ? `${staffMember.firstName} ${staffMember.lastName}`
        : `Unknown Staff (${staffId?.slice(0, 8)}...)`
    },
    [allStaff]
  )

  const getStaffInitials = (staff: Staff) => {
    const firstInitial = staff.firstName?.[0] ?? ''
    const lastInitial = staff.lastName?.[0] ?? ''
    return `${firstInitial}${lastInitial}`.toUpperCase() || 'ST'
  }

  const getStaffRole = (staff: Staff) => getUserRoleName(staff) || 'staff'

  const getRoleTone = (roleName: string) => {
    switch (roleName) {
      case 'cashier':
        return {
          cell: 'border-amber-500/25 bg-amber-500/12 text-amber-300',
          avatar: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
          label: 'text-amber-400',
        }
      case 'manager':
        return {
          cell: 'border-orange-500/25 bg-orange-500/12 text-orange-300',
          avatar: 'border-orange-400/30 bg-orange-500/15 text-orange-300',
          label: 'text-orange-400',
        }
      default:
        return {
          cell: 'border-cyan-500/25 bg-cyan-500/12 text-cyan-300',
          avatar: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300',
          label: 'text-cyan-400',
        }
    }
  }

  const formatScheduleTime = (time: string) => format(new Date(time), 'h:mm a')

  const getScheduleMinutes = (schedule: Schedule) => {
    const start = new Date(schedule.startTime).getTime()
    const end = new Date(schedule.endTime).getTime()
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0
    return Math.round((end - start) / (1000 * 60))
  }

  const visibleStaff = useMemo(() => {
    let staff = allStaff

    if (canScheduleAll) {
      staff = allStaff
    } else if (canScheduleCashiers) {
      staff = allStaff.filter(staffMember => getStaffRole(staffMember) === 'cashier')
    } else {
      staff = []
    }

    if (roleFilter !== 'all') {
      staff = staff.filter(staffMember => getStaffRole(staffMember) === roleFilter)
    }

    if (searchTerm) {
      const query = searchTerm.toLowerCase()
      staff = staff.filter(staffMember =>
        `${staffMember.firstName} ${staffMember.lastName}`.toLowerCase().includes(query)
      )
    }

    return staff
  }, [allStaff, canScheduleAll, canScheduleCashiers, roleFilter, searchTerm])

  const weeklySchedules = useMemo(
    () =>
      filteredSchedules.filter(schedule => {
        const start = new Date(schedule.startTime)
        return start >= weekStart && start <= weekEnd
      }),
    [filteredSchedules, weekStart, weekEnd]
  )

  const listedSchedules = useMemo(
    () =>
      [...weeklySchedules].sort(
        (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      ),
    [weeklySchedules]
  )

  const scheduledStaffCount = useMemo(
    () => new Set(weeklySchedules.map(schedule => schedule.staffId)).size,
    [weeklySchedules]
  )

  const weeklyScheduledHours = useMemo(() => {
    const minutes = weeklySchedules.reduce(
      (total, schedule) => total + getScheduleMinutes(schedule),
      0
    )
    const hours = minutes / 60
    return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`
  }, [weeklySchedules])

  const coveredDayCount = useMemo(
    () =>
      new Set(weeklySchedules.map(schedule => format(new Date(schedule.startTime), 'yyyy-MM-dd')))
        .size,
    [weeklySchedules]
  )

  const summaryCards = [
    {
      label: 'Staff Scheduled',
      value: scheduledStaffCount,
      detail: `${visibleStaff.length} team member${visibleStaff.length === 1 ? '' : 's'}`,
      icon: Users,
    },
    {
      label: 'Scheduled Hours',
      value: weeklyScheduledHours,
      detail: 'Across this schedule',
      icon: Clock,
    },
    {
      label: 'Days Covered',
      value: `${coveredDayCount}/7`,
      detail: 'Days with shifts',
      icon: CalendarIcon,
    },
    {
      label: 'Open Shifts',
      value: '0',
      detail: 'No coverage gaps',
      icon: Check,
    },
  ]

  return (
    <div className="container mx-auto p-1 max-w-[1600px] flex flex-col flex-1 min-h-0 gap-4 sm:gap-6">
      <div ref={safeFocusRef} tabIndex={-1} className="sr-only" />

      {/* Drawer for creating/editing schedules */}
      <Drawer
        open={isDrawerOpen}
        onOpenChange={open => {
          if (open) {
            setupDrawerForm()
            setIsDrawerOpen(true)
          } else {
            closeDrawer()
          }
        }}
        direction="right"
      >
        <DrawerContent className="h-full w-[95%] sm:w-[600px] md:w-[700px] lg:w-[800px] sm:max-w-none mt-0 rounded-none fixed right-0 top-0 overflow-hidden">
          <DrawerHeader className="border-b shrink-0">
            <DrawerTitle>
              {editingSchedule ? 'Edit Staff Schedule' : 'Create New Schedule'}
            </DrawerTitle>
            <DrawerDescription>
              {editingSchedule
                ? 'Edit the staff schedule details below'
                : 'Fill in the form below to create a new staff schedule'}
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex-1 min-h-0">
            <ScheduleFormContent
              editingSchedule={editingSchedule}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              isDatePickerOpen={isDatePickerOpen}
              setIsDatePickerOpen={setIsDatePickerOpen}
              cashiers={cashiers}
              isLoadingCashiers={isLoadingCashiers}
              businessId={businessId}
              checkShiftOverlap={checkShiftOverlap}
              canScheduleAll={canScheduleAll}
              canScheduleCashiers={canScheduleCashiers}
              onClose={closeDrawer}
              isOpen={isDrawerOpen}
              showButtons={false}
              onSuccess={schedule => {
                if (editingSchedule) {
                  setSchedules(schedules.map(s => (s.id === editingSchedule.id ? schedule : s)))
                } else {
                  setSchedules([...schedules, schedule])
                }
              }}
            />
          </div>
        </DrawerContent>
      </Drawer>

      <section className="flex flex-col gap-6 rounded-[18px] bg-[#101218] px-5 py-6 text-[#e7e4dd] shadow-[0_20px_60px_rgba(3,5,10,0.28)] sm:px-7 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-amber-400/85 transition hover:text-amber-300"
            >
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Store Management
              <span className="text-amber-400/45">/</span>
              Planning
            </button>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-normal text-[#f1eee7] sm:text-3xl">
                Staff schedules
              </h1>
              <p className="max-w-2xl text-xs text-slate-400 sm:text-sm">
                Plan coverage, manage shifts and keep your team aligned.
              </p>
            </div>
          </div>

          <Button
            type="button"
            onClick={() => openDrawer()}
            className="h-11 w-full gap-2 rounded-[8px] bg-amber-400 px-5 font-semibold text-slate-950 shadow-none hover:bg-amber-300 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Add shift
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map(card => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className="rounded-[16px] border border-slate-700/70 bg-[#1b1e27] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                      {card.label}
                    </p>
                    <div className="space-y-2">
                      <p className="text-2xl font-semibold tracking-normal text-[#f4f1ea]">
                        {card.value}
                      </p>
                      <p className="text-xs text-slate-400">{card.detail}</p>
                    </div>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-amber-400/20 bg-amber-400/10 text-amber-300">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="rounded-[14px] border border-slate-700/70 bg-[#1b1e27] p-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <Input
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  placeholder="Search staff"
                  className="h-11 rounded-[9px] border-slate-700/70 bg-[#262b34] pl-11 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:ring-amber-400/40"
                />
              </div>

              <Select
                value={roleFilter}
                onValueChange={value =>
                  setRoleFilter(value as 'all' | 'cashier' | 'manager' | 'staff')
                }
              >
                <SelectTrigger className="h-11 w-full rounded-[9px] border-slate-700/70 bg-[#171a21] text-xs text-slate-200 focus:ring-amber-400/40 sm:w-[170px]">
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All roles</SelectItem>
                  <SelectItem value="cashier">Cashiers</SelectItem>
                  <SelectItem value="manager">Managers</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex rounded-[10px] border border-slate-700/70 bg-[#11141a] p-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('calendar')}
                className={cn(
                  'h-9 gap-2 rounded-[7px] px-4 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-100',
                  viewMode === 'calendar' &&
                    'bg-amber-400 text-slate-950 hover:bg-amber-300 hover:text-slate-950'
                )}
              >
                <LayoutGrid className="h-4 w-4" />
                Week
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('table')}
                className={cn(
                  'h-9 gap-2 rounded-[7px] px-4 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-100',
                  viewMode === 'table' &&
                    'bg-amber-400 text-slate-950 hover:bg-amber-300 hover:text-slate-950'
                )}
              >
                <TableIcon className="h-4 w-4" />
                List
              </Button>
            </div>
          </div>
        </div>

        {viewMode === 'table' ? (
          <div className="overflow-hidden rounded-[16px] border border-slate-700/70 bg-[#1b1e27] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            <div className="flex flex-col gap-4 border-b border-slate-700/70 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={goToPreviousWeek}
                    className="h-9 w-9 rounded-[8px] border border-slate-700/70 bg-[#171a21] text-slate-300 hover:bg-slate-800 hover:text-slate-50"
                    aria-label="Go to previous week"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={goToToday}
                    className="h-9 rounded-[8px] border border-slate-700/70 bg-[#171a21] px-4 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-slate-50"
                  >
                    Today
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={goToNextWeek}
                    className="h-9 w-9 rounded-[8px] border border-slate-700/70 bg-[#171a21] text-slate-300 hover:bg-slate-800 hover:text-slate-50"
                    aria-label="Go to next week"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="leading-tight">
                  <h2 className="font-semibold text-slate-100">This week</h2>
                  <p className="text-xs text-slate-400">
                    {format(weekStart, 'd')} - {format(weekEnd, 'd MMMM yyyy')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>Click a shift to edit</span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  Live schedule
                </span>
              </div>
            </div>

            {isLoadingSchedules || isLoadingCashiers ? (
              <div className="flex min-h-[420px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-2 border-slate-700 border-b-amber-400" />
                  <p className="text-xs text-slate-400">Loading schedules...</p>
                </div>
              </div>
            ) : listedSchedules.length === 0 ? (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center">
                <div className="max-w-sm">
                  <CalendarIcon className="mx-auto mb-4 h-12 w-12 text-slate-600" />
                  <h3 className="mb-2 text-base font-semibold text-slate-200">
                    No shifts scheduled
                  </h3>
                  <p className="text-xs text-slate-400">
                    Adjust the filters or add a shift for this week.
                  </p>
                </div>
              </div>
            ) : (
              <div>
                {listedSchedules.map(schedule => {
                  const staffMember = allStaff.find(staff => staff.id === schedule.staffId)
                  const roleName = staffMember ? getStaffRole(staffMember) : 'staff'
                  const tone = getRoleTone(roleName)

                  return (
                    <div
                      key={schedule.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openDrawer(schedule)}
                      onKeyDown={event => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          openDrawer(schedule)
                        }
                      }}
                      className="grid w-full grid-cols-[96px_minmax(0,1fr)] items-center gap-4 border-b border-slate-700/70 px-5 py-6 text-left transition last:border-b-0 hover:bg-slate-800/35 sm:grid-cols-[130px_72px_minmax(0,1fr)_minmax(190px,auto)_32px]"
                    >
                      <div className="font-mono text-sm text-slate-400">
                        <span>{format(new Date(schedule.startTime), 'EEE')}</span>{' '}
                        <span className="text-slate-200">
                          {format(new Date(schedule.startTime), 'dd')}
                        </span>
                      </div>

                      <div
                        className={cn(
                          'hidden h-11 w-11 items-center justify-center rounded-full border text-xs font-semibold sm:flex',
                          tone.avatar
                        )}
                      >
                        {staffMember ? getStaffInitials(staffMember) : 'ST'}
                      </div>

                      <div className="flex min-w-0 items-center gap-3 sm:block">
                        <div
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-semibold sm:hidden',
                            tone.avatar
                          )}
                        >
                          {staffMember ? getStaffInitials(staffMember) : 'ST'}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-100">
                            {getStaffName(schedule.staffId)}
                          </p>
                          <p className="mt-1 truncate text-xs text-slate-400">
                            {staffMember ? getUserRoleDisplayName(staffMember) : 'Staff'}
                          </p>
                        </div>
                      </div>

                      <div className="col-span-2 flex items-center gap-2 justify-self-start text-xs text-slate-400 sm:col-span-1 sm:justify-self-end sm:text-sm">
                        <Clock className="h-4 w-4" />
                        <span>
                          {formatScheduleTime(schedule.startTime)} -{' '}
                          {formatScheduleTime(schedule.endTime)}
                        </span>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={event => {
                          event.stopPropagation()
                          handleDeleteClick(schedule)
                        }}
                        className="hidden h-8 w-8 justify-self-end rounded-[8px] text-slate-400 hover:bg-red-500/10 hover:text-red-300 sm:flex"
                        aria-label={`Delete schedule for ${getStaffName(schedule.staffId)}`}
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-[16px] border border-slate-700/70 bg-[#1b1e27] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            <div className="flex flex-col gap-4 border-b border-slate-700/70 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={goToPreviousWeek}
                    className="h-9 w-9 rounded-[8px] border border-slate-700/70 bg-[#171a21] text-slate-300 hover:bg-slate-800 hover:text-slate-50"
                    aria-label="Go to previous week"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={goToToday}
                    className="h-9 rounded-[8px] border border-slate-700/70 bg-[#171a21] px-4 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-slate-50"
                  >
                    Today
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={goToNextWeek}
                    className="h-9 w-9 rounded-[8px] border border-slate-700/70 bg-[#171a21] text-slate-300 hover:bg-slate-800 hover:text-slate-50"
                    aria-label="Go to next week"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="leading-tight">
                  <h2 className="font-semibold text-slate-100">This week</h2>
                  <p className="text-xs text-slate-400">
                    {format(weekStart, 'd')} - {format(weekEnd, 'd MMMM yyyy')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>Click a shift to edit</span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  Live schedule
                </span>
              </div>
            </div>

            {isLoadingSchedules || isLoadingCashiers ? (
              <div className="flex min-h-[420px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-2 border-slate-700 border-b-amber-400" />
                  <p className="text-xs text-slate-400">Loading schedules...</p>
                </div>
              </div>
            ) : visibleStaff.length === 0 ? (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center">
                <div className="max-w-sm">
                  <CalendarIcon className="mx-auto mb-4 h-12 w-12 text-slate-600" />
                  <h3 className="mb-2 text-base font-semibold text-slate-200">No staff found</h3>
                  <p className="text-xs text-slate-400">
                    Adjust the search or role filter to see schedule coverage.
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto p-5">
                <div className="grid min-w-[1180px] grid-cols-[190px_repeat(7,minmax(130px,1fr))] gap-2">
                  <div className="flex h-[76px] items-center rounded-[10px] px-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Team member
                  </div>
                  {weekDays.map(day => (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => setSelectedDate(day)}
                      className={cn(
                        'h-[76px] rounded-[10px] border border-slate-700/70 bg-[#171a21] px-3 text-center transition hover:border-amber-400/40',
                        isSameDay(day, selectedDate) && 'border-amber-400/35 bg-amber-400/10',
                        isToday(day) && 'ring-1 ring-amber-400/35'
                      )}
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {format(day, 'EEE')}
                      </p>
                      <p
                        className={cn(
                          'mt-2 font-semibold text-slate-200',
                          isSameDay(day, selectedDate) && 'text-amber-300'
                        )}
                      >
                        {format(day, 'dd MMM')}
                      </p>
                    </button>
                  ))}

                  {visibleStaff.map(staffMember => {
                    const roleName = getStaffRole(staffMember)
                    const tone = getRoleTone(roleName)

                    return (
                      <div key={staffMember.id} className="contents">
                        <div className="flex min-h-[148px] items-start gap-3 rounded-[10px] border border-slate-700/70 bg-[#161a21] p-4">
                          <div
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                              tone.avatar
                            )}
                          >
                            {getStaffInitials(staffMember)}
                          </div>
                          <div className="min-w-0 pt-0.5">
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {staffMember.firstName} {staffMember.lastName}
                            </p>
                            <p className="mt-1 truncate text-xs text-slate-400">
                              {getUserRoleDisplayName(staffMember)}
                            </p>
                          </div>
                        </div>

                        {weekDays.map(day => {
                          const daySchedules = getSchedulesForDate(day).filter(
                            schedule => schedule.staffId === staffMember.id
                          )

                          return (
                            <div
                              key={`${staffMember.id}-${day.toISOString()}`}
                              role="button"
                              tabIndex={0}
                              onClick={() => {
                                if (daySchedules.length === 0) {
                                  openDrawer(undefined, day)
                                }
                              }}
                              onKeyDown={event => {
                                if (
                                  daySchedules.length === 0 &&
                                  (event.key === 'Enter' || event.key === ' ')
                                ) {
                                  event.preventDefault()
                                  openDrawer(undefined, day)
                                }
                              }}
                              className="min-h-[148px] rounded-[10px] border border-slate-700/60 bg-[#171a21] p-2 transition hover:border-amber-400/25"
                              aria-label={`Schedule ${staffMember.firstName} ${staffMember.lastName} on ${format(day, 'PPP')}`}
                            >
                              <div className="flex flex-col gap-2">
                                {daySchedules.map(schedule => {
                                  const shiftTone = getRoleTone(roleName)
                                  return (
                                    <button
                                      key={schedule.id}
                                      type="button"
                                      onClick={event => {
                                        event.stopPropagation()
                                        openDrawer(schedule)
                                      }}
                                      className={cn(
                                        'rounded-[9px] border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-lg',
                                        shiftTone.cell
                                      )}
                                    >
                                      <div className="mb-2 flex items-start justify-between gap-2">
                                        <p className="min-w-0 truncate text-xs font-semibold">
                                          {getStaffName(schedule.staffId)}
                                        </p>
                                        <MoreHorizontal className="h-4 w-4 shrink-0 opacity-70" />
                                      </div>
                                      <div className="flex items-center gap-1.5 text-xs opacity-85">
                                        <Clock className="h-3.5 w-3.5" />
                                        <span className="truncate">
                                          {formatScheduleTime(schedule.startTime)} -{' '}
                                          {formatScheduleTime(schedule.endTime)}
                                        </span>
                                      </div>
                                      <p
                                        className={cn(
                                          'mt-2 text-xs font-semibold uppercase tracking-[0.12em]',
                                          shiftTone.label
                                        )}
                                      >
                                        {getUserRoleDisplayName(staffMember)}
                                      </p>
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Schedule?</AlertDialogTitle>
            <AlertDialogDescription>
              {scheduleToDelete &&
                (() => {
                  const staffMember = allStaff.find(c => c.id === scheduleToDelete.staffId)
                  const staffName = staffMember
                    ? `${staffMember.firstName} ${staffMember.lastName}`
                    : 'This staff member'
                  return `Are you sure you want to delete the schedule for ${staffName} on ${format(
                    new Date(scheduleToDelete.startTime),
                    'PPP'
                  )}? This action cannot be undone.`
                })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default StaffSchedulesView
