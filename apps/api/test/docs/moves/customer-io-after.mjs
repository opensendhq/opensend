import { OpenSend } from '@open-send/sdk'

const opensend = new OpenSend()

await opensend.contacts.create({
  email: 'ada@example.com',
  firstName: 'Ada',
  properties: { plan: 'pro' },
})

await opensend.events.send({
  name: 'order_paid',
  email: 'ada@example.com',
  data: { total: 42 },
})

const { id } = await opensend.emails.send({
  from: 'Acme <billing@mail.example.com>',
  to: 'ada@example.com',
  template: { id: 'receipt', variables: { name: 'Ada', order: '1042' } },
})

console.log(id)
