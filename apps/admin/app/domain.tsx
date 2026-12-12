import { AdminDomain } from '@/components/admin-domain'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.domain']())

export default function AdminDomainRoute() {
  return <AdminDomain />
}
