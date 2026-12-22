import { createServer } from 'node:http'
import { text } from 'node:stream/consumers'
import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/sdk'

const server = createServer(async (request, response) => {
  try {
    const event = await verifyWebhook({
      payload: await text(request),
      signature: request.headers[OPENSEND_SIGNATURE_HEADER],
      secret: process.env.WEBHOOK_SECRET ?? '',
    })
    if (event.type === 'email.bounced') {
      console.log(event.data.emailId, event.data.detail)
    }
    response.end('ok')
  } catch (error) {
    response.statusCode = error instanceof OpenSendError ? 400 : 500
    response.end(error instanceof OpenSendError ? error.message : 'error')
  }
})

server.listen(Number(process.env.PORT ?? 3000))
