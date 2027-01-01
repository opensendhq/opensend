import {
  WEBHOOK_BODY_FILE,
  WEBHOOK_BODY_IN_COMMAND,
  WEBHOOK_FORMAT_IDS,
  WEBHOOK_FORM_TYPE,
  WEBHOOK_ID_LENGTH,
  WEBHOOK_ID_PREFIX,
  WEBHOOK_JSON_TYPE,
  WEBHOOK_MAILGUN_TOKEN_LENGTH,
  WEBHOOK_MS_PER_SECOND,
  WEBHOOK_SHELL_QUOTE,
  WEBHOOK_SHELL_QUOTED,
  WEBHOOK_TYPE_HEADER,
} from '@/constants/webhook-signature'
import { webhookIsJson } from '@/lib/webhook-body'
import {
  webhookHeaderValue,
  webhookMac,
  webhookSignedText,
  webhookSpelled,
} from '@/lib/webhook-signature'
import type { WebhookTest, WebhookTestInput } from '@/types/interfaces/webhook-signature'

const quoted = (text: string): string =>
  `'${text.replace(WEBHOOK_SHELL_QUOTE, WEBHOOK_SHELL_QUOTED)}'`

const signedBody = (body: string, timestamp: string, token: string, signature: string): string => {
  try {
    const parsed: unknown = JSON.parse(body)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? JSON.stringify({ ...parsed, signature: { timestamp, token, signature } })
      : ''
  } catch {
    return ''
  }
}

export const webhookTestOf = async ({
  format,
  secret,
  body,
  now,
  random,
}: WebhookTestInput): Promise<WebhookTest | null> => {
  const time = String(Math.floor(now / WEBHOOK_MS_PER_SECOND))
  const id = `${WEBHOOK_ID_PREFIX}${random.slice(0, WEBHOOK_ID_LENGTH)}`
  const token = random.slice(0, WEBHOOK_MAILGUN_TOKEN_LENGTH)
  if (format.id === WEBHOOK_FORMAT_IDS.OTHER || !body || !secret.trim()) return null
  const mac = await webhookMac(format, secret, webhookSignedText(format.text, { id, time, token, body }))
  if (!mac) return null
  const signature = webhookSpelled(format, mac)
  const type = { name: WEBHOOK_TYPE_HEADER, value: webhookIsJson(body) ? WEBHOOK_JSON_TYPE : WEBHOOK_FORM_TYPE }

  if (format.id === WEBHOOK_FORMAT_IDS.MAILGUN) {
    const whole = signedBody(body, time, token, signature)
    return whole ? { headers: [type], body: whole } : null
  }

  return {
    headers: [
      type,
      ...(format.message ? [{ name: format.message, value: id }] : []),
      ...(format.time ? [{ name: format.time, value: time }] : []),
      { name: format.signature[0] ?? '', value: webhookHeaderValue(format, signature, time) },
    ],
    body,
  }
}

export const webhookTestCommand = ({ headers, body }: WebhookTest, address: string): string => {
  const held = body.length > WEBHOOK_BODY_IN_COMMAND ? `@${WEBHOOK_BODY_FILE}` : body
  return [
    `curl ${quoted(address)}`,
    ...headers.map(({ name, value }) => `  -H ${quoted(`${name}: ${value}`)}`),
    `  --data-binary ${quoted(held)}`,
  ].join(' \\\n')
}
