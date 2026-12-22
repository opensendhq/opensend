import { OpenSend } from '@open-send/sdk'

const opensend = new OpenSend()

export const handler = async () => {
  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return { id: email.id, status: email.status }
}
