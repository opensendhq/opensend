import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/sdk'
import { createError, defineHandler, useRuntimeConfig } from 'nuxt/server'

export default defineHandler(async ({ req }) => {
  const { webhookSecret } = useRuntimeConfig()

  try {
    const event = await verifyWebhook({
      payload: await req.text(),
      signature: req.headers.get(OPENSEND_SIGNATURE_HEADER),
      secret: webhookSecret,
    })
    if (event.type === 'email.bounced') {
      console.log(event.data.emailId, event.data.detail)
    }
    return 'ok'
  } catch (error) {
    if (error instanceof OpenSendError) {
      throw createError({ status: 400, statusText: error.message })
    }
    throw error
  }
})
