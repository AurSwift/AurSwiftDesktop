import type { IpcResult } from './common.js'

export const CATEGORY_IPC_CHANNELS = {
  create: 'categories:create',
  getByBusiness: 'categories:getByBusiness',
  getStats: 'categories:getStats',
  getById: 'categories:getById',
  update: 'categories:update',
  delete: 'categories:delete',
  reorder: 'categories:reorder',
  getVatCategories: 'categories:getVatCategories',
  getChildren: 'categories:getChildren',
} as const

export type CategoryIpcChannel = (typeof CATEGORY_IPC_CHANNELS)[keyof typeof CATEGORY_IPC_CHANNELS]

export interface CategoryRecord {
  id: string
  name: string
  businessId: string
  description?: string | null
  parentId?: string | null
  vatCategoryId?: string | null
  vatOverridePercent?: number | null
  sortOrder?: number | null
  color?: string | null
  image?: string | null
  isActive?: boolean | null
  ageRestrictionLevel?: 'NONE' | 'AGE_16' | 'AGE_18' | 'AGE_21' | null
  requireIdScan?: boolean | null
  createdAt?: string | Date | null
  updatedAt?: string | Date | null
}

export interface VatCategoryRecord {
  id: string
  name: string
  businessId: string
  code?: string | null
  description?: string | null
  ratePercent?: number | null
  percentage?: number | null
  isDefault?: boolean | null
  isActive?: boolean | null
  createdAt?: string | Date | null
  updatedAt?: string | Date | null
}

export interface CategoryCreateInput {
  name: string
  description?: string
  businessId: string
  parentId?: string | null
  vatCategoryId?: string | null
  vatOverridePercent?: number | null
  sortOrder?: number
  color?: string | null
  image?: string | null
  ageRestrictionLevel?: 'NONE' | 'AGE_16' | 'AGE_18' | 'AGE_21'
  requireIdScan?: boolean
}

export type CategoryUpdateInput = Partial<Omit<CategoryCreateInput, 'businessId'>> & {
  isActive?: boolean
}

export interface CategoryStats {
  totalCategories: number
  activeCategories: number
  inactiveCategories: number
  rootCategories: number
  mostRecentCategory: {
    id: string
    name: string
    createdAt: string
  } | null
}

export interface CategoryChildrenPaginationInput {
  page: number
  pageSize: number
}

export interface PaginationMeta {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface CategoryChildrenResult {
  items: CategoryRecord[]
  pagination: PaginationMeta
}

export type CategoryMutationResult = IpcResult<CategoryRecord> & {
  category?: CategoryRecord
  categories?: CategoryRecord[]
}

export type CategoryListResult = IpcResult<CategoryRecord[]> & {
  categories?: CategoryRecord[]
}

export type CategoryStatsResult = IpcResult<CategoryStats>

export type VatCategoryListResult = IpcResult<VatCategoryRecord[]> & {
  vatCategories?: VatCategoryRecord[]
}

export type CategoryChildrenListResult = IpcResult<CategoryChildrenResult>

export interface CategoryAPI {
  create: (categoryData: CategoryCreateInput) => Promise<CategoryMutationResult>
  getByBusiness: (businessId: string) => Promise<CategoryListResult>
  getStats: (businessId: string) => Promise<CategoryStatsResult>
  getById: (id: string) => Promise<CategoryMutationResult>
  update: (id: string, updates: CategoryUpdateInput) => Promise<CategoryMutationResult>
  delete: (id: string) => Promise<CategoryMutationResult>
  reorder: (businessId: string, categoryIds: string[]) => Promise<CategoryListResult>
  getVatCategories: (businessId: string) => Promise<VatCategoryListResult>
  getChildren: (
    businessId: string,
    parentId: string | null,
    pagination: CategoryChildrenPaginationInput
  ) => Promise<CategoryChildrenListResult>
}
