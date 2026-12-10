import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemMediaFiles } from '@/components/design-system/pages/media/design-system-media-files'
import { DesignSystemMediaPictures } from '@/components/design-system/pages/media/design-system-media-pictures'
import {
  DESIGN_SYSTEM_MEDIA_EMAIL_HTML,
  DESIGN_SYSTEM_MEDIA_EMAIL_SOURCE,
} from '@/constants/design-system-media'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'

export function DesignSystemMedia() {

  return (
    <>
      <DesignSystemMediaFiles />
      <DesignSystemMediaPictures />
      <DesignSystemExample
        title="Email body"
        uses={['email-body-frame']}
        note="<EmailBodyFrame html title> a sandboxed frame, always on white"
        bodyClassName="grid items-start gap-4 p-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      >
        <div className="overflow-hidden rounded-lg border">
          <EmailBodyFrame html={DESIGN_SYSTEM_MEDIA_EMAIL_HTML} title="Your receipt for November" />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <p className="text-muted-foreground text-support leading-5">
            The message on the left also holds the three lines below. The frame keeps the link
            text but takes its target away, and drops the remote image and the script. Images
            inlined as data stay.
          </p>
          <CodeFigure
            code={DESIGN_SYSTEM_MEDIA_EMAIL_SOURCE}
            plain
            caption={<CodeFileCaption name="receipt.html" />}
          />
        </div>
      </DesignSystemExample>
      
      
      
    </>
  )
}
