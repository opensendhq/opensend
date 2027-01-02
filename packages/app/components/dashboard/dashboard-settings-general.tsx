import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import {
  DASHBOARD_PICTURE_LABEL,
  DASHBOARD_PICTURE_NOT_SAVED,
  DASHBOARD_PICTURE_REMOVED_TITLE,
  DASHBOARD_PICTURE_SAVED_TITLE,
  DASHBOARD_WORKSPACE_ID_COPY,
  DASHBOARD_WORKSPACE_ID_HINT,
  DASHBOARD_WORKSPACE_ID_LABEL,
  DASHBOARD_WORKSPACE_PICTURE_HINT,
  DASHBOARD_WORKSPACE_PICTURE_REMOVED_LINE,
  DASHBOARD_WORKSPACE_PICTURE_SAVED_LINE,
} from '@/constants/dashboard-workspace-copy'
import { DASHBOARD_ACTOR_KINDS, DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'
import { DashboardSettingsReplyTo } from '@/components/dashboard/dashboard-settings-reply-to'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardPictureRow } from '@/components/dashboard/dashboard-picture-row'
import { DASHBOARD_COMPANY_PLACEHOLDER } from '@/constants/dashboard-placeholders'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { askForNewWorkspace } from '@/lib/dashboard-workspace-change'
import { dashboardPlanPays } from '@/lib/dashboard-plan-switch'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { DASHBOARD_HOME_PATH } from '@/constants/dashboard-gate'
import { CopyField } from '@repo/ui/components/copy-field'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { dashboardBase64 } from '@/lib/dashboard-files'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { Trash } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'
import { useState } from 'react'

export function DashboardSettingsGeneral() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<string | null>(null)
  const [closing, setClosing] = useState(false)
  const saved = workspace.data?.name ?? ''
  const name = draft ?? saved
  const changed = name.trim() !== '' && name.trim() !== saved
  const rename = useMutation(
    api.workspace.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.workspace.get.queryKey({}), next)
        void queryClient.invalidateQueries(api.account.get.pathFilter())
        setDraft(null)
        toast.success(m['dashboard.settingsGeneral.workspaceRenamed'](), {
          description: m['dashboard.settingsGeneral.itIsCalledEverywhere']({ name: next.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.settingsGeneral.workspaceNotRenamed']()),
    }),
  )

  const picture = useMutation(
    api.workspace.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.workspace.get.queryKey({}), next)
        void queryClient.invalidateQueries(api.account.get.pathFilter())
        toast.success(
          next.image ? DASHBOARD_PICTURE_SAVED_TITLE() : DASHBOARD_PICTURE_REMOVED_TITLE(),
          {
            description: next.image
              ? DASHBOARD_WORKSPACE_PICTURE_SAVED_LINE()
              : DASHBOARD_WORKSPACE_PICTURE_REMOVED_LINE(),
          },
        )
      },
      onError: dashboardFailed(DASHBOARD_PICTURE_NOT_SAVED()),
    }),
  )

  const upload = async (file: File) => {
    picture.mutate({ image: dashboardBase64(new Uint8Array(await file.arrayBuffer())) })
  }

  const close = useMutation(
    api.workspace.close.mutationOptions({
      onSuccess: () => {
        setClosing(false)
        chooseWorkspace(null)
        askForNewWorkspace(queryClient)
        toast.success(m['dashboard.settingsGeneral.workspaceClosed'](), {
          description: m['dashboard.settingsGeneral.everythingInItIs'](),
        })
        void navigate(DASHBOARD_HOME_PATH, { replace: true })
      },
      onError: dashboardFailed(m['dashboard.settingsGeneral.workspaceNotClosed']()),
    }),
  )
  const viewer = workspace.data?.viewer
  const owner =
    viewer?.kind === DASHBOARD_ACTOR_KINDS.SESSION && viewer.role === DASHBOARD_MEMBER_ROLES.OWNER
  const paid = workspace.data ? dashboardPlanPays(workspace.data) : false

  return (
    <DashboardSettingsPage>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!changed || rename.isPending) return
          rename.mutate({ name: name.trim() })
        }}
      >
        <SettingsSection title={m['dashboard.settingsGeneral.workspace']()}>
          <DashboardPictureRow
            label={DASHBOARD_PICTURE_LABEL()}
            hint={DASHBOARD_WORKSPACE_PICTURE_HINT()}
            seed={workspace.data?.id ?? ''}
            name={saved}
            src={workspace.data?.image ?? null}
            square
            busy={picture.isPending}
            disabled={!workspace.data}
            onPicked={(file) => void upload(file)}
            onRemove={() => picture.mutate({ image: null })}
          />
          <SettingsRow
            label={m['dashboard.settingsGeneral.name']()}
            hint={m['dashboard.settingsGeneral.shownInTheSidebar']()}
          >
            <div className="flex max-w-md flex-wrap items-start gap-2">
              <Input
                placeholder={DASHBOARD_COMPANY_PLACEHOLDER()}
                value={name}
                onChange={(event) => setDraft(event.target.value)}
                disabled={!workspace.data}
                maxLength={DASHBOARD_NAME_MAX}
                aria-label={m['dashboard.settingsGeneral.workspaceName']()}
                className="min-w-0 flex-1 basis-56"
              />
              <Button type="submit" variant="outline" disabled={!changed || rename.isPending}>
                {m['common.actions.save']()}
              </Button>
            </div>
          </SettingsRow>
          <SettingsRow label={DASHBOARD_WORKSPACE_ID_LABEL()} hint={DASHBOARD_WORKSPACE_ID_HINT()}>
            <CopyField
              variant="field"
              value={workspace.data?.id ?? DASHBOARD_LOADING_TITLE()}
              name={DASHBOARD_WORKSPACE_ID_LABEL()}
              copyLabel={DASHBOARD_WORKSPACE_ID_COPY()}
              className="max-w-md"
            />
          </SettingsRow>
        </SettingsSection>
      </form>
      <SettingsSection title={m['dashboard.settingsGeneral.messages']()}>
        <DashboardSettingsReplyTo />
      </SettingsSection>
      <SettingsSection title={m['dashboard.settingsGeneral.dangerZone']()} className="mb-0">
        <SettingsRow
          label={m['dashboard.settingsGeneral.closeThisWorkspace']()}
          hint={
            owner && paid
              ? m['errors.dashboard.workspacePaid']()
              : m['dashboard.settingsGeneral.removesEveryDomainKey']()
          }
          action={
            <Button
              type="button"
              size="sm"
              variant="destructiveOutline"
              data-demo="close-workspace"
              disabled={!owner || paid || close.isPending}
              onClick={() => setClosing(true)}
            >
              <Trash />
              {m['dashboard.settingsGeneral.closeWorkspace']()}
            </Button>
          }
        />
      </SettingsSection>
      <DashboardRemoveDialog
        open={closing}
        onOpenChange={setClosing}
        title={m['dashboard.settingsGeneral.close']({
          value: saved || m['dashboard.settingsGeneral.thisWorkspace'](),
        })}
        description={m['dashboard.settingsGeneral.everyDomainKeyEmail']()}
        actionLabel={m['dashboard.settingsGeneral.closeWorkspace2']()}
        confirmWord={saved}
        busy={close.isPending}
        onConfirm={() => close.mutate({ confirm: saved })}
      />
    </DashboardSettingsPage>
  )
}
