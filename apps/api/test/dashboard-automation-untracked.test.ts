import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_AUTOMATION_SETTINGS } from '#api/constants/dashboard-automations'
import { fillPath } from '#api/constants/paths'
import { untrackedProblems } from '#api/lib/dashboard/automation-untracked'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import type { DashboardAutomationDefinition, DashboardAutomationProblem, DashboardAutomationStep } from '#api/types/interfaces/dashboard-automations'
import { amazonWorld } from '#api-test/amazon-ses-world'
import { cloudflareWorld, STORES, SUB } from '#api-test/cloudflare-world'

const NAME = 'Cloudflare Email'
const TOLD = `${NAME} counts no opens and no clicks, so this server never learns of one.`
const warning = (step: string | null, field: string): DashboardAutomationProblem => ({ code: 'invalid', step, field, message: TOLD, blocking: false })
const welcome = (from: string) => ({ id: 'welcome', kind: 'send_email', from, subject: 'Hello', html: '<p>Hello</p>' })
const flow = (
  steps: Record<string, unknown>[],
  trigger: DashboardAutomationDefinition['trigger'] = { kind: 'event', event: 'person.joined' },
  exitOn: string[] = [],
): DashboardAutomationDefinition => ({
  trigger,
  settings: { ...DASHBOARD_AUTOMATION_SETTINGS, exitOn },
  steps: steps as unknown as DashboardAutomationStep[],
})
const problemsOf = (...given: Parameters<typeof flow>) => untrackedProblems(flow(...given), NAME)

describe('an open or a click an automation waits for', () => {
  test('is found in the trigger, the events that end a run and every kind of step', () => {
    const opened = { kind: 'email', step: 'welcome', status: 'opened' }
    const clicked = { kind: 'event', event: 'email.clicked' }
    expect(problemsOf([], { kind: 'event', event: 'email.opened' })).toEqual([warning(null, 'trigger.event')])
    expect(problemsOf([], undefined, ['order.paid', 'email.clicked'])).toEqual([warning(null, 'settings.exitOn')])
    expect(
      problemsOf([
        { id: 'wait', kind: 'wait_for_event', event: 'email.opened', amount: 2, unit: 'days' },
        { id: 'asks', kind: 'condition', conditions: [opened] },
        { id: 'group', kind: 'condition', conditions: [{ kind: 'group', match: 'any', conditions: [{ kind: 'subscribed' }, clicked] }] },
        { id: 'ways', kind: 'branch', branches: [{ name: 'All', conditions: [{ kind: 'subscribed' }] }, { name: 'Clicked', conditions: [{ ...opened, status: 'clicked' }] }] },
      ]),
    ).toEqual([warning('wait', 'event'), warning('asks', 'conditions'), warning('group', 'conditions'), warning('ways', 'branches')])
  })

  test('is none where only what a service does tell is asked for, or where opens are counted', () => {
    const told = [
      { id: 'wait', kind: 'wait_for_event', event: 'email.delivered' },
      { id: 'asks', kind: 'condition', conditions: [{ kind: 'email', step: 'welcome', status: 'bounced' }, { kind: 'event', event: 'order.paid' }] },
    ]
    expect(problemsOf(told, { kind: 'event', event: 'email.bounced' }, ['email.complained'])).toEqual([])
    expect(untrackedProblems(flow([{ id: 'wait', kind: 'wait_for_event', event: 'email.opened' }]), null)).toEqual([])
  })

  test('is nothing to warn of where no service is connected', () => {
    expect(dashboardPorts().untracked).toBeNull()
  })
})

describe.each(Object.keys(STORES))('an automation on a server that counts no opens, on the %s store', (kind) => {
  const waiting = (from: string) => ({
    name: 'Welcome series',
    trigger: { kind: 'event', event: 'person.joined' },
    settings: { respectUnsubscribes: false },
    steps: [
      welcome(from),
      { id: 'wait', kind: 'wait_for_event', event: 'email.opened', amount: 2, unit: 'days', yes: 'asks' },
      { id: 'asks', kind: 'condition', conditions: [{ kind: 'email', step: 'welcome', status: 'opened' }] },
    ],
  })

  test('says so at the steps that wait for one, and can still be published', async () => {
    const { call, domainAdded } = cloudflareWorld(kind)
    await domainAdded(SUB)
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, waiting(`Acme <hello@${SUB}>`))
    const told = [warning('wait', 'event'), warning('asks', 'conditions')]
    expect(made.body.problems).toEqual(told)
    const at = { id: made.body.id as string }
    const live = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, at))
    expect({ status: live.status, state: live.body.status, problems: live.body.problems }).toEqual({ status: 200, state: 'active', problems: told })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, at))).body.problems).toEqual(told)
    const freed = await call('PATCH', fillPath(API_PATHS.DASHBOARD_AUTOMATION, at), { steps: [welcome(`hello@${SUB}`)] })
    expect(freed.body.problems).toEqual([])
  })

  test('has no such warning on Amazon SES, which counts both', async () => {
    const { call, ready } = amazonWorld(kind)
    await ready()
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, waiting('hello@send.acme.test'))
    expect({ status: made.status, problems: made.body.problems }).toEqual({ status: 200, problems: [] })
  })
})
