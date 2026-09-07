// Category Management IPC Handlers
import {
  CATEGORY_IPC_CHANNELS,
  type CategoryChildrenListResult,
  type CategoryChildrenPaginationInput,
  type CategoryCreateInput,
  type CategoryListResult,
  type CategoryMutationResult,
  type CategoryStatsResult,
  type CategoryUpdateInput,
} from '@app/shared/ipc'

import { getDatabase } from '../database/index.js'
import { registerIpcHandler } from './register-ipc-handler.js'

export function registerCategoryHandlers() {
  registerIpcHandler<[CategoryCreateInput], CategoryMutationResult>(
    CATEGORY_IPC_CHANNELS.create,
    async (_event, categoryData) => {
      const db = await getDatabase()
      return await db.categories.createCategoryWithResponse(categoryData)
    },
    { fallbackMessage: 'Failed to create category' }
  )

  registerIpcHandler<[string], CategoryListResult>(
    CATEGORY_IPC_CHANNELS.getByBusiness,
    async (_event, businessId) => {
      const db = await getDatabase()
      return await db.categories.getCategoriesByBusinessWithResponse(businessId)
    },
    { fallbackMessage: 'Failed to get categories' }
  )

  registerIpcHandler<[string], CategoryStatsResult>(
    CATEGORY_IPC_CHANNELS.getStats,
    async (_event, businessId) => {
      const db = await getDatabase()
      const stats = await db.categories.getCategoryStats(businessId)
      return {
        success: true,
        data: stats,
      }
    },
    { fallbackMessage: 'Failed to get category stats' }
  )

  registerIpcHandler<[string], CategoryMutationResult>(
    CATEGORY_IPC_CHANNELS.getById,
    async (_event, id) => {
      const db = await getDatabase()
      return await db.categories.getCategoryByIdWithResponse(id)
    },
    { fallbackMessage: 'Failed to get category' }
  )

  registerIpcHandler<[string, CategoryUpdateInput], CategoryMutationResult>(
    CATEGORY_IPC_CHANNELS.update,
    async (_event, id, updates) => {
      const db = await getDatabase()
      return await db.categories.updateCategoryWithResponse(id, updates)
    },
    { fallbackMessage: 'Failed to update category' }
  )

  registerIpcHandler<[string], CategoryMutationResult>(
    CATEGORY_IPC_CHANNELS.delete,
    async (_event, id) => {
      const db = await getDatabase()
      return await db.categories.deleteCategoryWithResponse(id)
    },
    { fallbackMessage: 'Failed to delete category' }
  )

  registerIpcHandler<[string, string[]], CategoryListResult>(
    CATEGORY_IPC_CHANNELS.reorder,
    async (_event, businessId, categoryIds) => {
      const db = await getDatabase()
      return await db.categories.reorderCategoriesWithResponse(businessId, categoryIds)
    },
    { fallbackMessage: 'Failed to reorder categories' }
  )

  registerIpcHandler<
    [string, string | null, CategoryChildrenPaginationInput],
    CategoryChildrenListResult
  >(
    CATEGORY_IPC_CHANNELS.getChildren,
    async (_event, businessId, parentId, pagination) => {
      const db = await getDatabase()
      const result = await db.categories.getCategoryChildren(businessId, parentId, pagination)
      return {
        success: true,
        data: result,
      }
    },
    { fallbackMessage: 'Failed to get categories' }
  )
}
