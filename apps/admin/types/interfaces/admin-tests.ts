import type { AdminHeaders } from '@/types/types/admin'

export interface AdminTestSettled {
  value?: unknown
  error?: unknown
}

export interface AdminTestAnswer {
  body: string | null
  status: number
  headers: AdminHeaders
}

export interface AdminTestCall {
  url: URL
  method: string
  headers: Headers
  credentials: RequestCredentials | undefined
  body: unknown
}

export interface AdminTestAccount {
  email: string
  name: string
}

export interface AdminTestList {
  data: unknown[]
  total: number
  limit: number
  offset: number
}
