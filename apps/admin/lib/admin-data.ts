import {
  ADMIN_EDIT_REFUSED_NAME,
  ADMIN_MISSING_NAME,
  ADMIN_SIGNED_OUT_NAME,
} from '@/constants/admin-fetch'
import { AdminOutOfReach } from '@/lib/admin-out-of-reach'
import type { AdminRefusal } from '@/types/interfaces/admin'
import type { AdminAnswer } from '@/types/types/admin'
import { ADMIN_ERROR_CODES } from '@repo/api/constants/admin-contract'

export class AdminSignedOut extends Error {
  constructor(message: string) {
    super(message)
    this.name = ADMIN_SIGNED_OUT_NAME
  }
}

export class AdminMissing extends Error {
  constructor(message: string) {
    super(message)
    this.name = ADMIN_MISSING_NAME
  }
}

export class AdminEditRefused extends Error {
  refusal: AdminRefusal

  constructor(refusal: AdminRefusal) {
    super(refusal.text)
    this.name = ADMIN_EDIT_REFUSED_NAME
    this.refusal = refusal
  }
}

export const adminEditOf = async <T>(asked: Promise<AdminAnswer<T>>): Promise<T> => {
  const answer = await asked
  if (!answer.refusal) return answer.body
  if (answer.refusal.code === ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT) {
    throw new AdminSignedOut(answer.refusal.text)
  }
  throw new AdminEditRefused(answer.refusal)
}

export const adminDataOf = async <T>(asked: Promise<AdminAnswer<T>>): Promise<T> => {
  const answer = await asked
  if (!answer.refusal) return answer.body
  const { code, text } = answer.refusal
  if (code === ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT) throw new AdminSignedOut(text)
  if (code === ADMIN_ERROR_CODES.ADMIN_MISSING) throw new AdminMissing(text)
  throw new AdminOutOfReach(text)
}
