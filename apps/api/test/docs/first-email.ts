import { OpenSend } from '@open-send/opensend'

const opensend = new OpenSend()

const email = await opensend.emails.send({
  from: 'Acme <hello@mail.example.com>',
  to: 'ada@example.com',
  subject: 'Your receipt for November',
  html: '<p>Thanks for your order.</p>',
})

console.log(email.id, email.status)
