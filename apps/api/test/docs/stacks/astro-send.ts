import { getSecret } from 'astro:env/server'
import { OpenSend } from '@open-send/sdk'
import type { APIRoute } from 'astro'

export const prerender = false

export const POST: APIRoute = async () => {
  const opensend = new OpenSend(getSecret('OPENSEND_API_KEY'))

  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return Response.json({ id: email.id, status: email.status })
}
