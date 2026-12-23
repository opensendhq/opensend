import {
  DASHBOARD_PROFILE_ACCOUNT_TITLE,
  DASHBOARD_PROFILE_EMAIL_CHANGE,
  DASHBOARD_PROFILE_EMAIL_COPY,
  DASHBOARD_PROFILE_EMAIL_HINT,
  DASHBOARD_PROFILE_EMAIL_LABEL,
  DASHBOARD_PROFILE_NAME_FIELD,
  DASHBOARD_PROFILE_NAME_HINT,
  DASHBOARD_PROFILE_NAME_LABEL,
  DASHBOARD_PROFILE_NAME_NOT_SAVED,
  DASHBOARD_PROFILE_NAME_SAVE,
  DASHBOARD_PROFILE_NAME_SAVED_TITLE,
  DASHBOARD_PROFILE_PICTURE_HINT,
  DASHBOARD_PROFILE_PICTURE_REMOVED_LINE,
  DASHBOARD_PROFILE_PICTURE_SAVED_LINE,
  dashboardProfileNameSavedLine,
} from '@/constants/dashboard-profile'
import {
  DASHBOARD_PICTURE_LABEL,
  DASHBOARD_PICTURE_NOT_SAVED,
  DASHBOARD_PICTURE_REMOVED_TITLE,
  DASHBOARD_PICTURE_SAVED_TITLE,
} from '@/constants/dashboard-workspace-copy'
import { DashboardProfileEmailDialog } from '@/components/dashboard/dashboard-profile-email-dialog'
import { DashboardPictureRow } from '@/components/dashboard/dashboard-picture-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { DASHBOARD_ACTOR_KINDS } from '@repo/api/constants/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardTwoFactor } from '@/hooks/use-dashboard-two-factor'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import type { DashboardApiAccount } from '@/types/types/dashboard-api'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { CopyField } from '@repo/ui/components/copy-field'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { dashboardBase64 } from '@/lib/dashboard-files'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'
import { DASHBOARD_PERSON_NAME_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardProfileAccount() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const viewer = useDashboardWorkspace().data?.viewer
  const person = viewer?.kind === DASHBOARD_ACTOR_KINDS.SESSION
  const [draft, setDraft] = useState<string | null>(null)
  const [changing, setChanging] = useState(false)
  const twoFactor = useDashboardTwoFactor().data
  const saved = viewer?.name ?? ''
  const name = draft ?? saved
  const changed = name.trim() !== '' && name.trim() !== saved

  const kept = (account: DashboardApiAccount) => {
    queryClient.setQueryData(api.account.get.queryKey({}), account)
    void queryClient.invalidateQueries(api.workspace.get.pathFilter())
    void queryClient.invalidateQueries(api.members.list.pathFilter())
  }

  const rename = useMutation(
    api.account.update.mutationOptions({
      onSuccess: (account) => {
        kept(account)
        setDraft(null)
        toast.success(DASHBOARD_PROFILE_NAME_SAVED_TITLE(), {
          description: dashboardProfileNameSavedLine(account.user?.name ?? name.trim()),
        })
      },
      onError: dashboardFailed(DASHBOARD_PROFILE_NAME_NOT_SAVED()),
    }),
  )

  const picture = useMutation(
    api.account.update.mutationOptions({
      onSuccess: (account) => {
        kept(account)
        const shown = Boolean(account.user?.image)
        toast.success(shown ? DASHBOARD_PICTURE_SAVED_TITLE() : DASHBOARD_PICTURE_REMOVED_TITLE(), {
          description: shown
            ? DASHBOARD_PROFILE_PICTURE_SAVED_LINE()
            : DASHBOARD_PROFILE_PICTURE_REMOVED_LINE(),
        })
      },
      onError: dashboardFailed(DASHBOARD_PICTURE_NOT_SAVED()),
    }),
  )

  const upload = async (file: File) => {
    picture.mutate({ image: dashboardBase64(new Uint8Array(await file.arrayBuffer())) })
  }

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!changed || rename.isPending) return
          rename.mutate({ name: name.trim() })
        }}
      >
        <SettingsSection title={DASHBOARD_PROFILE_ACCOUNT_TITLE()}>
          <DashboardPictureRow
            label={DASHBOARD_PICTURE_LABEL()}
            hint={DASHBOARD_PROFILE_PICTURE_HINT()}
            seed={viewer?.email ?? ''}
            name={saved}
            src={viewer?.image ?? null}
            busy={picture.isPending}
            disabled={!person}
            onPicked={(file) => void upload(file)}
            onRemove={() => picture.mutate({ image: null })}
          />
          <SettingsRow label={DASHBOARD_PROFILE_NAME_LABEL()} hint={DASHBOARD_PROFILE_NAME_HINT()}>
            <div className="flex max-w-md flex-wrap items-start gap-2">
              <Input
                placeholder={DASHBOARD_PERSON_NAME_PLACEHOLDER()}
                value={name}
                onChange={(event) => setDraft(event.target.value)}
                disabled={!person}
                maxLength={DASHBOARD_NAME_MAX}
                autoComplete="name"
                aria-label={DASHBOARD_PROFILE_NAME_FIELD()}
                data-demo="profile-name"
                className="min-w-0 flex-1 basis-56"
              />
              <Button type="submit" variant="outline" disabled={!changed || rename.isPending}>
                {DASHBOARD_PROFILE_NAME_SAVE()}
              </Button>
            </div>
          </SettingsRow>
          <SettingsRow
            label={DASHBOARD_PROFILE_EMAIL_LABEL()}
            hint={DASHBOARD_PROFILE_EMAIL_HINT()}
          >
            <div className="flex max-w-md flex-wrap items-start gap-2">
              <CopyField
                variant="field"
                value={viewer?.email ?? DASHBOARD_LOADING_TITLE()}
                name={DASHBOARD_PROFILE_EMAIL_LABEL()}
                copyLabel={DASHBOARD_PROFILE_EMAIL_COPY()}
                className="min-w-0 flex-1 basis-56"
              />
              <Button
                type="button"
                variant="outline"
                data-demo="email-change"
                disabled={!person}
                onClick={() => setChanging(true)}
              >
                {DASHBOARD_PROFILE_EMAIL_CHANGE()}
              </Button>
            </div>
          </SettingsRow>
        </SettingsSection>
      </form>
      <DashboardProfileEmailDialog
        open={changing}
        onOpenChange={setChanging}
        current={viewer?.email ?? ''}
        secondStep={twoFactor?.enabled === true}
        fresh={twoFactor?.fresh !== false}
      />
    </>
  )
}
