import { WEBHOOK_SECRET_TEXT } from '@/constants/site-tool-webhook-signature-checker'
import { WEBHOOK_BLANK, WEBHOOK_SECRET_PREFIX } from '@/constants/webhook-signature'
import { base64Of, bytesOfText } from '@/lib/site-tool-bytes'
import { webhookMac, webhookSignedText, webhookSpelled } from '@/lib/webhook-signature'
import { webhookTestOf } from '@/lib/webhook-test'
import type { SiteToolWebhookExample } from '@/types/interfaces/site-tool-webhook-signature-checker'
import type { WebhookFormat, WebhookTest, WebhookTexts } from '@/types/interfaces/webhook-signature'

const exampleSecret = (): string =>
  `${WEBHOOK_SECRET_PREFIX}${base64Of(bytesOfText(WEBHOOK_SECRET_TEXT))}`

const madeWithText = async (
  format: WebhookFormat,
  { headers, body }: WebhookTest,
  secret: string,
  textFormat: WebhookFormat,
): Promise<string> => {
  const valueOf = (name: string): string =>
    headers.find((header) => header.name === name)?.value ?? ''
  const text = webhookSignedText(format.text, {
    id: valueOf(format.message),
    time: valueOf(format.time),
    token: '',
    body,
  })
  return webhookSpelled(format, await webhookMac(textFormat, secret, text))
}

export const webhookExampleOf = async (
  { format, event, indent, wrongKey }: SiteToolWebhookExample,
  textFormat: WebhookFormat,
  now: number,
  random: string,
): Promise<WebhookTexts> => {
  const secret = exampleSecret()
  const made = await webhookTestOf({
    format,
    secret,
    body: JSON.stringify(event, null, indent),
    now,
    random,
  })
  if (!made) return WEBHOOK_BLANK
  return {
    headers: made.headers.map(({ name, value }) => `${name}: ${value}`).join('\n'),
    body: JSON.stringify(event),
    secret,
    own: wrongKey ? await madeWithText(format, made, secret, textFormat) : '',
  }
}
