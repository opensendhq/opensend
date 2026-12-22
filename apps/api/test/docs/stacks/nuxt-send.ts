import { OpenSend } from '@open-send/sdk'
import { defineHandler, useRuntimeConfig } from 'nuxt/server'

export default defineHandler(async () => {
  const { opensendApiKey } = useRuntimeConfig()
  const opensend = new OpenSend(opensendApiKey)

  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return { id: email.id, status: email.status }
})
