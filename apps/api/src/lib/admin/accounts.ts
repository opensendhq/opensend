import { adminAccounts } from '#api/db/admin-auth-schema'
import { adminEmailOf } from '#api/lib/admin/emails'
import type { AdminDatabase } from '#api/types/types/admin'
import { and, eq } from 'drizzle-orm'

export const isAdminAccount = async (database: AdminDatabase, email: string): Promise<boolean> => {
  const address = adminEmailOf(email)
  if (!address) return false
  const held = await database
    .select({ email: adminAccounts.email })
    .from(adminAccounts)
    .where(
      and(
        eq(adminAccounts.email, address),
        eq(adminAccounts.admin, true),
        eq(adminAccounts.emailVerified, true),
      ),
    )
    .limit(1)
  return held.length > 0
}
