import {
  DASHBOARD_INBOX_FROM_NAME_MAX,
  DASHBOARD_INBOX_NAME_MAX,
} from '@repo/api/constants/dashboard-inboxes'
import type { DashboardInboxProfileProps } from '@/types/interfaces/dashboard-inboxes'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardInboxProfile({ inbox, routeId }: DashboardInboxProfileProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [name, setName] = useState<string | null>(null)
  const [fromName, setFromName] = useState<string | null>(null)
  const savedName = inbox && inbox.name !== inbox.address ? inbox.name : ''
  const savedSender = inbox?.fromName ?? ''
  const nextName = (name ?? savedName).trim()
  const nextSender = (fromName ?? savedSender).trim()
  const changed = nextName !== savedName || nextSender !== savedSender

  const save = useMutation(
    api.inboxes.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.inboxes.get.queryKey({ id: routeId }), next)
        void queryClient.invalidateQueries(api.inboxes.list.pathFilter())
        setName(null)
        setFromName(null)
        toast.success(m['dashboard.inbox.saved'](), {
          description: m['dashboard.inbox.savedLine']({ name: next.fromName ?? next.address }),
        })
      },
      onError: dashboardFailed(m['dashboard.inbox.notSaved']()),
    }),
  )
  const ready = inbox !== undefined && changed && !save.isPending

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!ready) return
        save.mutate({
          id: inbox.id,
          name: nextName || inbox.address,
          fromName: nextSender || null,
        })
      }}
    >
      <SettingsSection
        title={m['dashboard.inbox.generalTitle']()}
        footer={
          <Button type="submit" size="sm" variant="outline" disabled={!ready}>
            {m['common.actions.save']()}
          </Button>
        }
      >
        <SettingsRow label={m['dashboard.inboxes.name']()} hint={m['dashboard.inbox.nameHint']()}>
          <Input
            value={name ?? savedName}
            onChange={(event) => setName(event.target.value)}
            placeholder={m['dashboard.inboxes.namePlaceholder']()}
            maxLength={DASHBOARD_INBOX_NAME_MAX}
            disabled={!inbox}
            aria-label={m['dashboard.inboxes.name']()}
            autoComplete="off"
            className="max-w-md"
          />
        </SettingsRow>
        <SettingsRow
          label={m['dashboard.inboxes.fromName']()}
          hint={m['dashboard.inbox.fromNameHint']()}
        >
          <Input
            value={fromName ?? savedSender}
            onChange={(event) => setFromName(event.target.value)}
            placeholder={m['dashboard.inboxes.fromNamePlaceholder']()}
            maxLength={DASHBOARD_INBOX_FROM_NAME_MAX}
            disabled={!inbox}
            aria-label={m['dashboard.inboxes.fromName']()}
            autoComplete="off"
            className="max-w-md"
          />
        </SettingsRow>
      </SettingsSection>
    </form>
  )
}
