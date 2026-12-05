import { OpenSend } from '@open-send/opensend'

const opensend = new OpenSend()

const list = await opensend.emails.list({ status: 'bounced', limit: 20 })

const email = await opensend.emails.get('em_02')

const moved = await opensend.emails.update('em_09', { scheduledAt: '2026-12-05T09:00:00Z' })

const stopper = new AbortController()
const sent = await opensend.emails.send(
  {
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    text: 'Thanks for your order.',
  },
  { idempotencyKey: 'receipt-2026-11-ada', signal: stopper.signal },
)

console.log(list.total, email.status, moved.scheduledAt, sent.id)
