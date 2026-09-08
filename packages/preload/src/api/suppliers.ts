import { ipcRenderer } from 'electron'

import {
  SUPPLIER_IPC_CHANNELS,
  type SupplierAPI,
  type SupplierCreateInput,
  type SupplierUpdateInput,
} from '@app/shared/ipc'

export type CreateSupplierData = SupplierCreateInput

export const suppliersAPI: SupplierAPI = {
  create: (supplierData: SupplierCreateInput) =>
    ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.create, supplierData),
  getById: (supplierId: string) => ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.getById, supplierId),

  getByBusiness: (businessId: string, includeInactive?: boolean) =>
    ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.getByBusiness, businessId, includeInactive),

  update: (supplierId: string, updates: SupplierUpdateInput) =>
    ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.update, supplierId, updates),

  delete: (supplierId: string) => ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.delete, supplierId),
}
