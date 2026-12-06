import { OpenSend } from '@open-send/opensend'

export const madeFromAKey = (key: string): OpenSend => new OpenSend(key)

export const sdkCallShapes = async (opensend: OpenSend, signal: AbortSignal) => {
  await opensend.emails.get('em_1', { signal })
  await opensend.runs.get('run_1', { automationId: 'aut_1' })
  // @ts-expect-error
  await opensend.runs.get('run_1')
  await opensend.emails.send(
    { from: 'you@example.com', to: 'them@example.com', subject: 'Hello', text: 'Hi' },
    { idempotencyKey: 'order-1042' },
  )
  // @ts-expect-error
  await opensend.contacts.create({ email: 'them@example.com' }, { idempotencyKey: 'contact-1' })
  await opensend.contacts.create({ email: 'them@example.com' }, { signal })
}
