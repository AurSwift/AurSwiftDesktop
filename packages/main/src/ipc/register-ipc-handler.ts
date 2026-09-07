import { type IpcMainInvokeEvent, ipcMain } from 'electron'

import type { IpcResult } from '@app/shared/ipc'

import { getLogger } from '../utils/logger.js'

const logger = getLogger('ipc')

type IpcHandler<TArgs extends readonly unknown[], TResult> = (
  event: IpcMainInvokeEvent,
  ...args: TArgs
) => Promise<TResult> | TResult

interface RegisterIpcHandlerOptions {
  fallbackMessage: string
}

export function registerIpcHandler<TArgs extends readonly unknown[], TResult extends IpcResult>(
  channel: string,
  handler: IpcHandler<TArgs, TResult>,
  options: RegisterIpcHandlerOptions
) {
  ipcMain.handle(channel, async (event, ...args: TArgs): Promise<TResult> => {
    try {
      return await handler(event, ...args)
    } catch (error) {
      logger.error(`${channel} IPC error:`, error)
      return {
        success: false,
        message: error instanceof Error ? error.message : options.fallbackMessage,
      } as TResult
    }
  })
}
