import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DashboardAsk } from '@/components/dashboard/dashboard-ask'
import { DashboardStatusBar } from '@/components/dashboard/dashboard-status-bar'
import { useDesignSystemAsk } from '@/hooks/use-design-system-ask'
import { ThemeSwitch } from '@repo/ui/components/theme-switch'
import { useState } from 'react'

export function DesignSystemAssistant() {
  const [asking, setAsking] = useState(true)
  const session = useDesignSystemAsk()

  return (
    <>
      <DesignSystemExample
        title="Theme switch"
        uses={['theme-switch']}
        note="one icon that opens a menu · auto follows the device and is the default"
      >
        <ThemeSwitch />
        <p className="text-muted-foreground text-support leading-5">
          The icon shows the current choice. Picking another one wipes the new theme in from the
          icon.
        </p>
      </DesignSystemExample>
      <DesignSystemExample
        title="Status bar"
        uses={['shell/shell-status-bar']}
        note="<AppShell footer>"
        className="bg-background"
        bodyClassName="block p-4"
      >
        <div className="overflow-hidden rounded-lg border">
          <DashboardStatusBar asking={asking} onAsk={() => setAsking((open) => !open)} />
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Ask panel"
        uses={['ask-panel', 'ask-action-card']}
        note="<AppShell panel panelOpen> · press 1 to 4, or type"
        className="bg-background"
        bodyClassName="block p-4"
      >
        <div className="grid items-start gap-4 lg:grid-cols-[400px_minmax(0,1fr)]">
          {asking ? (
            <div className="h-[600px] overflow-hidden rounded-lg border">
              <DashboardAsk
                session={session}
                autoFocus={false}
                context="Emails"
                attachable
                onClose={() => setAsking(false)}
              />
            </div>
          ) : (
            <div className="text-muted-foreground flex h-40 items-center justify-center rounded-lg border border-dashed text-sm">
              Closed. Open it from the status bar above.
            </div>
          )}
          <div className="text-muted-foreground grid gap-3 text-sm leading-6">
            <p>
              The panel is a frame: a title, a thread, numbered examples and a prompt. The screen
              that mounts it owns the conversation and passes the messages in, so the same panel
              works with any assistant behind it.
            </p>
            <p>
              An answer is any content. When the assistant wants to change something, it answers
              with an action card: what will happen, the details, and a button to confirm. Nothing
              runs before that click.
            </p>
            <p>
              Docked beside the page on a wide screen, a sheet on a phone. The header holds
              earlier chats and close. The prompt can carry the page as context, and files: text
              files and images go with the question they were attached to, and the message shows
              their names. Asked for the same change for many rows of a file, the assistant
              answers with one card for all of them.
            </p>
          </div>
        </div>
      </DesignSystemExample>
    </>
  )
}
