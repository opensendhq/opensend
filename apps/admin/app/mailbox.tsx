import { AdminMailbox } from '@/components/admin-mailbox'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.mailbox']())

export default function AdminMailboxRoute() {
  return <AdminMailbox />
}
