import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  verifyWebhook,
} from '@open-send/sdk'

const opensend = new OpenSend()

Bun.serve({
  routes: {
    '/api/send': {
      POST: async () => {
        const email = await opensend.emails.send({
          from: 'Acme <hello@mail.example.com>',
          to: 'ada@example.com',
          subject: 'Your receipt for November',
          html: '<p>Thanks for your order.</p>',
        })
        return Response.json({ id: email.id, status: email.status })
      },
    },
    '/api/webhooks/email': {
      POST: async (request) => {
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
      },
    },
  },
})
