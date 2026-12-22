import { OpenSend } from '@open-send/sdk'

interface Order {
  id: string
  email: string
  month: string
  total: string
}

const opensend = new OpenSend()

export async function sendReceipt(order: Order) {
  const email = await opensend.emails.send(
    {
      from: 'Acme <billing@mail.example.com>',
      to: order.email,
      template: {
        id: 'monthly-receipt',
        variables: {
          MONTH: order.month,
          PRICE: order.total,
        },
      },
    },
    { idempotencyKey: `receipt-${order.id}` },
  )
  console.log(email.id, email.status)
}
