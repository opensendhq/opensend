import sendgrid from '@sendgrid/mail'

sendgrid.setApiKey(process.env.SENDGRID_API_KEY)

const [answer] = await sendgrid.send({
  from: { name: 'Acme', email: 'billing@mail.example.com' },
  to: { name: 'Ada Lovelace', email: 'ada@example.com' },
  replyTo: 'support@example.com',
  subject: 'Your receipt for November',
  html: '<p>Thanks for your order.</p>',
  categories: ['receipt'],
  customArgs: { order: '1042' },
})

console.log(answer.headers['x-message-id'])
