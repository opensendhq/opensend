import { CustomerIO } from 'customerio-node'

const customerIo = new CustomerIO({ apiKey: process.env.CUSTOMER_IO_API_KEY })

await customerIo.identify('user_42', {
  email: 'ada@example.com',
  first_name: 'Ada',
  plan: 'pro',
})

await customerIo.track('user_42', { name: 'order_paid', data: { total: 42 } })

const { delivery_id } = await customerIo.sendEmail({
  to: 'ada@example.com',
  identifiers: { id: 'user_42' },
  transactional_message_id: 'receipt',
  message_data: { name: 'Ada', order: '1042' },
})

console.log(delivery_id)
