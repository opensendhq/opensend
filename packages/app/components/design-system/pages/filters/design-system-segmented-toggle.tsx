import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DASHBOARD_STUDIO_DEVICE_ITEMS } from '@/constants/dashboard-studio'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import type { EmailPreviewDevice } from '@repo/ui/types/types/mail'
import { useMemo, useState } from 'react'

export function DesignSystemSegmentedToggle() {
  const studioDeviceItems = useMemo(() => DASHBOARD_STUDIO_DEVICE_ITEMS(), [])
  const [device, setDevice] = useState<EmailPreviewDevice>(EMAIL_PREVIEW_DEVICES.DESKTOP)

  return (
    <DesignSystemExample
      title="Segmented toggle"
      uses={['segmented-toggle']}
      note="<SegmentedToggle items value onValueChange iconOnly> · one choice, no panels"
    >
      <SegmentedToggle
        items={studioDeviceItems}
        iconOnly
        value={device}
        onValueChange={setDevice}
        aria-label="Preview size"
      />
      <SegmentedToggle
        items={studioDeviceItems}
        value={device}
        onValueChange={setDevice}
        aria-label="Preview size"
      />
      <p className="text-muted-foreground text-support leading-5">
        Looks like segmented tabs, but it changes one value and opens no panel. A page or a studio
        switches its views with underlined tabs.
      </p>
    </DesignSystemExample>
  )
}
