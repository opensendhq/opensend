import { SiteToolPane } from '@/components/site/site-tool-pane'
import { SiteToolPanes } from '@/components/site/site-tool-panes'
import { WebhookSignatureCheckerAnswer } from '@/components/site/tools/webhook-signature-checker-answer'
import { WebhookSignatureCheckerInputs } from '@/components/site/tools/webhook-signature-checker-inputs'
import { WebhookSignatureCheckerTest } from '@/components/site/tools/webhook-signature-checker-test'
import { useSiteToolWebhookSignatureChecker } from '@/hooks/use-site-tool-webhook-signature-checker'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function WebhookSignatureChecker() {
  const state = useSiteToolWebhookSignatureChecker()

  return (
    <>
      <SiteToolPanes>
        <SiteToolPane
          title={m['site.tools.webhookSignatureChecker.inputPane']()}
          actions={
            state.begun ? (
              <Button type="button" variant="ghost" size="sm" onClick={state.clear}>
                {m['site.tools.webhookSignatureChecker.clear']()}
              </Button>
            ) : null
          }
        >
          <WebhookSignatureCheckerInputs state={state} />
        </SiteToolPane>
        <SiteToolPane title={m['site.tools.webhookSignatureChecker.answerPane']()}>
          <WebhookSignatureCheckerAnswer state={state} />
        </SiteToolPane>
      </SiteToolPanes>
      {state.test ? <WebhookSignatureCheckerTest state={state} test={state.test} /> : null}
    </>
  )
}
