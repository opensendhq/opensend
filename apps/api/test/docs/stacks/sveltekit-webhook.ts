import { WEBHOOK_SECRET } from '$app/env/private'
import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/sdk'
import { text, type RequestHandler } from '@sveltejs/kit'

export const POST: RequestHandler = async ({ request }) => {
  try {
    const event = await verifyWebhook({
      payload: await request.text(),
      signature: request.headers.get(OPENSEND_SIGNATURE_HEADER),
      secret: WEBHOOK_SECRET,
    })
    if (event.type === 'email.bounced') {
      console.log(event.data.emailId, event.data.detail)
    }
    return text('ok')
  } catch (error) {
    if (error instanceof OpenSendError) return text(error.message, { status: 400 })
    throw error
  }
}
