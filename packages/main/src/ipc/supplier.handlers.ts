// Supplier Management IPC Handlers
import {
  SUPPLIER_IPC_CHANNELS,
  type SupplierCreateInput,
  type SupplierDeleteResult,
  type SupplierListResult,
  type SupplierMutationResult,
  type SupplierUpdateInput,
} from '@app/shared/ipc'

import { getDatabase } from '../database/index.js'
import { registerIpcHandler } from './register-ipc-handler.js'

export function registerSupplierHandlers() {
  registerIpcHandler<[SupplierCreateInput], SupplierMutationResult>(
    SUPPLIER_IPC_CHANNELS.create,
    async (_event, supplierData) => {
      const db = await getDatabase()
      const supplier = await db.suppliers.createSupplier({
        name: supplierData.name,
        businessId: supplierData.businessId,
        contactPerson: supplierData.contactPerson ?? null,
        email: supplierData.email ?? null,
        phone: supplierData.phone ?? null,
        address: supplierData.address ?? null,
        isActive: supplierData.isActive ?? true,
      })

      return {
        success: true,
        supplier: JSON.parse(JSON.stringify(supplier)),
      }
    },
    { fallbackMessage: 'Failed to create supplier' }
  )

  registerIpcHandler<[string], SupplierMutationResult>(
    SUPPLIER_IPC_CHANNELS.getById,
    async (_event, supplierId) => {
      const db = await getDatabase()
      const supplier = await db.suppliers.getSupplierById(supplierId)

      return {
        success: true,
        supplier: JSON.parse(JSON.stringify(supplier)),
      }
    },
    { fallbackMessage: 'Failed to get supplier' }
  )

  registerIpcHandler<[string, boolean | undefined], SupplierListResult>(
    SUPPLIER_IPC_CHANNELS.getByBusiness,
    async (_event, businessId, includeInactive) => {
      const db = await getDatabase()
      const suppliers = await db.suppliers.getSuppliersByBusiness(businessId, includeInactive)

      return {
        success: true,
        suppliers: JSON.parse(JSON.stringify(suppliers)),
      }
    },
    { fallbackMessage: 'Failed to get suppliers' }
  )

  registerIpcHandler<[string, SupplierUpdateInput], SupplierMutationResult>(
    SUPPLIER_IPC_CHANNELS.update,
    async (_event, supplierId, updates) => {
      const db = await getDatabase()
      const supplier = await db.suppliers.updateSupplier(supplierId, updates)

      return {
        success: true,
        supplier: JSON.parse(JSON.stringify(supplier)),
      }
    },
    { fallbackMessage: 'Failed to update supplier' }
  )

  registerIpcHandler<[string], SupplierDeleteResult>(
    SUPPLIER_IPC_CHANNELS.delete,
    async (_event, supplierId) => {
      const db = await getDatabase()
      const deleted = await db.suppliers.deleteSupplier(supplierId)

      return {
        success: deleted,
        message: deleted ? 'Supplier deleted successfully' : 'Supplier not found',
      }
    },
    { fallbackMessage: 'Failed to delete supplier' }
  )
}
