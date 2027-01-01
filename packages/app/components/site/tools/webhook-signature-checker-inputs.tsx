import { SiteToolExamples } from '@/components/site/site-tool-examples'
import { WebhookSignatureCheckerField } from '@/components/site/tools/webhook-signature-checker-field'
import {
  SITE_TOOL_WEBHOOK_EXAMPLES,
  WEBHOOK_BODY_EXAMPLE,
  WEBHOOK_BODY_ROWS,
  WEBHOOK_FORMAT_AUTOS,
  WEBHOOK_FORMAT_CHOICES,
  WEBHOOK_HEADER_ROWS,
  WEBHOOK_SECRET_EXAMPLE,
  webhookFormatOptions,
} from '@/constants/site-tool-webhook-signature-checker'
import { webhookNameOf } from '@/lib/webhook-findings'
import type { WebhookCheckerPartProps } from '@/types/interfaces/site-tool-webhook-signature-checker'
import { m } from '@repo/messages/paraglide/messages'
import { Field } from '@repo/ui/components/field'
import { PasswordInput } from '@repo/ui/components/password-input'
import { SearchSelect } from '@repo/ui/components/search-select'
import { useId } from 'react'

export function WebhookSignatureCheckerInputs({ state }: WebhookCheckerPartProps) {
  const formatId = useId()
  const secretId = useId()
  const { asked, answer, choose, texts, setText } = state
  const found = asked === WEBHOOK_FORMAT_AUTOS.AUTO ? answer.format : null

  return (
    <div className="grid grid-cols-1 gap-5">
      <Field
        label={m['site.tools.webhookSignatureChecker.format']()}
        hint={
          found ? (
            <span className="text-muted-foreground text-xs">
              {m['site.tools.webhookSignatureChecker.formatHint']({ name: webhookNameOf(found) })}
            </span>
          ) : undefined
        }
        htmlFor={formatId}
        collapseError
      >
        <SearchSelect
          id={formatId}
          value={asked}
          options={webhookFormatOptions()}
          onChange={(value) => {
            const choice = WEBHOOK_FORMAT_CHOICES.find((entry) => entry === value)
            if (choice) choose(choice)
          }}
          placeholder={m['site.tools.webhookSignatureChecker.formatPlaceholder']()}
          ariaLabel={m['site.tools.webhookSignatureChecker.format']()}
          className="w-full"
        />
      </Field>
      <WebhookSignatureCheckerField
        state={state}
        field="headers"
        label={m['site.tools.webhookSignatureChecker.headers']()}
        hint={m['site.tools.webhookSignatureChecker.headersHint']()}
        placeholder={m['site.tools.webhookSignatureChecker.headersPlaceholder']()}
        rows={WEBHOOK_HEADER_ROWS}
      />
      <WebhookSignatureCheckerField
        state={state}
        field="body"
        label={m['site.tools.webhookSignatureChecker.body']()}
        hint={m['site.tools.webhookSignatureChecker.bodyHint']()}
        placeholder={WEBHOOK_BODY_EXAMPLE}
        rows={WEBHOOK_BODY_ROWS}
      />
      <Field
        label={m['site.tools.webhookSignatureChecker.secret']()}
        htmlFor={secretId}
        collapseError
      >
        <PasswordInput
          id={secretId}
          value={texts.secret}
          autoComplete="off"
          spellCheck={false}
          placeholder={WEBHOOK_SECRET_EXAMPLE}
          onChange={(event) => setText('secret', event.target.value)}
        />
      </Field>
      <WebhookSignatureCheckerField
        state={state}
        field="own"
        label={m['site.tools.webhookSignatureChecker.own']()}
        hint={m['site.tools.webhookSignatureChecker.ownHint']()}
        placeholder={m['site.tools.webhookSignatureChecker.ownPlaceholder']()}
        rows={1}
      />
      <SiteToolExamples
        items={SITE_TOOL_WEBHOOK_EXAMPLES.map(({ id, label }) => ({ id, label: label() }))}
        onPick={state.pickExample}
      />
    </div>
  )
}
