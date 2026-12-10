import { DashboardPictureRow } from '@/components/dashboard/dashboard-picture-row'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardSettingsImageHosting } from '@/components/dashboard/dashboard-settings-image-hosting'
import { DashboardSettingsReplyTo } from '@/components/dashboard/dashboard-settings-reply-to'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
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
import { DASHBOARD_PATH } from '@/constants/design-system-pages'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardBase64 } from '@/lib/dashboard-files'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Trash } from '@phosphor-icons/react'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_MEMBER_ROLES,
} from '@repo/api/constants/dashboard-sets'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { Button } from '@repo/ui/components/button'
import { CopyField } from '@repo/ui/components/copy-field'
import { Input } from '@repo/ui/components/input'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'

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
        toast.success('Workspace renamed', {
          description: `It is called ${next.name} everywhere now.`,
        })
      },
      onError: dashboardFailed('Workspace not renamed'),
    }),
  )

  const picture = useMutation(
    api.workspace.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.workspace.get.queryKey({}), next)
        void queryClient.invalidateQueries(api.account.get.pathFilter())
        toast.success(next.image ? DASHBOARD_PICTURE_SAVED_TITLE : DASHBOARD_PICTURE_REMOVED_TITLE, {
          description: next.image
            ? DASHBOARD_WORKSPACE_PICTURE_SAVED_LINE
            : DASHBOARD_WORKSPACE_PICTURE_REMOVED_LINE,
        })
      },
      onError: dashboardFailed(DASHBOARD_PICTURE_NOT_SAVED),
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
        queryClient.clear()
        toast.success('Workspace closed', {
          description: 'Everything in it is gone. You start again with an empty one.',
        })
        void navigate(DASHBOARD_PATH, { replace: true })
      },
      onError: dashboardFailed('Workspace not closed'),
    }),
  )
  const viewer = workspace.data?.viewer
  const owner =
    viewer?.kind === DASHBOARD_ACTOR_KINDS.SESSION && viewer.role === DASHBOARD_MEMBER_ROLES.OWNER

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!changed || rename.isPending) return
          rename.mutate({ name: name.trim() })
        }}
      >
        <SettingsSection title="Workspace">
          <DashboardPictureRow
            label={DASHBOARD_PICTURE_LABEL}
            hint={DASHBOARD_WORKSPACE_PICTURE_HINT}
            seed={workspace.data?.id ?? ''}
            name={saved}
            src={workspace.data?.image ?? null}
            square
            busy={picture.isPending}
            disabled={!workspace.data}
            onPicked={(file) => void upload(file)}
            onRemove={() => picture.mutate({ image: null })}
          />
          <SettingsRow label="Name" hint="Shown in the sidebar and on invoices.">
            <div className="flex max-w-md flex-wrap items-start gap-2">
              <Input
                value={name}
                onChange={(event) => setDraft(event.target.value)}
                disabled={!workspace.data}
                maxLength={DASHBOARD_NAME_MAX}
                aria-label="Workspace name"
                className="min-w-0 flex-1 basis-56"
              />
              <Button type="submit" variant="outline" disabled={!changed || rename.isPending}>
                Save
              </Button>
            </div>
          </SettingsRow>
          <SettingsRow label={DASHBOARD_WORKSPACE_ID_LABEL} hint={DASHBOARD_WORKSPACE_ID_HINT}>
            <CopyField
              variant="field"
              value={workspace.data?.id ?? DASHBOARD_LOADING_TITLE}
              name={DASHBOARD_WORKSPACE_ID_LABEL}
              copyLabel={DASHBOARD_WORKSPACE_ID_COPY}
              className="max-w-md"
            />
          </SettingsRow>
        </SettingsSection>
      </form>
      <SettingsSection title="Messages">
        <DashboardSettingsReplyTo />
        <DashboardSettingsImageHosting />
      </SettingsSection>
      <SettingsSection title="Danger zone" className="mb-0">
        <SettingsRow
          label="Close this workspace"
          hint="Removes every domain, key and message. Only a signed-in owner can do this."
          action={
            <Button
              type="button"
              size="sm"
              variant="destructiveOutline"
              data-demo="close-workspace"
              disabled={!owner || close.isPending}
              onClick={() => setClosing(true)}
            >
              <Trash />
              Close workspace
            </Button>
          }
        />
      </SettingsSection>
      <DashboardRemoveDialog
        open={closing}
        onOpenChange={setClosing}
        title={`Close ${saved || 'this workspace'}?`}
        description="Every domain, key, email, contact and member in it is removed. This cannot be undone."
        actionLabel="Close workspace"
        confirmWord={saved}
        busy={close.isPending}
        onConfirm={() => close.mutate({ confirm: saved })}
      />
    </>
  )
}
