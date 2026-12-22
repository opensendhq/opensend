import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/sdk'

export const handler = async (request) => {
  const body = request.body ?? ''

  try {
    const event = await verifyWebhook({
      payload: request.isBase64Encoded ? Buffer.from(body, 'base64').toString('utf8') : body,
      signature: request.headers[OPENSEND_SIGNATURE_HEADER],
      secret: process.env.WEBHOOK_SECRET ?? '',
    })
    if (event.type === 'email.bounced') {
      console.log(event.data.emailId, event.data.detail)
    }
    return { statusCode: 200, body: 'ok' }
  } catch (error) {
    if (error instanceof OpenSendError) return { statusCode: 400, body: error.message }
    throw error
  }
}
