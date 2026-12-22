import type { Config } from '@netlify/functions'
import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/sdk'

export default async (request: Request) => {
  try {
    const event = await verifyWebhook({
      payload: await request.text(),
      signature: request.headers.get(OPENSEND_SIGNATURE_HEADER),
      secret: process.env.WEBHOOK_SECRET ?? '',
    })
    if (event.type === 'email.bounced') {
      console.log(event.data.emailId, event.data.detail)
    }
    return new Response('ok')
  } catch (error) {
    if (error instanceof OpenSendError) return new Response(error.message, { status: 400 })
    throw error
  }
}

export const config: Config = {
  path: '/api/webhooks/email',
  method: 'POST',
}
