export interface IpcResult<TData = unknown> {
  success: boolean
  message?: string
  code?: string
  data?: TData
  errors?: string[]
}

export type IpcSubscriptionCleanup = () => void

export type IpcEventCallback<TPayload = unknown> = (payload: TPayload) => void
