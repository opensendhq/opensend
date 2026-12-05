import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/opensend'

export default {
  async fetch(request: Request): Promise<Response> {
    const payload = await request.text()
    try {
      const event = await verifyWebhook({
        payload,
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
  },
}
