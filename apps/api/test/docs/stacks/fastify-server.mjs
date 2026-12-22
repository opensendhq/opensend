import Fastify from 'fastify'
import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  verifyWebhook,
} from '@open-send/sdk'

const app = Fastify({ logger: true })
const opensend = new OpenSend()

app.post('/api/send', async () => {
  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })
  return { id: email.id, status: email.status }
})

app.register(async (hooks) => {
  hooks.removeContentTypeParser('application/json')
  hooks.addContentTypeParser('application/json', { parseAs: 'string' }, async (_, body) => body)

  hooks.post('/api/webhooks/email', async (request, reply) => {
    try {
      const event = await verifyWebhook({
        payload: request.body,
        signature: request.headers[OPENSEND_SIGNATURE_HEADER],
        secret: process.env.WEBHOOK_SECRET ?? '',
      })
      if (event.type === 'email.bounced') {
        request.log.info(event.data)
      }
      return 'ok'
    } catch (error) {
      if (!(error instanceof OpenSendError)) throw error
      return reply.code(400).send(error.message)
    }
  })
})

await app.listen({ port: Number(process.env.PORT ?? 3000) })
