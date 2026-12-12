import { DashboardSettingsUnsubscribePreview } from '@/components/dashboard/dashboard-settings-unsubscribe-preview'
import { DESIGN_SYSTEM_UNSUBSCRIBE_ACCENTS } from '@/constants/dashboard-settings-pages'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DesignSystemUnsubscribePage } from '@/types/interfaces/dashboard-settings-pages'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '@repo/api/constants/dashboard-defaults'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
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
        toast.success('Unsubscribe page saved', {
          description: 'Every unsubscribe link in your emails now opens this version.',
        })
      },
      onError: dashboardFailed('Unsubscribe page not saved'),
    }),
  )
  const ready = Boolean(workspace.data) && page.title.trim() !== '' && !save.isPending

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!ready) return
          save.mutate({ unsubscribePage: page })
        }}
      >
        <SettingsSection
          title="What the page says"
          description="Shown to a recipient right after they unsubscribe."
        >
          <SettingsRow label="Title" required>
            <Input
              value={page.title}
              onChange={(event) => setPage({ ...page, title: event.target.value })}
              aria-label="Title"
              className="max-w-md"
            />
          </SettingsRow>
          <SettingsRow label="Message" hint="One or two sentences. No promises you cannot keep.">
            <Textarea
              value={page.message}
              onChange={(event) => setPage({ ...page, message: event.target.value })}
              aria-label="Message"
              rows={3}
              className="max-w-md"
            />
          </SettingsRow>
          <SettingsRow
            label="Button"
            hint="Lets someone who clicked by mistake come back. Leave it empty for no button."
          >
            <Input
              value={page.button}
              onChange={(event) => setPage({ ...page, button: event.target.value })}
              aria-label="Button label"
              className="max-w-xs"
            />
          </SettingsRow>
        </SettingsSection>
        <SettingsSection title="How it looks">
          <SettingsRow label="Accent colour" hint="The buttons and the selected reason.">
            <ColorInput
              aria-label="Accent colour"
              value={page.accent}
              onChange={(accent) =>
                setPage({ ...page, accent: accent ?? DASHBOARD_UNSUBSCRIBE_PAGE.accent })
              }
              swatches={DESIGN_SYSTEM_UNSUBSCRIBE_ACCENTS}
              swatchesLabel="Suggested"
              className="max-w-xs"
            />
          </SettingsRow>
          <SettingsRow
            label="Show the workspace logo"
            hint="Its picture and its name, above the title."
            action={
              <Switch
                aria-label="Show the workspace logo"
                checked={page.showLogo}
                onCheckedChange={(showLogo) => setPage({ ...page, showLogo })}
              />
            }
          />
          <SettingsRow
            label="Ask for a reason"
            hint="Four short answers. The one a recipient picks shows on their contact."
            action={
              <Switch
                aria-label="Ask for a reason"
                checked={page.askReason}
                onCheckedChange={(askReason) => setPage({ ...page, askReason })}
              />
            }
          />
        </SettingsSection>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={!ready}>
            Save page
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setPage(DASHBOARD_UNSUBSCRIBE_PAGE)
              toast.info('Back to the default', {
                description: 'Nothing is saved until you press Save page.',
              })
            }}
          >
            Reset to default
          </Button>
        </div>
      </form>
      <DashboardSettingsUnsubscribePreview
        page={page}
        name={workspace.data?.name ?? ''}
        image={workspace.data?.image ?? null}
      />
    </div>
  )
}
