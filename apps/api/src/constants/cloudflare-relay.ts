import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import { PRODUCT_SLUG } from '#api/constants/product-config'

export const CLOUDFLARE_RELAY_AT_HEADER: string = `x-${PRODUCT_SLUG}-relay-at`

export const CLOUDFLARE_RELAY_FACTS_HEADER: string = `x-${PRODUCT_SLUG}-relay-facts`

export const CLOUDFLARE_RELAY_DIGEST_HEADER: string = `x-${PRODUCT_SLUG}-relay-digest`

export const CLOUDFLARE_RELAY_SIGNATURE_HEADER: string = `x-${PRODUCT_SLUG}-relay-signature`

export const CLOUDFLARE_RELAY_SIGNED_JOIN: string = '\n'

export const CLOUDFLARE_RELAY_MODULE: string = 'relay.js'

export const CLOUDFLARE_RELAY_MODULE_TYPE: string = 'application/javascript+module'

export const CLOUDFLARE_RELAY_DATE: string = '2026-12-01'

export const CLOUDFLARE_RELAY_METADATA: string = 'metadata'

export const CLOUDFLARE_RELAY_URL_BINDING: string = 'SERVER_URL'

export const CLOUDFLARE_RELAY_SECRET_BINDING: string = 'SERVER_SECRET'

export const CLOUDFLARE_RELAY_VERSION_BINDING: string = 'RELAY_VERSION'

export const CLOUDFLARE_RELAY_VERSION_LENGTH: number = 32

export const CLOUDFLARE_RELAY_TEXT_KIND: string = 'plain_text'

export const CLOUDFLARE_RELAY_SECRET_KIND: string = 'secret_text'

export const CLOUDFLARE_RELAY_SCRIPT: string = `const bytesOf = (text) => new TextEncoder().encode(text)

const hexOf = (buffer) =>
  [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

const signed = async (secret, text) => {
  const key = await crypto.subtle.importKey(
    'raw',
    bytesOf(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return hexOf(await crypto.subtle.sign('HMAC', key, bytesOf(text)))
}

const posted = async (env, path, type, body, facts) => {
  const at = String(Date.now())
  const digest = hexOf(await crypto.subtle.digest('SHA-256', body))
  const answer = await fetch(env.${CLOUDFLARE_RELAY_URL_BINDING} + path, {
    method: 'POST',
    headers: {
      'content-type': type,
      '${CLOUDFLARE_RELAY_AT_HEADER}': at,
      '${CLOUDFLARE_RELAY_FACTS_HEADER}': facts,
      '${CLOUDFLARE_RELAY_DIGEST_HEADER}': digest,
      '${CLOUDFLARE_RELAY_SIGNATURE_HEADER}': await signed(
        env.${CLOUDFLARE_RELAY_SECRET_BINDING},
        [at, facts, digest].join('\\n'),
      ),
    },
    body,
    redirect: 'manual',
  })
  const told = await answer.json().catch(() => null)
  return { status: answer.status, outcome: told?.outcome ?? '', again: told?.again ?? [] }
}

const waitOf = (attempts) => Math.min(30 * 2 ** Math.min(attempts - 1, 7), 3600)

export default {
  async queue(batch, env) {
    const events = batch.messages.map((message) => message.body)
    const body = bytesOf(JSON.stringify({ events }))
    const answer = await posted(
      env,
      '${API_PATHS.DASHBOARD_HOOK_CLOUDFLARE}',
      'application/json',
      body,
      '',
    ).catch(() => null)
    for (const [index, message] of batch.messages.entries()) {
      const isTaken = answer?.status === 200 && answer.outcome !== ''
      if (isTaken && !answer.again.includes(index)) message.ack()
      else message.retry({ delaySeconds: waitOf(message.attempts) })
    }
  },
  async email(message, env) {
    const body = await new Response(message.raw).arrayBuffer()
    const facts = encodeURIComponent(JSON.stringify({ from: message.from, to: message.to }))
    const answer = await posted(
      env,
      '${API_PATHS.DASHBOARD_HOOK_CLOUDFLARE_MAIL}',
      'message/rfc822',
      body,
      facts,
    )
    if (answer.outcome === '${DASHBOARD_PLATFORM_OUTCOMES.TOO_LARGE}') {
      message.setReject('This message is too large or has too many parts for this mailbox.')
      return
    }
    if (answer.outcome === '${DASHBOARD_PLATFORM_OUTCOMES.IGNORED}') {
      message.setReject('There is no mailbox at this address.')
      return
    }
    const taken = ['${DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED}', '${DASHBOARD_PLATFORM_OUTCOMES.DUPLICATE}']
    if (!taken.includes(answer.outcome)) {
      throw new Error('The server did not take the message: ' + answer.status)
    }
  },
}
`
