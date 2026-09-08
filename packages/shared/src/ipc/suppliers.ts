import type { IpcResult } from './common.js'

export const SUPPLIER_IPC_CHANNELS = {
  create: 'suppliers:create',
  getById: 'suppliers:getById',
  getByBusiness: 'suppliers:getByBusiness',
  update: 'suppliers:update',
  delete: 'suppliers:delete',
} as const

export type SupplierIpcChannel = (typeof SUPPLIER_IPC_CHANNELS)[keyof typeof SUPPLIER_IPC_CHANNELS]

export interface SupplierRecord {
  id: string
  name: string
  businessId: string
  contactPerson?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  isActive?: boolean | null
  createdAt?: string | Date | null
  updatedAt?: string | Date | null
}

export interface SupplierCreateInput {
  name: string
  contactPerson?: string
  email?: string
  phone?: string
  address?: string
  businessId: string
  isActive?: boolean
}

export type SupplierUpdateInput = Partial<Omit<SupplierCreateInput, 'businessId'>>

export type SupplierMutationResult = IpcResult<SupplierRecord> & {
  supplier?: SupplierRecord
}

export type SupplierListResult = IpcResult<SupplierRecord[]> & {
  suppliers?: SupplierRecord[]
}

export type SupplierDeleteResult = IpcResult<boolean>

export interface SupplierAPI {
  create: (supplierData: SupplierCreateInput) => Promise<SupplierMutationResult>
  getById: (supplierId: string) => Promise<SupplierMutationResult>
  getByBusiness: (businessId: string, includeInactive?: boolean) => Promise<SupplierListResult>
  update: (supplierId: string, updates: SupplierUpdateInput) => Promise<SupplierMutationResult>
  delete: (supplierId: string) => Promise<SupplierDeleteResult>
}
