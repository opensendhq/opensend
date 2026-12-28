import type { DashboardComposerNoticesProps } from '@/types/interfaces/dashboard-composer'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { inboundImageResolver } from '@repo/api/inbound-images'
import { m } from '@repo/messages/paraglide/messages'
import { NOTICE_TEXT_CLASS } from '@repo/ui/constants/ui'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { useMemo } from 'react'

export function DashboardComposerDesigned({ composer }: DashboardComposerNoticesProps) {
  const { letter, draft, locked, rewrite } = composer
  const files = draft?.attachments
  const pictures = useMemo(() => (files ? inboundImageResolver(files) : undefined), [files])

  return (
    <div className="grid gap-3">
      <Notice>
        <span className={NOTICE_TEXT_CLASS}>{m['dashboard.composer.designed']()}</span>
        <Button type="button" size="tiny" variant="outline" disabled={locked} onClick={rewrite}>
          {m['dashboard.composer.designedRewrite']()}
        </Button>
      </Notice>
      <EmailBodyFrame
        html={letter.html}
        title={letter.subject || m['dashboard.threads.noSubject']()}
        inlineImages={pictures}
        className="rounded-surface border"
      />
    </div>
  )
}
