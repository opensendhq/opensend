import { OpenSend } from '@open-send/opensend'

const opensend = new OpenSend()

export async function welcomeByPlan(from: string) {
  const flow = await opensend.automations.create({
    name: 'Welcome by plan',
    trigger: { kind: 'event', event: 'plan.chosen' },
    steps: [
      {
        id: 'plan',
        kind: 'branch',
        branches: [
          {
            name: 'Pro',
            conditions: [{ kind: 'data', field: 'plan', operator: 'equals', value: 'pro' }],
            to: 'pro',
          },
          {
            name: 'Team',
            conditions: [{ kind: 'data', field: 'plan', operator: 'equals', value: 'team' }],
            to: 'team',
          },
        ],
        no: 'free',
      },
      { id: 'pro', kind: 'send_email', from, subject: 'Welcome to Pro', text: 'Pro is on.', next: null },
      { id: 'team', kind: 'send_email', from, subject: 'Welcome to Team', text: 'Your team has its space.', next: null },
      { id: 'free', kind: 'send_email', from, subject: 'Welcome', text: 'You are on the free plan.', next: null },
    ],
  })
  await opensend.automations.publish(flow.id)
  console.log(flow.steps.length)
  return flow.id
}
