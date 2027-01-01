import {
  SITE_TOOL_EMAIL_DEVICE_CLASSES,
  SITE_TOOL_EMAIL_FRAME_CLASS,
  SITE_TOOL_EMAIL_GROUND_CLASSES,
  SITE_TOOL_EMAIL_STAGE_CLASS,
  SITE_TOOL_EMAIL_STAGE_CLASSES,
} from '@/constants/site-tool-email'
import type { SiteToolEmailFrameProps } from '@/types/interfaces/site-tool-email'
import { emailFrameDocument } from '@/lib/site-tool-email'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'
import { useMemo } from 'react'

export function EmailPageFrame({ html, pictures, scheme, device }: SiteToolEmailFrameProps) {
  const page = useMemo(() => emailFrameDocument(html, scheme, pictures), [html, scheme, pictures])

  return (
    <div className={cn(SITE_TOOL_EMAIL_STAGE_CLASS, SITE_TOOL_EMAIL_STAGE_CLASSES[scheme])}>
      <iframe
        key={scheme}
        sandbox=""
        srcDoc={page}
        referrerPolicy="no-referrer"
        title={m['site.tools.email.frame']()}
        className={cn(
          SITE_TOOL_EMAIL_FRAME_CLASS,
          SITE_TOOL_EMAIL_GROUND_CLASSES[scheme],
          SITE_TOOL_EMAIL_DEVICE_CLASSES[device],
        )}
      />
    </div>
  )
}
