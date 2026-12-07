import { AdminStatePage } from '@/components/admin-state-page'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'

export function AdminNotFound() {
  return (
    <AdminStatePage>
      <EmptySlot
        page
        icon={MagnifyingGlass}
        title={m['admin.notFound.title']()}
        description={m['admin.notFound.description']()}
        action={{ label: m['admin.notFound.home'](), href: ADMIN_APP_PATHS.HOME }}
      />
    </AdminStatePage>
  )
}
