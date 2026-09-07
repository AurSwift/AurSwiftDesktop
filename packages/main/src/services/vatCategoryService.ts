import { CATEGORY_IPC_CHANNELS, type VatCategoryListResult } from '@app/shared/ipc'

import { getDatabase } from '../database/index.js'
import { registerIpcHandler } from '../ipc/register-ipc-handler.js'

export function registerVatCategoryIpc() {
  registerIpcHandler<[string], VatCategoryListResult>(
    CATEGORY_IPC_CHANNELS.getVatCategories,
    async (_event, businessId: string) => {
      const db = await getDatabase()
      const vatCategories = await db.vatCategories.getVatCategoriesByBusiness(businessId)
      return { success: true, vatCategories }
    },
    { fallbackMessage: 'Failed to get VAT categories' }
  )
}
