import { OpenSend, OpenSendError } from '@open-send/opensend'

const opensend = new OpenSend()

try {
  await opensend.domains.create({ name: 'mail.example.com' })
} catch (error) {
  if (!(error instanceof OpenSendError)) throw error
  if (error.code === 'domain_taken') {
    console.log(error.message, error.status, error.requestId)
  }
}
