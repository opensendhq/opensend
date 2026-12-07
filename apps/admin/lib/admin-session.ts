import { ADMIN_SIGNED_OUT_STATE } from '@/constants/admin'
import { adminSessionRead, adminSignInOptionsRead } from '@/lib/admin-api'
import { AdminOutOfReach } from '@/lib/admin-out-of-reach'
import type { AdminSessionState } from '@/types/interfaces/admin'
import { ADMIN_ERROR_CODES } from '@repo/api/constants/admin-contract'
import type { AdminSignInOptions } from '@repo/api/types/interfaces/admin-contract'

export const adminSessionOf = async (): Promise<AdminSessionState> => {
  const answer = await adminSessionRead()
  if (!answer.refusal) return { admin: answer.body }
  if (answer.refusal.code === ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT) return ADMIN_SIGNED_OUT_STATE
  throw new AdminOutOfReach(answer.refusal.text)
}

export const adminSignInOptionsOf = async (): Promise<AdminSignInOptions> => {
  const answer = await adminSignInOptionsRead()
  if (answer.refusal) throw new AdminOutOfReach(answer.refusal.text)
  return answer.body
}
