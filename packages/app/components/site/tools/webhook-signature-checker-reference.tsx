import { DocsText } from '@/components/docs/docs-text'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteIntro } from '@/components/site/site-intro'
import {
  WEBHOOK_FORMAT_LINKS,
  webhookFormatsHead,
  webhookFormatsRest,
  webhookFormatsRows,
  webhookRawHead,
  webhookRawRows,
} from '@/constants/site-tool-webhook-signature-checker'
import { BracketsCurly, Fingerprint } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'

export function WebhookSignatureCheckerReference() {
  return (
    <>
      <HomepageSection className="bg-border grid grid-cols-1 gap-px">
        <SiteIntro
          icon={Fingerprint}
          label={m['site.tools.webhookSignatureChecker.formatsTag']()}
          lead={m['site.tools.webhookSignatureChecker.formatsLead']()}
          rest={webhookFormatsRest()}
        />
        <div className="text-muted-foreground min-w-0">
          <ResponsiveTable
            flush
            wide
            label={m['site.tools.webhookSignatureChecker.formatsTable']()}
            head={webhookFormatsHead()}
            rows={webhookFormatsRows()}
            cell={(value) => <DocsText text={value} links={WEBHOOK_FORMAT_LINKS} />}
          />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid grid-cols-1 gap-px">
        <SiteIntro
          icon={BracketsCurly}
          label={m['site.tools.webhookSignatureChecker.rawTag']()}
          lead={m['site.tools.webhookSignatureChecker.rawLead']()}
          rest={m['site.tools.webhookSignatureChecker.rawRest']()}
        />
        <div className="text-muted-foreground min-w-0">
          <ResponsiveTable
            flush
            label={m['site.tools.webhookSignatureChecker.rawTable']()}
            head={webhookRawHead()}
            rows={webhookRawRows()}
            cell={(value) => <DocsText text={value} />}
          />
        </div>
      </HomepageSection>
    </>
  )
}
