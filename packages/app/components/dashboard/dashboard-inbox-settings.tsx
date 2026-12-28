import { DashboardInboxRemoveDialog } from '@/components/dashboard/dashboard-inbox-remove-dialog'
import { DashboardInboxProfile } from '@/components/dashboard/dashboard-inbox-profile'
import { DashboardInboxShell } from '@/components/dashboard/dashboard-inbox-shell'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { useDashboardInbox } from '@/hooks/use-dashboard-inbox'
import { CopyField } from '@repo/ui/components/copy-field'
import { GlobeSimple, Trash } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { Link, useNavigate } from 'react-router'
import { useState } from 'react'

export function DashboardInboxSettings() {
  const { id, inbox } = useDashboardInbox()
  const navigate = useNavigate()
  const [removing, setRemoving] = useState(false)
  const data = inbox.data

  return (
    <DashboardInboxShell
      tab={DASHBOARD_INBOX_TABS.SETTINGS}
      contentLabel={m['dashboard.inbox.tabs.settings']()}
    >
      <DashboardInboxProfile inbox={data} routeId={id} />
      <SettingsSection title={m['dashboard.inbox.addressTitle']()}>
        <SettingsRow
          label={m['dashboard.inboxes.address']()}
          hint={m['dashboard.inbox.addressHint']()}
        >
          <CopyField
            variant="field"
            value={data?.address ?? DASHBOARD_LOADING_TITLE()}
            name={m['dashboard.inboxes.address']()}
            className="max-w-md"
          />
        </SettingsRow>
        <SettingsRow label={m['dashboard.inbox.id']()} hint={m['dashboard.inbox.idHint']()}>
          <CopyField
            variant="field"
            value={data?.id ?? DASHBOARD_LOADING_TITLE()}
            name={m['dashboard.inbox.id']()}
            className="max-w-md"
          />
        </SettingsRow>
        <SettingsRow
          label={m['dashboard.inbox.receiving']()}
          hint={
            data && !data.receiving
              ? m['dashboard.inbox.receivingOffHint']()
              : m['dashboard.inbox.receivingHint']()
          }
          badge={
            data ? (
              <Badge variant={data.receiving ? 'success' : 'warning'}>
                {data.receiving
                  ? m['dashboard.inbox.receivingOn']()
                  : m['dashboard.inbox.receivingOff']()}
              </Badge>
            ) : null
          }
          action={
            data?.domainId ? (
              <Button asChild size="sm" variant="outline">
                <Link
                  to={dashboardPath(DASHBOARD_SCREENS.DOMAIN, data.domainId)}
                  className="no-underline"
                >
                  <GlobeSimple />
                  {m['dashboard.inbox.openDomain']()}
                </Link>
              </Button>
            ) : null
          }
        />
      </SettingsSection>
      <SettingsSection title={m['dashboard.settingsGeneral.dangerZone']()} className="mb-0">
        <SettingsRow
          label={m['dashboard.inbox.deleteThis']()}
          hint={m['dashboard.inbox.deleteHint']()}
          action={
            <Button
              type="button"
              size="sm"
              variant="destructiveOutline"
              data-demo="delete-inbox"
              disabled={!data}
              onClick={() => setRemoving(true)}
            >
              <Trash />
              {m['dashboard.inboxes.deleteInbox']()}
            </Button>
          }
        />
      </SettingsSection>
      <DashboardInboxRemoveDialog
        inbox={removing && data ? data : null}
        onClose={() => setRemoving(false)}
        onRemoved={() =>
          void navigate(dashboardPath(DASHBOARD_SCREENS.INBOXES), { viewTransition: true })
        }
      />
    </DashboardInboxShell>
  )
}
