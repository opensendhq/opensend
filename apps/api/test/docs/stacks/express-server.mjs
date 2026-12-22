import express from 'express'
import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  verifyWebhook,
} from '@open-send/sdk'

const app = express()
const opensend = new OpenSend()

app.post(
  '/api/webhooks/email',
  express.raw({ type: 'application/json' }),
  async (request, response) => {
    try {
      const event = await verifyWebhook({
        payload: request.body.toString('utf8'),
        signature: request.get(OPENSEND_SIGNATURE_HEADER),
        secret: process.env.WEBHOOK_SECRET ?? '',
      })
      if (event.type === 'email.bounced') {
        console.log(event.data.emailId, event.data.detail)
      }
      response.send('ok')
    } catch (error) {
      if (!(error instanceof OpenSendError)) throw error
      response.status(400).send(error.message)
    }
  },
)

app.use(express.json())

app.post('/api/send', async (request, response) => {
  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })
  response.json({ id: email.id, status: email.status })
})

app.listen(Number(process.env.PORT ?? 3000))
