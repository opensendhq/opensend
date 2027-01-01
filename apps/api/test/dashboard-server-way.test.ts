import { describe, expect, test } from 'bun:test'
import { resolve } from 'node:path'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')
const TIMEOUT_MS = 30_000

const SCRIPT = `
import {
  dashboardListsAtRisk,
  dashboardListsDropped,
  dashboardServerKeyUnread,
  dashboardServerWayOf,
  dashboardUntrackedBy,
} from '@/lib/dashboard-server-way'
import { domainEventOf, domainReasonOf } from '@/lib/dashboard-domain-rows'
import { inboxesNeverArrive, inboxReceivingSetUp } from '@/lib/dashboard-inbox-address'

const wayOf = (running, amazonSesRegion = null) => dashboardServerWayOf({ running, amazonSesRegion })
const only = { name: 'acme.test', receives: false, sendsOnly: true, turnsOn: false }
const listed = { name: 'in.acme.test', receives: false, sendsOnly: false, turnsOn: false }
const never = (domains, ...way) => inboxesNeverArrive(domains, wayOf(...way))
const checked = [{ title: 'Checked', detail: 'identity PENDING, DKIM PENDING' }]
const amazon = (domains) => ({ running: 'ses', amazonSesRegion: 'eu-west-1', domains })
const unread = (way, running, kept = {}) => dashboardServerKeyUnread({ way, running, key: false, cloudflareToken: false, ...kept })
const untracked = (running, tracking) => dashboardUntrackedBy({ running, tracking, amazonSesRegion: null })
const toneOf = (title, status) => domainEventOf({ id: 'evt', title, status, detail: '', at: '2026-12-31T10:00:00.000Z' }).tone

console.log(
  JSON.stringify({
    unread: dashboardServerWayOf(undefined),
    ours: [wayOf(null), wayOf('platform'), wayOf('engine')],
    receives: {
      openemail: wayOf('openemail').receives,
      cloudflare: wayOf('cloudflare').receives,
      ses: wayOf('ses', 'eu-west-1').receives,
      sesUnsaid: wayOf('ses').receives,
      sesElsewhere: wayOf('ses', 'eu-central-2').receives,
    },
    blocked: {
      platform: never([only], 'platform'),
      openemail: never([only, only], 'openemail'),
      openemailReceives: never([only, listed], 'openemail'),
      openemailEmpty: never([], 'openemail'),
      cloudflare: never([only], 'cloudflare'),
      ses: never([only], 'ses', 'eu-west-1'),
      sesElsewhere: never([only], 'ses', 'eu-central-2'),
    },
    receivingSetUp: {
      recordsListedAhead: inboxReceivingSetUp(wayOf('cloudflare'), { state: 'unmanaged' }),
      turnedOn: inboxReceivingSetUp(wayOf('cloudflare'), { state: 'ready' }),
      notRead: inboxReceivingSetUp(wayOf('cloudflare'), undefined),
      addsThemYourself: inboxReceivingSetUp(wayOf('ses', 'eu-west-1'), { state: null }),
      cloud: inboxReceivingSetUp(null, { state: 'ready' }),
    },
    reasons: ['platform', 'engine', 'openemail', 'cloudflare', 'ses'].filter(
      (running) => domainReasonOf(wayOf(running), checked) !== '',
    ),
    tones: {
      refused: toneOf('The check was refused', 'verified'),
      verified: toneOf('Verified', 'verified'),
      failed: toneOf('Checked', 'failed'),
      pending: toneOf('Checked', 'pending'),
    },
    listsDropped: {
      otherWay: dashboardListsDropped(amazon(0), 'engine', 'eu-west-1'),
      otherRegion: dashboardListsDropped(amazon(0), 'ses', 'us-east-1'),
      sameRegion: dashboardListsDropped(amazon(0), 'ses', 'eu-west-1'),
      withDomains: dashboardListsDropped(amazon(3), 'ses', 'us-east-1'),
      fromElsewhere: dashboardListsDropped({ running: 'openemail', amazonSesRegion: null, domains: 0 }, 'ses', 'us-east-1'),
    },
    listsAtRisk: {
      newKey: dashboardListsAtRisk(amazon(0), 'ses', 'AKIAOTHER'),
      noKey: dashboardListsAtRisk(amazon(0), 'ses', ' '),
      withDomains: dashboardListsAtRisk(amazon(2), 'ses', 'AKIAOTHER'),
      otherWay: dashboardListsAtRisk(amazon(0), 'engine', 'AKIAOTHER'),
      fromElsewhere: dashboardListsAtRisk({ running: 'cloudflare', domains: 0 }, 'ses', 'AKIAOTHER'),
    },
    untracked: {
      notRead: dashboardUntrackedBy(undefined),
      countsHere: [untracked('openemail', true), untracked('cloudflare', true), untracked('ses', true), untracked('engine', true)],
      nobodyCan: [untracked('openemail', false), untracked('cloudflare', false)],
      cannotSend: untracked(null, false),
    },
    unreadKey: {
      none: dashboardServerKeyUnread(undefined),
      nothingChosen: unread(null, null),
      runs: unread('cloudflare', 'cloudflare', { cloudflareToken: true }),
      sendsNothing: unread('cloudflare', null, { cloudflareToken: true }),
      sendsAnotherWay: unread('cloudflare', 'openemail', { cloudflareToken: true }),
      noKeyKept: unread('cloudflare', null),
      engine: unread('engine', null),
    },
  }),
)
process.exit(0)
`

describe('what the screens know of the way a server sends', () => {
  test(
    'is what the service can do, what it says in words for people, what a change would or may delete, and a key that cannot be read',
    () => {
      const run = Bun.spawnSync(['bun', '-e', SCRIPT], { cwd: PRODUCT_CODE, stderr: 'pipe' })
      if (run.exitCode !== 0) throw new Error(run.stderr.toString())
      expect(JSON.parse(run.stdout.toString())).toEqual({
        unread: null,
        ours: [null, null, null],
        receives: {
          openemail: true,
          cloudflare: true,
          ses: true,
          sesUnsaid: true,
          sesElsewhere: false,
        },
        blocked: {
          platform: false,
          openemail: false,
          openemailReceives: false,
          openemailEmpty: false,
          cloudflare: false,
          ses: false,
          sesElsewhere: true,
        },
        receivingSetUp: {
          recordsListedAhead: false,
          turnedOn: true,
          notRead: null,
          addsThemYourself: null,
          cloud: null,
        },
        reasons: ['openemail', 'cloudflare', 'ses'],
        tones: { refused: 'warning', verified: 'success', failed: 'danger', pending: 'neutral' },
        listsDropped: {
          otherWay: true,
          otherRegion: true,
          sameRegion: false,
          withDomains: false,
          fromElsewhere: false,
        },
        listsAtRisk: {
          newKey: true,
          noKey: false,
          withDomains: false,
          otherWay: false,
          fromElsewhere: false,
        },
        untracked: {
          notRead: null,
          countsHere: [null, null, null, null],
          nobodyCan: ['OpenEmail', 'Cloudflare Email'],
          cannotSend: null,
        },
        unreadKey: {
          none: false,
          nothingChosen: false,
          runs: false,
          sendsNothing: true,
          sendsAnotherWay: true,
          noKeyKept: false,
          engine: false,
        },
      })
    },
    TIMEOUT_MS,
  )
})
