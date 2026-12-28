import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { DashboardSenderDialog } from '@/components/dashboard/dashboard-sender-dialog'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_BLOCKED_BLANK, DASHBOARD_BLOCKED_COLUMNS } from '@/constants/dashboard-inbox-lists'
import { useDashboardSenderBlock } from '@/hooks/use-dashboard-sender-block'
import { blockedEntryFits, blockedEntryTyped, blockedItemOf } from '@/lib/dashboard-blocked-senders'
import type {
  DashboardBlockedItem,
  DashboardInboxProfileProps,
  DashboardSenderChange,
} from '@/types/interfaces/dashboard-inboxes'
import { Prohibit, UserCheck } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { FieldError } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { useId, useMemo, useState } from 'react'

export function DashboardInboxBlocked({ inbox, routeId }: DashboardInboxProfileProps) {
  const columns = useMemo(() => DASHBOARD_BLOCKED_COLUMNS(), [])
  const errorId = useId()
  const { apply, busy } = useDashboardSenderBlock(routeId)
  const [typed, setTyped] = useState('')
  const [refused, setRefused] = useState(false)
  const [freeing, setFreeing] = useState<DashboardSenderChange | null>(null)
  const entry = blockedEntryTyped(typed)
  const known = inbox?.blocked.includes(entry) ?? false
  const problem = known
    ? m['dashboard.inbox.blockedAlready']()
    : refused && !blockedEntryFits(entry)
      ? m['dashboard.inbox.blockWrong']()
      : undefined
  const ready = inbox !== undefined && entry !== '' && !known && !busy

  const submit = () => {
    if (!ready) return
    if (!blockedEntryFits(entry)) {
      setRefused(true)
      return
    }
    void apply({ entry, blocks: true, moves: false }, () => {
      setTyped('')
      setRefused(false)
    })
  }

  return (
    <section className="mb-8">
      <SectionHeading
        title={m['dashboard.inbox.blockedTitle']()}
        description={m['dashboard.inbox.blockedDescription']()}
      />
      <form
        className="mb-3"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div className="flex max-w-md items-center gap-2">
          <Input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            placeholder={m['dashboard.inbox.blockPlaceholder']()}
            aria-label={m['dashboard.inbox.blockEntry']()}
            aria-invalid={problem !== undefined || undefined}
            aria-describedby={problem ? errorId : undefined}
            disabled={!inbox}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="min-w-0 flex-1"
          />
          <Button type="submit" variant="outline" data-demo="block-sender" disabled={!ready}>
            <Prohibit />
            {m['dashboard.inbox.block']()}
          </Button>
        </div>
        <FieldError id={errorId} collapse message={problem} />
      </form>
      <DataTable
        items={inbox?.blocked.map(blockedItemOf)}
        columns={[
          ...columns,
          dashboardActionsColumn<DashboardBlockedItem>((row) => (
            <DashboardRowMenu
              label={m['dashboard.inbox.blockedActions']({ value: row.id })}
              actions={[
                {
                  id: 'unblock',
                  label: m['dashboard.inbox.unblockSender'](),
                  icon: UserCheck,
                  destructive: true,
                  onSelect: () => setFreeing({ entry: row.id, blocks: false, moves: false }),
                },
              ]}
            />
          )),
        ]}
        itemKey={(row) => row.id}
        isLoading={!inbox}
        empty={DASHBOARD_BLOCKED_BLANK()}
      />
      <DashboardSenderDialog
        change={freeing}
        busy={busy}
        onClose={() => setFreeing(null)}
        onConfirm={(change) => void apply(change, () => setFreeing(null))}
      />
    </section>
  )
}
