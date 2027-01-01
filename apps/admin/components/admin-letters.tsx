import { AdminLoadFailed } from '@/components/admin-load-failed'
import { ADMIN_LETTER_COLUMNS } from '@/constants/admin-columns'
import { useAdminList } from '@/hooks/use-admin-list'
import { adminLetterItem } from '@/lib/admin-rows'
import { adminLetters } from '@/lib/admin-system-mails'
import type { AdminSystemMailsPartProps } from '@/types/interfaces/admin-data'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'

export function AdminLetters({ summary, loading, failure, onRetry }: AdminSystemMailsPartProps) {
  const rows = useAdminList()

  if (failure) return <AdminLoadFailed message={failure} onRetry={onRetry} />

  return (
    <div className="grid gap-3">
      <div
        role="group"
        aria-label={m['admin.systemMails.lettersToolbarLabel']()}
        className={SHELL_TOOLBAR_CLASS}
      >
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['admin.systemMails.lettersSearchLabel']()}
          placeholder={m['admin.systemMails.lettersSearchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
      </div>
      <DataTable
        items={summary ? adminLetters(summary, rows.search).map(adminLetterItem) : undefined}
        columns={ADMIN_LETTER_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={loading}
        rowHref={(row) =>
          row.known ? fillPath(ADMIN_APP_PATHS.SYSTEM_MAIL_LETTER, { id: row.id }) : undefined
        }
        rowLabel={(row) => row.name}
        empty={{
          icon: MagnifyingGlass,
          title: m['admin.systemMails.lettersNoMatchTitle'](),
          description: m['admin.systemMails.lettersNoMatchDescription'](),
        }}
      />
    </div>
  )
}
