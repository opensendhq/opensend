import FormData from 'form-data'
import Mailgun from 'mailgun.js'

const mailgun = new Mailgun(FormData).client({
  username: 'api',
  key: process.env.MAILGUN_API_KEY,
})

const { id } = await mailgun.messages.create('mail.example.com', {
  from: 'Acme <billing@mail.example.com>',
  to: ['Ada Lovelace <ada@example.com>'],
  subject: 'Your receipt for November',
  html: '<p>Thanks for your order.</p>',
  'h:Reply-To': 'support@example.com',
  'o:tag': ['receipt'],
  'v:order': '1042',
})

console.log(id)
