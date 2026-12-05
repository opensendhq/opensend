import { OpenSend } from '@open-send/opensend'

export const opensend = new OpenSend(process.env.OPENSEND_API_KEY, {
  baseUrl: 'http://localhost:2222',
  timeoutMs: 10_000,
})
