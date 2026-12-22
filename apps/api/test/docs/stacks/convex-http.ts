import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/sdk'
import { httpRouter } from 'convex/server'
import { env, httpAction } from './_generated/server'

const http = httpRouter()

http.route({
  path: '/webhooks/email',
  method: 'POST',
  handler: httpAction(async (_, request) => {
    try {
      const event = await verifyWebhook({
        payload: await request.text(),
        signature: request.headers.get(OPENSEND_SIGNATURE_HEADER),
        secret: env.WEBHOOK_SECRET,
      })
      if (event.type === 'email.bounced') {
        console.log(event.data.emailId, event.data.detail)
      }
      return new Response('ok')
    } catch (error) {
      if (error instanceof OpenSendError) return new Response(error.message, { status: 400 })
      throw error
    }
  }),
})

export default http
