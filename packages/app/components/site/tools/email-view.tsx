import {
  SITE_TOOL_EMAIL_DRAWN_MOST,
  SITE_TOOL_EMAIL_NARROW_QUERY,
  siteToolEmailDevices,
  siteToolEmailGrounds,
} from '@/constants/site-tool-email'
import type { EmailFrameScheme, EmailPreviewDevice } from '@repo/ui/types/types/mail'
import { EMAIL_FRAME_SCHEMES, EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import type { SiteToolEmailViewProps } from '@/types/interfaces/site-tool-email'
import { EmailPageFrame } from '@/components/site/tools/email-page-frame'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { useMediaQuery } from '@repo/ui/hooks/use-media-query'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { m } from '@repo/messages/paraglide/messages'
import { EnvelopeOpen } from '@phosphor-icons/react'
import { emailNumber } from '@/lib/html-email-size'
import { formatBytes } from '@repo/ui/lib/files'
import { useState } from 'react'

export function EmailView({ html, pictures, blocked }: SiteToolEmailViewProps) {
  const isNarrow = useMediaQuery(SITE_TOOL_EMAIL_NARROW_QUERY)
  const [picked, setPicked] = useState<EmailPreviewDevice | null>(null)
  const [scheme, setScheme] = useState<EmailFrameScheme>(EMAIL_FRAME_SCHEMES.LIGHT)

  const device = picked ?? (isNarrow ? EMAIL_PREVIEW_DEVICES.PHONE : EMAIL_PREVIEW_DEVICES.DESKTOP)

  if (!html.trim()) {
    return (
      <EmptySlot
        icon={EnvelopeOpen}
        title={m['site.tools.email.emptyTitle']()}
        description={m['site.tools.email.emptyLine']()}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedTabs
          size={SEGMENTED_TABS_SIZES.PANEL}
          items={siteToolEmailDevices()}
          value={device}
          onValueChange={setPicked}
          aria-label={m['site.tools.email.device']()}
        />
        <SegmentedTabs
          size={SEGMENTED_TABS_SIZES.PANEL}
          items={siteToolEmailGrounds()}
          value={scheme}
          onValueChange={setScheme}
          aria-label={m['site.tools.email.ground']()}
        />
      </div>
      <EmailPageFrame html={html} pictures={pictures} scheme={scheme} device={device} />
      <p className="text-muted-foreground text-[13px] leading-5">
        {[
          blocked > 0 ? m['site.tools.email.blocked']({ count: emailNumber(blocked) }) : '',
          html.length > SITE_TOOL_EMAIL_DRAWN_MOST
            ? m['site.tools.email.tooLarge']({ size: formatBytes(SITE_TOOL_EMAIL_DRAWN_MOST) })
            : '',
          m['site.tools.email.browser'](),
        ]
          .filter(Boolean)
          .join(' ')}
      </p>
    </div>
  )
}
