import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { Globe, Key, Plus } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { PanelTitle } from '@repo/ui/components/panel-title'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { Separator } from '@repo/ui/components/separator'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { Switch } from '@repo/ui/components/switch'

export function DesignSystemHeaders() {
  return (
    <>
      
      <DesignSystemExample
        title="Titles" uses={['panel-title', 'section-heading']}
        bodyClassName="grid items-start gap-6 md:grid-cols-2"
      >
        <div className="grid gap-4">
          <PanelTitle title="mail.example.com" description="Verified 12 November" />
          <PanelTitle size="compact" title="Compact title" description="For a side panel" />
        </div>
        <div className="grid gap-4">
          <SectionHeading
            title="API keys"
            description="A key signs every request a program makes."
            action={
              <Button size="sm" variant="outline">
                <Plus />
                New key
              </Button>
            }
            className="mb-0"
          />
          <Separator />
          <div className="text-muted-foreground flex h-5 items-center gap-3 text-sm">
            <span>Docs</span>
            <Separator orientation="vertical" />
            <span>Status</span>
            <Separator orientation="vertical" />
            <span>Changelog</span>
          </div>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Settings rows" uses={['settings/settings-section', 'settings/settings-row']}
        className="bg-background"
        bodyClassName="block p-4"
      >
        <SettingsSection
          title="Sending"
          description="What happens to every message that leaves this domain."
          className="mb-0"
        >
          <SettingsRow
            icon={Globe}
            label="Custom tracking domain"
            value="links.example.com"
            badge={<Badge variant="success">Verified</Badge>}
            action={
              <Button size="sm" variant="outline">
                Change
              </Button>
            }
          />
          <SettingsRow
            icon={Key}
            label="Require a signed request"
            hint="Requests without a valid signature are refused."
            action={<Switch defaultChecked aria-label="Require a signed request" />}
          />
        </SettingsSection>
      </DesignSystemExample>
      
    </>
  )
}
