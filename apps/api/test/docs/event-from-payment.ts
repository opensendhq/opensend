import { OpenSend } from '@open-send/opensend'

const opensend = new OpenSend()

export async function paymentFailed(noticeId: string, email: string, payUrl: string) {
  const receipt = await opensend.events.send(
    { name: 'payment.failed', email, data: { pay_url: payUrl } },
    { idempotencyKey: noticeId },
  )
  console.log(receipt.started)
}
