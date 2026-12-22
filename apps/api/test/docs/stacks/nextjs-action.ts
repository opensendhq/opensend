'use server'

import { OpenSend, OpenSendError } from '@open-send/sdk'

export async function askQuestion(_: string, form: FormData) {
  const opensend = new OpenSend()

  try {
    await opensend.emails.send({
      from: 'Acme <hello@mail.example.com>',
      to: 'support@example.com',
      replyTo: String(form.get('email')),
      subject: 'A question from the site',
      text: String(form.get('question')),
    })
  } catch (error) {
    if (error instanceof OpenSendError) return error.message
    throw error
  }

  return 'Thanks. We will write back.'
}
