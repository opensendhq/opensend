import { adminCodeEnter, adminCodeSend, adminDevCodeRead, adminSignOutSend } from '@/lib/admin-api'
import type { AdminCodeAsked, AdminCodeEntered } from '@/types/interfaces/admin'
import { ADMIN_ERROR_CODES } from '@repo/api/constants/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import { EMAIL } from '@repo/ui/constants/lib'

export const adminAddressOf = (email: string): string => email.trim().toLowerCase()

export const adminCodeAsked = async (email: string, devCodes: boolean): Promise<AdminCodeAsked> => {
  const address = adminAddressOf(email)
  if (!EMAIL.test(address)) return { problem: m['admin.signIn.badEmail'](), localCode: null }
  const answer = await adminCodeSend(address)
  if (answer.refusal) return { problem: answer.refusal.text, localCode: null }
  return { problem: null, localCode: devCodes ? await adminDevCodeRead(address) : null }
}

export const adminCodeEntered = async (email: string, code: string): Promise<AdminCodeEntered> => {
  const answer = await adminCodeEnter(adminAddressOf(email), code)
  if (answer.refusal) return { admin: null, problem: answer.refusal.text }
  return { admin: answer.body, problem: null }
}

export const adminSignedOut = async (): Promise<boolean> => {
  const answer = await adminSignOutSend()
  return !answer.refusal || answer.refusal.code === ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT
}
