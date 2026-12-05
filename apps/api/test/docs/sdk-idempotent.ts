import { OpenSend } from '@open-send/opensend'

const opensend = new OpenSend()

const receipt = {
  from: 'Acme <hello@mail.example.com>',
  to: 'ada@example.com',
  subject: 'Your receipt for November',
  html: '<p>Thanks for your order.</p>',
}

const first = await opensend.emails.send(receipt, { idempotencyKey: 'receipt-2026-11-ada' })
const again = await opensend.emails.send(receipt, { idempotencyKey: 'receipt-2026-11-ada' })

console.log(first.id === again.id)
