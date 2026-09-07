import { ipcRenderer } from 'electron'

import {
  CATEGORY_IPC_CHANNELS,
  type CategoryAPI,
  type CategoryChildrenPaginationInput,
  type CategoryCreateInput,
  type CategoryUpdateInput,
} from '@app/shared/ipc'

export const categoryAPI: CategoryAPI = {
  create: (categoryData: CategoryCreateInput) =>
    ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.create, categoryData),

  getByBusiness: (businessId: string) =>
    ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.getByBusiness, businessId),

  getStats: (businessId: string) => ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.getStats, businessId),

  getById: (id: string) => ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.getById, id),

  update: (id: string, updates: CategoryUpdateInput) =>
    ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.update, id, updates),

  delete: (id: string) => ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.delete, id),

  reorder: (businessId: string, categoryIds: string[]) =>
    ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.reorder, businessId, categoryIds),

  getVatCategories: (businessId: string) =>
    ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.getVatCategories, businessId),

  /**
   * Get direct children of a category with pagination
   * @param businessId - Business ID
   * @param parentId - Parent category ID (null for root categories)
   * @param pagination - Pagination parameters
   */
  getChildren: (
    businessId: string,
    parentId: string | null,
    pagination: CategoryChildrenPaginationInput
  ) => ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.getChildren, businessId, parentId, pagination),
}
