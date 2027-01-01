import { SiteToolCode } from '@/components/site/site-tool-code'
import { SiteToolWide } from '@/components/site/site-tool-wide'
import { WEBHOOK_BODY_FILE, WEBHOOK_BODY_IN_COMMAND } from '@/constants/webhook-signature'
import { webhookTestCommand } from '@/lib/webhook-test'
import type { WebhookCheckerTestProps } from '@/types/interfaces/site-tool-webhook-signature-checker'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useId } from 'react'

export function WebhookSignatureCheckerTest({ state, test }: WebhookCheckerTestProps) {
  const id = useId()
  const usual = m['site.tools.webhookSignatureChecker.testAddressPlaceholder']()

  return (
    <SiteToolWide
      title={m['site.tools.webhookSignatureChecker.testTitle']()}
      line={
        test.body.length > WEBHOOK_BODY_IN_COMMAND
          ? m['site.tools.webhookSignatureChecker.testFile']({ file: WEBHOOK_BODY_FILE })
          : m['site.tools.webhookSignatureChecker.testLine']()
      }
      actions={
        <Button type="button" variant="outline" size="sm" onClick={state.signAgain}>
          {m['site.tools.webhookSignatureChecker.testAgain']()}
        </Button>
      }
    >
      <Field
        label={m['site.tools.webhookSignatureChecker.testAddress']()}
        htmlFor={id}
        collapseError
        className="max-w-xl"
      >
        <Input
          id={id}
          value={state.address}
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={usual}
          onChange={(event) => state.setAddress(event.target.value)}
          className="font-code"
        />
      </Field>
      <SiteToolCode
        name={m['site.tools.webhookSignatureChecker.testName']()}
        code={webhookTestCommand(test, state.address.trim() || usual)}
        language={CODE_LANGUAGES.BASH}
      />
    </SiteToolWide>
  )
}
