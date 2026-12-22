import { OpenSend } from '@open-send/sdk'
import { env, internalAction } from './_generated/server'

export const sendReceipt = internalAction({
  args: {},
  handler: async () => {
    const opensend = new OpenSend(env.OPENSEND_API_KEY)

    const email = await opensend.emails.send({
      from: 'Acme <hello@mail.example.com>',
      to: 'ada@example.com',
      subject: 'Your receipt for November',
      html: '<p>Thanks for your order.</p>',
    })

    return { id: email.id, status: email.status }
  },
})
