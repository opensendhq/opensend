import {
  DASHBOARD_RECEIVED_DANGER_TITLE,
  DASHBOARD_RECEIVED_EMAIL_DESCRIPTION,
  DASHBOARD_RECEIVED_EMAIL_EYEBROW,
  DASHBOARD_RECEIVED_REMOVE_ACTION,
  DASHBOARD_RECEIVED_REMOVE_DESCRIPTION,
  DASHBOARD_RECEIVED_REMOVE_HINT,
  DASHBOARD_RECEIVED_REMOVE_LABEL,
  DASHBOARD_RECEIVED_REMOVE_TITLE,
} from '@/constants/dashboard-mail-copy'
import {
  DASHBOARD_MESSAGE_TAB_VALUES,
  DASHBOARD_MESSAGE_TABS,
} from '@/constants/dashboard-email-lists'
import { DASHBOARD_LOADING_TITLE, DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import { DashboardReceivedFiles } from '@/components/dashboard/dashboard-received-files'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardMessageTabs } from '@/components/dashboard/dashboard-message-tabs'
import { DashboardOpenThread } from '@/components/dashboard/dashboard-open-thread'
import { useDashboardReceivedRemove } from '@/hooks/use-dashboard-received-remove'
import { useDashboardReceivedImages } from '@/hooks/use-dashboard-received-images'
import { DROPDOWN_MENU_ITEM_VARIANTS, STATUS_TONES } from '@repo/ui/constants/ui'
import { DashboardFactsCard } from '@/components/dashboard/dashboard-facts-card'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { DASHBOARD_SENDER_CHECKS } from '@repo/api/constants/dashboard-inbound'
import { senderNamed } from '@repo/api/mail-address'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { DashboardSenderMarks } from '@/components/dashboard/dashboard-sender-marks'
import { DashboardSender } from '@/components/dashboard/dashboard-sender'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { dashboardMoment } from '@/lib/dashboard-format'
import { Trash, Warning } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { useNavigate, useParams } from 'react-router'
import { Notice } from '@repo/ui/components/notice'
import { Button } from '@repo/ui/components/button'
import { receivedPace } from '@/lib/dashboard-live'
import { Badge } from '@repo/ui/components/badge'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardReceivedEmail() {
  const api = useDashboard()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const [tab, setTab] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.TAB,
    DASHBOARD_MESSAGE_TABS.PREVIEW,
    DASHBOARD_MESSAGE_TAB_VALUES,
  )
  const email = useQuery(
    api.inbound.get.queryOptions(
      { id },
      {
        refetchInterval: (query) =>
          receivedPace(query.state.data?.files.map((file) => file.state) ?? []),
      },
    ),
  )
  const images = useDashboardReceivedImages(email.data)
  const [removing, setRemoving] = useState(false)
  const remove = useDashboardReceivedRemove({
    onDone: () =>
      void navigate(dashboardPath(DASHBOARD_SCREENS.RECEIVED), { viewTransition: true }),
  })

  if (email.isError && !email.data) {
    return (
      <DashboardMissing
        eyebrow={DASHBOARD_RECEIVED_EMAIL_EYEBROW()}
        description={m['dashboard.receivedEmail.thisEmailCouldNot']()}
        backHref={dashboardPath(DASHBOARD_SCREENS.RECEIVED)}
        onRetry={() => void email.refetch()}
      />
    )
  }

  const data = email.data

  return (
    <ShellPage
      eyebrow={DASHBOARD_RECEIVED_EMAIL_EYEBROW()}
      description={DASHBOARD_RECEIVED_EMAIL_DESCRIPTION()}
      actions={
        <>
          <DashboardOpenThread threadId={data?.threadId} emailId={id} />
          <MoreMenu header iconOnly busy={remove.busy}>
            <MenuActionItem
              icon={Trash}
              label={DASHBOARD_RECEIVED_REMOVE_ACTION()}
              variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
              onSelect={() => setRemoving(true)}
            />
          </MoreMenu>
        </>
      }
      title={
        <span className="flex flex-wrap items-center gap-3">
          {data
            ? data.subject || m['dashboard.receivedEmail.noSubject']()
            : DASHBOARD_LOADING_TITLE()}
          {data?.spam ? (
            <Badge variant="warning">{m['dashboard.receivedEmail.spam']()}</Badge>
          ) : null}
          <DashboardSenderMarks check={data?.senderCheck ?? null} />
        </span>
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        <div data-demo="received-facts">
          <DashboardFactsCard
            items={
              data
                ? [
                    {
                      id: 'from',
                      label: m['dashboard.receivedEmail.from'](),
                      value: (
                        <DashboardSender whole person={senderNamed(data.from, data.fromName)} />
                      ),
                    },
                    { id: 'to', label: m['dashboard.receivedEmail.to'](), value: data.to },
                    {
                      id: 'id',
                      label: m['dashboard.receivedEmail.emailId'](),
                      value: data.id,
                      copy: data.id,
                      field: true,
                    },
                    {
                      id: 'received',
                      label: m['dashboard.receivedEmail.received'](),
                      value: dashboardMoment(data.createdAt),
                    },
                    {
                      id: 'domain',
                      label: m['dashboard.receivedEmail.domain'](),
                      value: data.domain,
                    },
                  ]
                : []
            }
          />
        </div>
        {data?.senderCheck === DASHBOARD_SENDER_CHECKS.FAILED ? (
          <Notice tone={STATUS_TONES.WARN} icon={Warning}>
            {m['dashboard.sender.failedNotice']({ address: data.from })}
          </Notice>
        ) : null}
        <DashboardReceivedFiles emailId={id} files={data?.files} loading={email.isPending} />
        {data?.bodyReason ? (
          <Notice tone={STATUS_TONES.WARN} icon={Warning}>
            {data.bodyReason}
          </Notice>
        ) : null}
        <DashboardMessageTabs
          subject={data?.subject ?? ''}
          html={data?.html}
          text={data?.text}
          source={data}
          tab={tab}
          onTabChange={setTab}
          inlineImages={images}
        />
        <SettingsSection title={DASHBOARD_RECEIVED_DANGER_TITLE()} className="mb-0">
          <SettingsRow
            label={DASHBOARD_RECEIVED_REMOVE_LABEL()}
            hint={DASHBOARD_RECEIVED_REMOVE_HINT()}
            action={
              <Button
                type="button"
                size="sm"
                variant="destructiveOutline"
                data-demo="delete-received"
                disabled={!data || remove.busy}
                onClick={() => setRemoving(true)}
              >
                <Trash />
                {DASHBOARD_RECEIVED_REMOVE_ACTION()}
              </Button>
            }
          />
        </SettingsSection>
      </div>
      <DashboardRemoveDialog
        open={removing}
        onOpenChange={setRemoving}
        title={DASHBOARD_RECEIVED_REMOVE_TITLE()}
        description={DASHBOARD_RECEIVED_REMOVE_DESCRIPTION()}
        actionLabel={DASHBOARD_RECEIVED_REMOVE_ACTION()}
        busy={remove.busy}
        onConfirm={() => remove.run(id)}
      />
    </ShellPage>
  )
}
