import { OpenSend } from '@open-send/sdk'

const opensend = new OpenSend()

export async function trialEnding(audienceId: string) {
  const flow = await opensend.automations.create({
    name: 'Trial ending',
    trigger: {
      kind: 'date',
      audienceId,
      property: 'trial_ends_at',
      offsetDays: -3,
      time: '09:00',
    },
    steps: [
      {
        id: 'notice',
        kind: 'send_email',
        from: 'Acme <hello@mail.example.com>',
        subject: 'Your trial ends in three days',
        text: 'Choose a plan to keep your workspace.',
      },
    ],
    settings: { respectUnsubscribes: false },
  })
  await opensend.automations.publish(flow.id)
  return flow.id
}
