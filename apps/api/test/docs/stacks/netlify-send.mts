import type { Config } from '@netlify/functions'
import { OpenSend } from '@open-send/sdk'

const opensend = new OpenSend()

export default async () => {
  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return Response.json({ id: email.id, status: email.status })
}

export const config: Config = {
  path: '/api/send',
  method: 'POST',
}
