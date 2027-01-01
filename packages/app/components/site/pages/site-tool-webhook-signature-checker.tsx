import { SiteToolPage } from '@/components/site/site-tool-page'
import { WebhookSignatureChecker } from '@/components/site/tools/webhook-signature-checker'
import { WebhookSignatureCheckerReference } from '@/components/site/tools/webhook-signature-checker-reference'
import { SITE_TOOL_WEBHOOK_SIGNATURE_CHECKER_COPY } from '@/constants/site-tool-webhook-signature-checker'

export function SiteToolWebhookSignatureChecker() {
  return (
    <SiteToolPage
      copy={SITE_TOOL_WEBHOOK_SIGNATURE_CHECKER_COPY}
      reference={<WebhookSignatureCheckerReference />}
    >
      <WebhookSignatureChecker />
    </SiteToolPage>
  )
}
