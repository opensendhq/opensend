import type { DashboardThreadBodyProps } from '@/types/interfaces/dashboard-thread'
import { DashboardThreadFiles } from '@/components/dashboard/dashboard-thread-files'
import { inboundImageResolver, inboundNamesImages } from '@repo/api/inbound-images'
import { htmlBeforeQuote, textBeforeQuote } from '@repo/api/mail-text'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { useEmailScheme } from '@repo/ui/hooks/use-email-scheme'
import { DASHBOARD_THREAD_BODY_LEFT_OUT } from '@repo/api/constants/dashboard-inboxes'
import { DotsThree, TextT, Warning } from '@phosphor-icons/react'
import { EMPTY_SLOT_SIZES, NOTICE_TEXT_CLASS, STATUS_TONES } from '@repo/ui/constants/ui'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { PageLink } from '@repo/ui/components/page-link'
import { filesListed, threadEmailPath } from '@/lib/dashboard-thread-email'
import { DASHBOARD_SENDER_CHECKS } from '@repo/api/constants/dashboard-inbound'
import { bareAddressOf } from '@repo/api/mail-address'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { useMemo, useState } from 'react'

export function DashboardThreadBody({ email, subject }: DashboardThreadBodyProps) {
  const { html, text, attachments } = email
  const [whole, setWhole] = useState(false)
  const scheme = useEmailScheme()
  const own = useMemo(
    () => (html ? htmlBeforeQuote(html) : text ? textBeforeQuote(text) : null),
    [html, text],
  )
  const pictures = useMemo(
    () => (inboundNamesImages(html) ? inboundImageResolver(attachments) : undefined),
    [html, attachments],
  )
  const shown = whole ? null : own
  const files = filesListed(attachments, html ?? '')
  const doubted = email.senderCheck === DASHBOARD_SENDER_CHECKS.FAILED

  return (
    <div className="border-t">
      {doubted ? (
        <div className="p-4 pb-0">
          <Notice tone={STATUS_TONES.WARN} icon={Warning}>
            <span className={NOTICE_TEXT_CLASS}>
              {m['dashboard.sender.failedNotice']({ address: bareAddressOf(email.from) })}
            </span>
          </Notice>
        </div>
      ) : null}
      {email.bodyReason ? (
        <div className="p-4">
          {email.bodyReason === DASHBOARD_THREAD_BODY_LEFT_OUT ? (
            <Notice>
              <span className={NOTICE_TEXT_CLASS}>{m['dashboard.thread.leftOut']()}</span>
              <Button asChild size="tiny" variant="outline">
                <PageLink to={threadEmailPath(email)} viewTransition className="no-underline">
                  {m['dashboard.thread.openEmail']()}
                </PageLink>
              </Button>
            </Notice>
          ) : (
            <Notice tone={STATUS_TONES.WARN} icon={Warning}>
              {email.bodyReason}
            </Notice>
          )}
        </div>
      ) : null}
      {html ? (
        <EmailBodyFrame
          html={shown ?? html}
          title={subject}
          scheme={scheme}
          minHeight={0}
          inlineImages={pictures}
        />
      ) : text ? (
        <p
          data-private
          className="max-w-prose p-4 text-sm leading-6 [overflow-wrap:anywhere] whitespace-pre-wrap"
        >
          {shown ?? text}
        </p>
      ) : email.bodyReason ? null : (
        <EmptySlot
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={TextT}
          title={m['dashboard.thread.noText']()}
          description={m['dashboard.thread.noTextLine']()}
          className="p-4"
        />
      )}
      {own === null && files.length === 0 ? null : (
        <div className="grid gap-4 px-4 pb-4">
          {own === null ? null : (
            <Button
              type="button"
              size="tiny"
              variant="outline"
              className="justify-self-start"
              aria-expanded={whole}
              onClick={() => setWhole(!whole)}
            >
              <DotsThree weight="bold" />
              {whole ? m['dashboard.thread.hideQuoted']() : m['dashboard.thread.showQuoted']()}
            </Button>
          )}
          <DashboardThreadFiles files={files} />
        </div>
      )}
    </div>
  )
}
