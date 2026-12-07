import { ADMIN_OUT_OF_REACH_NAME } from '@/constants/admin-fetch'
import { m } from '@repo/messages/paraglide/messages'

export class AdminOutOfReach extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, { cause })
    this.name = ADMIN_OUT_OF_REACH_NAME
  }
}

export const adminReachText = (error: unknown): string =>
  error instanceof AdminOutOfReach ? error.message : m['admin.reach.unexpected']()
