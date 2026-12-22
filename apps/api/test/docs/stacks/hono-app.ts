import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  verifyWebhook,
} from '@open-send/sdk'
import { Hono } from 'hono'
import { env } from 'hono/adapter'

interface Keys extends Record<string, string> {
  OPENSEND_API_KEY: string
  WEBHOOK_SECRET: string
}

const app = new Hono()

app.post('/api/send', async (c) => {
  const opensend = new OpenSend(env<Keys>(c).OPENSEND_API_KEY)

  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return c.json({ id: email.id, status: email.status })
})

app.post('/api/webhooks/email', async (c) => {
  try {
    const event = await verifyWebhook({
      payload: await c.req.text(),
      signature: c.req.header(OPENSEND_SIGNATURE_HEADER),
      secret: env<Keys>(c).WEBHOOK_SECRET,
    })
    if (event.type === 'email.bounced') {
      console.log(event.data.emailId, event.data.detail)
    }
    return c.text('ok')
  } catch (error) {
    if (error instanceof OpenSendError) return c.text(error.message, 400)
    throw error
  }
})

export default app
