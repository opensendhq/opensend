import { ADMIN_SYSTEM_MAIL_LINK_COLUMNS } from '@/constants/admin-columns'
import { adminSystemMailLinkItem } from '@/lib/admin-rows'
import type { AdminSystemMailPartProps } from '@/types/interfaces/admin-data'
import { CursorClick } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function AdminSystemMailClicks({ email, loading }: AdminSystemMailPartProps) {
  return (
    <DataTable
      items={email?.links.map(adminSystemMailLinkItem)}
      columns={ADMIN_SYSTEM_MAIL_LINK_COLUMNS()}
      itemKey={(row) => row.id}
      isLoading={loading}
      rowLabel={(row) => row.url}
      empty={{
        icon: CursorClick,
        title: m['admin.systemMail.clicksEmptyTitle'](),
        description: m['admin.systemMail.clicksEmptyDescription'](),
      }}
    />
  )
}
