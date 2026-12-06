import { OpenSend } from '@open-send/sdk'

export const opensend = new OpenSend(process.env.OPENSEND_API_KEY, {
  baseUrl: 'http://localhost:2222',
  timeoutMs: 10_000,
})
