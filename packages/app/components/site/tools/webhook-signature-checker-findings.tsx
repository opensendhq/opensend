import { DocsText } from '@/components/docs/docs-text'
import { SiteToolFindings } from '@/components/site/site-tool-findings'
import type { WebhookCheckerFindingsProps } from '@/types/interfaces/site-tool-webhook-signature-checker'

export function WebhookSignatureCheckerFindings({ title, items }: WebhookCheckerFindingsProps) {
  return (
    <section className="border-t pt-5">
      <h3 className="text-muted-foreground text-xs font-medium">{title}</h3>
      <SiteToolFindings
        items={items.map((item) => ({ ...item, line: <DocsText text={item.line} /> }))}
        className="mt-2"
      />
    </section>
  )
}
