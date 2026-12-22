import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  verifyWebhook,
} from '@open-send/sdk'

interface Env {
  OPENSEND_API_KEY: string
  WEBHOOK_SECRET: string
}

const send = async (env: Env): Promise<Response> => {
  const opensend = new OpenSend(env.OPENSEND_API_KEY)

  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return Response.json({ id: email.id, status: email.status })
}

const webhook = async (request: Request, env: Env): Promise<Response> => {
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
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (request.method === 'POST' && pathname === '/api/send') return send(env)
    if (request.method === 'POST' && pathname === '/api/webhooks/email') {
      return webhook(request, env)
    }
    return new Response('Not found', { status: 404 })
  },
} satisfies ExportedHandler<Env>
