import { AdminDomains } from '@/components/admin-domains'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.domains']())

export default function AdminDomainsRoute() {
  return <AdminDomains />
}
