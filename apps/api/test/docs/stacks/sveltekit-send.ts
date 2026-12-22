import { OPENSEND_API_KEY } from '$app/env/private'
import { OpenSend } from '@open-send/sdk'
import { json, type RequestHandler } from '@sveltejs/kit'

const opensend = new OpenSend(OPENSEND_API_KEY)

export const POST: RequestHandler = async () => {
  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return json({ id: email.id, status: email.status })
}
