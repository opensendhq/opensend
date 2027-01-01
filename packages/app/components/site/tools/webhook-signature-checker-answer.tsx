import { WebhookSignatureCheckerFindings } from '@/components/site/tools/webhook-signature-checker-findings'
import { WEBHOOK_EMPTY_FACES } from '@/constants/webhook-findings'
import { WEBHOOK_FORMAT_IDS, WEBHOOK_GAPS } from '@/constants/webhook-signature'
import {
  webhookHeaderFindings,
  webhookNameOf,
  webhookOwnFindings,
  webhookRows,
} from '@/lib/webhook-findings'
import type { WebhookCheckerPartProps } from '@/types/interfaces/site-tool-webhook-signature-checker'
import { Fingerprint } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { PropertyList } from '@repo/ui/components/property-list'

export function WebhookSignatureCheckerAnswer({ state }: WebhookCheckerPartProps) {
  const { gap, format, missing, verdict } = state.answer

  if (!verdict) {
    const { title, line } = WEBHOOK_EMPTY_FACES[gap ?? WEBHOOK_GAPS.EVERYTHING]
    const facts = {
      name: format ? webhookNameOf(format) : '',
      names: missing.join(', '),
      inBody: format?.id === WEBHOOK_FORMAT_IDS.MAILGUN,
      named: Boolean(format) && format?.id !== WEBHOOK_FORMAT_IDS.OTHER,
    }
    return (
      <div aria-live="polite" className="grid flex-1">
        <EmptySlot icon={Fingerprint} title={title()} description={line(facts)} />
      </div>
    )
  }

  const own = webhookOwnFindings(verdict)

  return (
    <div aria-live="polite" className="grid grid-cols-1 content-start gap-6">
      <PropertyList items={webhookRows(verdict)} columns={1} />
      <WebhookSignatureCheckerFindings
        title={m['site.tools.webhookSignatureChecker.groupHeader']()}
        items={webhookHeaderFindings(verdict)}
      />
      {own.length > 0 ? (
        <WebhookSignatureCheckerFindings
          title={m['site.tools.webhookSignatureChecker.groupOwn']()}
          items={own}
        />
      ) : null}
    </div>
  )
}
