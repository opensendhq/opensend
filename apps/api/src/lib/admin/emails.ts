import { ADMIN_EMAILS_SPLIT } from '#api/constants/admin'

export const adminEmailOf = (value: string): string => value.trim().toLowerCase()

export const adminEmailsOf = (list: string | undefined): string[] =>
  (list ?? '').split(ADMIN_EMAILS_SPLIT).map(adminEmailOf).filter(Boolean)

export const isAdminEmail = (list: string | undefined, email: string): boolean => {
  const address = adminEmailOf(email)
  return address !== '' && adminEmailsOf(list).includes(address)
}
