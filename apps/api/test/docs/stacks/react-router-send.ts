import { OpenSend } from '@open-send/sdk'

export async function action() {
  const opensend = new OpenSend()

  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return Response.json({ id: email.id, status: email.status })
}
