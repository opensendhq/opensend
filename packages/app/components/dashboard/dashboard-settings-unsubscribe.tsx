import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { DashboardSettingsUnsubscribePreview } from '@/components/dashboard/dashboard-settings-unsubscribe-preview'
import { DESIGN_SYSTEM_UNSUBSCRIBE_ACCENTS } from '@/constants/dashboard-settings-pages'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DesignSystemUnsubscribePage } from '@/types/interfaces/dashboard-settings-pages'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '@repo/api/constants/dashboard-defaults'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { ColorInput } from '@repo/ui/components/color-input'
import { Input } from '@repo/ui/components/input'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { Switch } from '@repo/ui/components/switch'
import { Textarea } from '@repo/ui/components/textarea'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { DASHBOARD_UNSUBSCRIBE_BUTTON_PLACEHOLDER, DASHBOARD_UNSUBSCRIBE_MESSAGE_PLACEHOLDER, DASHBOARD_UNSUBSCRIBE_TITLE_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardSettingsUnsubscribe() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace()
  const [draft, setDraft] = useState<DesignSystemUnsubscribePage | null>(null)
  const page = draft ?? workspace.data?.unsubscribePage ?? DASHBOARD_UNSUBSCRIBE_PAGE
  const setPage = (next: DesignSystemUnsubscribePage) => setDraft(next)
  const save = useMutation(
    api.workspace.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.workspace.get.queryKey({}), next)
        setDraft(null)
        toast.success(m['dashboard.settingsUnsubscribe.unsubscribePageSaved'](), {
          description: m['dashboard.settingsUnsubscribe.everyUnsubscribeLinkIn'](),
        })
      },
      onError: dashboardFailed(m['dashboard.settingsUnsubscribe.unsubscribePageNotSaved']()),
    }),
  )
  const ready = Boolean(workspace.data) && page.title.trim() !== '' && !save.isPending

  return (
    <DashboardSettingsPage>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!ready) return
            save.mutate({ unsubscribePage: page })
          }}
        >
          <SettingsSection
            title={m['dashboard.settingsUnsubscribe.whatThePageSays']()}
            description={m['dashboard.settingsUnsubscribe.shownToARecipient']()}
          >
            <SettingsRow label={m['dashboard.settingsUnsubscribe.title']()} required>
              <Input
                placeholder={DASHBOARD_UNSUBSCRIBE_TITLE_PLACEHOLDER()}
                value={page.title}
                onChange={(event) => setPage({ ...page, title: event.target.value })}
                aria-label={m['dashboard.settingsUnsubscribe.title2']()}
                className="max-w-md"
              />
            </SettingsRow>
            <SettingsRow
              label={m['dashboard.settingsUnsubscribe.message']()}
              hint={m['dashboard.settingsUnsubscribe.oneOrTwoSentences']()}
            >
              <Textarea
                placeholder={DASHBOARD_UNSUBSCRIBE_MESSAGE_PLACEHOLDER()}
                value={page.message}
                onChange={(event) => setPage({ ...page, message: event.target.value })}
                aria-label={m['dashboard.settingsUnsubscribe.message2']()}
                rows={3}
                className="max-w-md"
              />
            </SettingsRow>
            <SettingsRow
              label={m['dashboard.settingsUnsubscribe.button']()}
              hint={m['dashboard.settingsUnsubscribe.letsSomeoneWhoClicked']()}
            >
              <Input
                placeholder={DASHBOARD_UNSUBSCRIBE_BUTTON_PLACEHOLDER()}
                value={page.button}
                onChange={(event) => setPage({ ...page, button: event.target.value })}
                aria-label={m['dashboard.settingsUnsubscribe.buttonLabel']()}
                className="max-w-xs"
              />
            </SettingsRow>
          </SettingsSection>
          <SettingsSection title={m['dashboard.settingsUnsubscribe.howItLooks']()}>
            <SettingsRow
              label={m['dashboard.settingsUnsubscribe.accentColour']()}
              hint={m['dashboard.settingsUnsubscribe.theButtonsAndThe']()}
            >
              <ColorInput
                aria-label={m['dashboard.settingsUnsubscribe.accentColour2']()}
                value={page.accent}
                onChange={(accent) =>
                  setPage({ ...page, accent: accent ?? DASHBOARD_UNSUBSCRIBE_PAGE.accent })
                }
                swatches={DESIGN_SYSTEM_UNSUBSCRIBE_ACCENTS}
                swatchesLabel={m['dashboard.settingsUnsubscribe.suggested']()}
                className="max-w-xs"
              />
            </SettingsRow>
            <SettingsRow
              label={m['dashboard.settingsUnsubscribe.showTheWorkspaceLogo']()}
              hint={m['dashboard.settingsUnsubscribe.itsPictureAndIts']()}
              action={
                <Switch
                  aria-label={m['dashboard.settingsUnsubscribe.showTheWorkspaceLogo2']()}
                  checked={page.showLogo}
                  onCheckedChange={(showLogo) => setPage({ ...page, showLogo })}
                />
              }
            />
            <SettingsRow
              label={m['dashboard.settingsUnsubscribe.askForAReason']()}
              hint={m['dashboard.settingsUnsubscribe.fourShortAnswersThe']()}
              action={
                <Switch
                  aria-label={m['dashboard.settingsUnsubscribe.askForAReason2']()}
                  checked={page.askReason}
                  onCheckedChange={(askReason) => setPage({ ...page, askReason })}
                />
              }
            />
          </SettingsSection>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={!ready}>
              {m['dashboard.settingsUnsubscribe.savePage']()}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setPage(DASHBOARD_UNSUBSCRIBE_PAGE)
                toast.info(m['dashboard.settingsUnsubscribe.backToTheDefault'](), {
                  description: m['dashboard.settingsUnsubscribe.nothingIsSavedUntil'](),
                })
              }}
            >
              {m['dashboard.settingsUnsubscribe.resetToDefault']()}
            </Button>
          </div>
        </form>
        <DashboardSettingsUnsubscribePreview
          page={page}
          name={workspace.data?.name ?? ''}
          image={workspace.data?.image ?? null}
        />
      </div>
    </DashboardSettingsPage>
  )
}
