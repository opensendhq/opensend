import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import {
  SMOKE_ACCESS_ATTEMPTS,
  SMOKE_ADMIN_WORKER,
  SMOKE_API_HOST,
  SMOKE_DNS_ATTEMPTS,
  SMOKE_DNS_IDS,
  SMOKE_DNS_STATES,
  SMOKE_FOREIGN_AUDIENCE,
  SMOKE_FOREIGN_TEAM,
  SMOKE_HELP,
  SMOKE_LINE_BREAK,
  SMOKE_MESSAGES,
  SMOKE_NOTHING_ATTACHED,
  SMOKE_PANEL_HOST,
  SMOKE_PREFLIGHT_ATTEMPTS,
  SMOKE_PREFLIGHT_IDS,
  SMOKE_PROBE_COUNT,
  SMOKE_PROBE_IDS,
  SMOKE_RETRIES,
  SMOKE_RETRY_MS,
  SMOKE_SAMPLE_DNS_CODES,
  SMOKE_SAMPLE_DNS_FAILURE,
  SMOKE_SAMPLE_KID,
  SMOKE_SAMPLE_LABELS,
  SMOKE_SAMPLE_OTHER_TEAM_LABEL,
  SMOKE_SAMPLE_PAGE_STATUS,
  SMOKE_SAMPLE_REDIRECT_MODE,
  SMOKE_SAMPLE_REFUSAL_BODY,
  SMOKE_SAMPLE_REFUSAL_HEADERS,
  SMOKE_SAMPLE_REFUSAL_STATUS,
  SMOKE_SAMPLE_REQUEST,
  SMOKE_SAMPLE_SIGN_IN,
  SMOKE_SAMPLE_SIGN_IN_STATUS,
  SMOKE_SAMPLE_TEAM_LABEL,
  SMOKE_SAMPLE_THROUGH_HEADERS,
  SMOKE_TARGETS,
  SMOKE_TEST_ADMIN_CONSTANTS,
  SMOKE_TEST_API_CONSTANTS,
  SMOKE_TEST_DASHBOARD_CONSTANTS,
  SMOKE_TEST_ENCODING,
  SMOKE_TEST_ENTRY,
  SMOKE_TEST_HELP_FLAG,
  SMOKE_TEST_HEX_TAG,
  SMOKE_TEST_MANIFEST,
  SMOKE_TEST_SCRIPT,
  SMOKE_TEST_SCRIPT_NAME,
  SMOKE_TEST_SOURCE_EXTENSION,
  SMOKE_TEST_UNKNOWN_FLAG,
  SMOKE_TOKEN_KIND_LIST,
  SMOKE_TOKEN_KINDS,
  SMOKE_UNSIGNED_HEADER,
  SMOKE_WORKER_HEADER,
  STAND_IN_BOTH_ANSWER,
  STAND_IN_CASES,
  STAND_IN_OFFLINE,
  STAND_IN_OPEN_FIRST_ANSWERS,
  STAND_IN_STALE_PREFLIGHTS,
} from '@/admin-smoke/constants'
import { foreignPreflightProblems, refusalProblems, signInProblems } from '@/admin-smoke/judges'
import { smokeProbes, smokeToken } from '@/admin-smoke/probes'
import { resolveWith, runProbe, runSmoke, smokeFetch, smokeSummary } from '@/admin-smoke/smoke'
import { counted, failingFirst, quietDeps, standIn, standInResolve } from '@/admin-smoke/stand-in'
import type { SmokeDeps, SmokeEntryRun, SmokeRun, StandInCalls, StandInDns } from '@/admin-smoke/types'
import { ADMIN_ACCESS_APPLICATION } from '@api/constants/admin-access'
import { PRODUCT_CONFIG } from '@api/constants/product-config'

const calls = (): StandInCalls => ({ fetches: 0, lookups: [] })

const smoke = (fetcher: SmokeDeps['fetch'], sleeps: number[], dns: StandInDns = STAND_IN_BOTH_ANSWER): Promise<SmokeRun> =>
  runSmoke(SMOKE_TARGETS, quietDeps(fetcher, standInResolve(dns, calls()), sleeps), 0)

const failingIds = (run: SmokeRun): string[] => run.checks.filter((check) => !check.ok).map((check) => check.id)

const coded = (code: string): Error => Object.assign(new Error(code), { code })

const onHost = (id: string, host: string): boolean => id === `dns: ${host}` || id.includes(` ${host}/`)

describe('the admin smoke check against a stand-in for Access and the Worker', () => {
  for (const entry of STAND_IN_CASES) {
    test(`${entry.name}: ${entry.failing.length === 0 ? 'passes' : `fails ${entry.failing.length} checks`}`, async () => {
      const run = await smoke(standIn(entry.switches), [])
      expect(failingIds(run).sort()).toEqual([...entry.failing].sort())
      expect(run.ok).toBe(entry.failing.length === 0)
      expect(run.attached).toBe(true)
    })
  }

  test('a preflight is tried again while the new version reaches every location, and gives up after a while', async () => {
    const sleeps: number[] = []
    const run = await smoke(standIn({ staleWorkerPreflights: STAND_IN_STALE_PREFLIGHTS }), sleeps)
    expect(run.checks.find((check) => check.id === SMOKE_PREFLIGHT_IDS[0])).toMatchObject({
      ok: true,
      tries: STAND_IN_STALE_PREFLIGHTS + 1,
    })
    expect(sleeps).toEqual(Array.from({ length: STAND_IN_STALE_PREFLIGHTS }, () => SMOKE_RETRY_MS))
    const never = await smoke(standIn({ workerNoRequestedWith: true }), [])
    expect(never.checks.find((check) => check.id === SMOKE_PREFLIGHT_IDS[0])).toMatchObject({
      ok: false,
      tries: SMOKE_PREFLIGHT_ATTEMPTS,
    })
  })

  test('an answer from the origin fails its check at once, although Access would answer a second try', async () => {
    const sleeps: number[] = []
    const run = await smoke(standIn({ openFirstAnswers: STAND_IN_OPEN_FIRST_ANSWERS }), sleeps)
    const behindAccess = run.checks.filter(
      (check) => !SMOKE_DNS_IDS.includes(check.id) && !check.id.includes(SMOKE_LINE_BREAK) && check.ok === false,
    )
    expect(behindAccess.length).toBeGreaterThan(0)
    for (const check of behindAccess) expect({ id: check.id, tries: check.tries }).toEqual({ id: check.id, tries: 1 })
    expect(sleeps).toEqual([])
    expect(run.ok).toBe(false)
  })

  test('a request that fails on the network is tried once more, and passes when Access answers the second try', async () => {
    const sleeps: number[] = []
    const flaky = failingFirst(standIn({}), 1)
    const run = await smoke(flaky.fetch, sleeps)
    expect(flaky.failed).toBe(SMOKE_PROBE_IDS.length)
    expect(run.checks.filter((check) => !SMOKE_DNS_IDS.includes(check.id)).map((check) => check.tries)).toEqual(
      SMOKE_PROBE_IDS.map(() => 2),
    )
    expect(sleeps).toHaveLength(SMOKE_PROBE_IDS.length)
    expect(run.ok).toBe(true)
  })

  test('a request that fails on the network, then is answered by the origin, fails its check', async () => {
    const flaky = failingFirst(standIn({ unguardedHosts: [SMOKE_TARGETS.apiOrigin] }), 1)
    const run = await smoke(flaky.fetch, [])
    expect(run.ok).toBe(false)
    expect(run.checks.filter((check) => !check.ok).every((check) => check.tries === SMOKE_ACCESS_ATTEMPTS)).toBe(true)
  })

  test('a request that never gets an answer fails its check, after every try it is allowed', async () => {
    const run = await smoke(async () => {
      throw new Error(STAND_IN_OFFLINE)
    }, [])
    const probes = run.checks.filter((check) => !SMOKE_DNS_IDS.includes(check.id))
    expect(run.ok).toBe(false)
    expect(probes.every((check) => !check.ok && check.problems[0]?.includes(STAND_IN_OFFLINE))).toBe(true)
    expect(probes.map((check) => check.tries)).toEqual(
      SMOKE_PROBE_IDS.map((id) => (SMOKE_PREFLIGHT_IDS.includes(id) ? SMOKE_PREFLIGHT_ATTEMPTS : SMOKE_ACCESS_ATTEMPTS)),
    )
  })
})

describe('the addresses, before anything is attached and after', () => {
  test('neither address has a DNS answer: nothing is sent, it says so loudly and passes', async () => {
    const seen = calls()
    const run = await runSmoke(
      SMOKE_TARGETS,
      quietDeps(counted(standIn({}), seen), standInResolve({ answered: [], failing: [], failures: 0 }, seen), []),
      0,
    )
    expect(run).toMatchObject({ attached: false, ok: true, checks: [] })
    expect(seen.fetches).toBe(0)
    expect(seen.lookups.sort()).toEqual([SMOKE_API_HOST, SMOKE_PANEL_HOST].sort())
    expect(smokeSummary(run)).toBe(SMOKE_NOTHING_ATTACHED)
    expect(SMOKE_NOTHING_ATTACHED).toStartWith('NOTHING CHECKED')
  })

  test('one address answers and the other does not: the other fails, none of its requests is sent, and the run fails', async () => {
    for (const [answered, missing] of [
      [SMOKE_API_HOST, SMOKE_PANEL_HOST],
      [SMOKE_PANEL_HOST, SMOKE_API_HOST],
    ]) {
      const seen = calls()
      const run = await runSmoke(
        SMOKE_TARGETS,
        quietDeps(counted(standIn({}), seen), standInResolve({ answered: [answered], failing: [], failures: 0 }, seen), []),
        0,
      )
      expect(run.attached).toBe(true)
      expect(run.ok).toBe(false)
      const failing = run.checks.filter((check) => !check.ok)
      expect(failing.map((check) => check.id)).toContain(`dns: ${missing}`)
      expect(failing.every((check) => onHost(check.id, missing))).toBe(true)
      expect(failing.filter((check) => check.tries === 0)).toHaveLength(failing.length - 1)
      expect(run.checks.filter((check) => onHost(check.id, answered)).every((check) => check.ok)).toBe(true)
      expect(run.checks.filter((check) => onHost(check.id, missing))).toHaveLength(failing.length)
      expect(seen.fetches).toBeGreaterThan(0)
    }
  })

  test('a DNS lookup that fails once is tried again, and passes when it answers', async () => {
    const sleeps: number[] = []
    const run = await smoke(standIn({}), sleeps, { ...STAND_IN_BOTH_ANSWER, failing: [SMOKE_API_HOST], failures: 1 })
    expect(run.ok).toBe(true)
    expect(run.addresses.find((address) => address.host === SMOKE_API_HOST)).toMatchObject({
      state: SMOKE_DNS_STATES.ANSWERED,
      tries: 2,
    })
    expect(sleeps).toEqual([SMOKE_RETRY_MS])
  })

  test('a DNS lookup that keeps failing is no proof that nothing is attached: the run fails', async () => {
    for (const dns of [
      { answered: [], failing: [SMOKE_API_HOST], failures: SMOKE_DNS_ATTEMPTS },
      { answered: [], failing: [SMOKE_API_HOST, SMOKE_PANEL_HOST], failures: SMOKE_DNS_ATTEMPTS },
      { answered: [SMOKE_PANEL_HOST], failing: [SMOKE_API_HOST], failures: SMOKE_DNS_ATTEMPTS },
    ]) {
      const run = await smoke(standIn({}), [], dns)
      expect({ dns, attached: run.attached, ok: run.ok }).toEqual({ dns, attached: true, ok: false })
      expect(run.checks.find((check) => check.id === `dns: ${SMOKE_API_HOST}`)?.problems[0]).toStartWith(
        SMOKE_MESSAGES.DNS_FAILED,
      )
    }
  })

  test('the live lookup reads no answer as none, records as an answer, and any other error as a failure', async () => {
    const none = async (): Promise<string[]> => {
      throw coded(SMOKE_SAMPLE_DNS_CODES[0] ?? '')
    }
    const empty = async (): Promise<string[]> => {
      throw coded(SMOKE_SAMPLE_DNS_CODES[1] ?? '')
    }
    const records = async (): Promise<string[]> => [SMOKE_PANEL_HOST]
    const broken = async (): Promise<string[]> => {
      throw coded(SMOKE_SAMPLE_DNS_FAILURE)
    }
    expect(await resolveWith([none, empty])(SMOKE_API_HOST)).toEqual([])
    expect(await resolveWith([none, records])(SMOKE_API_HOST)).toEqual([SMOKE_PANEL_HOST])
    expect(resolveWith([records, broken])(SMOKE_API_HOST)).rejects.toThrow(SMOKE_SAMPLE_DNS_FAILURE)
  })
})

describe('the probes', () => {
  test(`are exactly these ${SMOKE_PROBE_COUNT}, one address each, and every id is told apart`, () => {
    const probes = smokeProbes(SMOKE_TARGETS, 0)
    expect(SMOKE_PROBE_IDS).toHaveLength(SMOKE_PROBE_COUNT)
    expect(probes.map((probe) => probe.id)).toEqual(SMOKE_PROBE_IDS)
    expect(new Set(SMOKE_PROBE_IDS).size).toBe(SMOKE_PROBE_COUNT)
    expect([...new Set(probes.map((probe) => probe.host))].sort()).toEqual([SMOKE_API_HOST, SMOKE_PANEL_HOST].sort())
  })

  test('only a preflight is tried again after an answer: every other probe retries a failed request alone', () => {
    for (const probe of smokeProbes(SMOKE_TARGETS, 0)) {
      const preflight = SMOKE_PREFLIGHT_IDS.includes(probe.id)
      expect({ id: probe.id, retry: probe.retry, attempts: probe.attempts }).toEqual({
        id: probe.id,
        retry: preflight ? SMOKE_RETRIES.ANY_PROBLEM : SMOKE_RETRIES.FAILED_REQUEST,
        attempts: preflight ? SMOKE_PREFLIGHT_ATTEMPTS : SMOKE_ACCESS_ATTEMPTS,
      })
    }
  })

  test('a probe that is never sent does not pass', async () => {
    for (const probe of smokeProbes(SMOKE_TARGETS, 0)) {
      const check = await runProbe({ ...probe, attempts: 0 }, quietDeps(standIn({}), standInResolve(STAND_IN_BOTH_ANSWER, calls()), []))
      expect({ id: check.id, ok: check.ok, tries: check.tries }).toEqual({ id: probe.id, ok: false, tries: 0 })
    }
  })

  test('the tokens claim this application and team, an unsigned one, or another team, and none is signed', () => {
    const parts = (kind: (typeof SMOKE_TOKEN_KIND_LIST)[number]): unknown[] =>
      smokeToken(kind, SMOKE_TARGETS, 0)
        .split('.')
        .map((part, index) => (index < 2 ? JSON.parse(Buffer.from(part, 'base64url').toString()) : part))
    expect(parts(SMOKE_TOKEN_KINDS.FORGED)[1]).toMatchObject({
      aud: [SMOKE_TARGETS.audience],
      iss: SMOKE_TARGETS.teamUrl,
    })
    expect(parts(SMOKE_TOKEN_KINDS.UNSIGNED)[0]).toMatchObject({ alg: SMOKE_UNSIGNED_HEADER.alg })
    expect(parts(SMOKE_TOKEN_KINDS.UNSIGNED)[2]).toBe('')
    expect(parts(SMOKE_TOKEN_KINDS.FOREIGN)[1]).toMatchObject({ aud: [SMOKE_FOREIGN_AUDIENCE], iss: SMOKE_FOREIGN_TEAM })
  })
})

describe('what the check is pointed at', () => {
  const folder = import.meta.dir

  test('the two addresses are adm. and api-adm. of the domain of the product config', () => {
    const [panel, api] = SMOKE_SAMPLE_LABELS
    expect(SMOKE_TARGETS.panelOrigin).toBe(`https://${panel}.${PRODUCT_CONFIG.DOMAIN}`)
    expect(SMOKE_TARGETS.apiOrigin).toBe(`https://${api}.${PRODUCT_CONFIG.DOMAIN}`)
  })

  test('the team and the application are those of the admin API, imported and never copied', () => {
    expect(SMOKE_TARGETS.teamUrl).toBe(ADMIN_ACCESS_APPLICATION.TEAM_URL)
    expect(SMOKE_TARGETS.audience).toBe(ADMIN_ACCESS_APPLICATION.AUDIENCE)
    const sources = readdirSync(folder).filter((name) => name.endsWith(SMOKE_TEST_SOURCE_EXTENSION))
    expect(sources.length).toBeGreaterThan(5)
    for (const name of sources) {
      const text = readFileSync(join(folder, name), SMOKE_TEST_ENCODING)
      const copied = text.includes(ADMIN_ACCESS_APPLICATION.AUDIENCE) || text.includes(new URL(ADMIN_ACCESS_APPLICATION.TEAM_URL).host)
      expect({ name, copied, tag: SMOKE_TEST_HEX_TAG.exec(text)?.[0] ?? null }).toEqual({
        name,
        copied: false,
        tag: SMOKE_TEST_HEX_TAG.exec(text)?.[0] === SMOKE_FOREIGN_AUDIENCE ? SMOKE_FOREIGN_AUDIENCE : null,
      })
    }
  })

  test('the Worker it expects and its stamp are the ones the admin Worker sets', async () => {
    const constants = resolve(folder, ...SMOKE_TEST_API_CONSTANTS)
    const admin: unknown = await import(join(constants, SMOKE_TEST_ADMIN_CONSTANTS))
    const dashboard: unknown = await import(join(constants, SMOKE_TEST_DASHBOARD_CONSTANTS))
    expect(admin).toMatchObject({ ADMIN_WORKER_NAME: SMOKE_ADMIN_WORKER })
    expect(dashboard).toMatchObject({ DASHBOARD_WORKER_HEADER: SMOKE_WORKER_HEADER })
    expect(SMOKE_TARGETS.worker).toBe(SMOKE_ADMIN_WORKER)
  })
})

describe('what each answer must look like, in its own words', () => {
  const redirect = (headers: Record<string, string>, status: number): Response => new Response(null, { status, headers })
  const signedOut = (headers: Record<string, string>): Response => redirect(headers, SMOKE_SAMPLE_SIGN_IN_STATUS)
  const refusal = (headers: Record<string, string>): Response =>
    new Response(SMOKE_SAMPLE_REFUSAL_BODY, {
      status: SMOKE_SAMPLE_REFUSAL_STATUS,
      headers: { ...SMOKE_SAMPLE_REFUSAL_HEADERS, ...headers },
    })

  test("Access's sign-in is a 302 to this team's login for this application, and nothing less", async () => {
    expect(signInProblems(signedOut({ location: SMOKE_SAMPLE_SIGN_IN }), SMOKE_TARGETS)).toEqual([])
    expect(await refusalProblems(refusal({}), SMOKE_TARGETS)).toEqual([])
    expect(signInProblems(signedOut({}), SMOKE_TARGETS)).not.toEqual([])
    expect(signInProblems(redirect({ location: SMOKE_SAMPLE_SIGN_IN }, SMOKE_SAMPLE_PAGE_STATUS), SMOKE_TARGETS)).toHaveLength(1)
    const withoutKid = SMOKE_SAMPLE_SIGN_IN.replace(SMOKE_SAMPLE_KID, '')
    expect(signInProblems(signedOut({ location: withoutKid }), SMOKE_TARGETS)).toHaveLength(1)
    const otherKid = SMOKE_SAMPLE_SIGN_IN.replace(SMOKE_TARGETS.audience, SMOKE_FOREIGN_AUDIENCE)
    expect(signInProblems(signedOut({ location: otherKid }), SMOKE_TARGETS)).toHaveLength(1)
    const otherTeam = SMOKE_SAMPLE_SIGN_IN.replace(SMOKE_SAMPLE_TEAM_LABEL, SMOKE_SAMPLE_OTHER_TEAM_LABEL)
    expect(signInProblems(signedOut({ location: otherTeam }), SMOKE_TARGETS)).toHaveLength(1)
  })

  test("the Worker's name or its mark on an answer means the request came through, each alone", async () => {
    expect(SMOKE_SAMPLE_THROUGH_HEADERS).toHaveLength(3)
    for (const headers of SMOKE_SAMPLE_THROUGH_HEADERS) {
      expect(signInProblems(signedOut({ location: SMOKE_SAMPLE_SIGN_IN, ...headers }), SMOKE_TARGETS)).toHaveLength(1)
      expect(await refusalProblems(refusal(headers), SMOKE_TARGETS)).toHaveLength(1)
    }
  })

  test('a foreign preflight passes with no permission, and fails when its origin or any origin is allowed', () => {
    const preflight = (headers: Record<string, string>): Response => new Response(null, { status: 204, headers })
    expect(foreignPreflightProblems(preflight({}), SMOKE_TARGETS)).toEqual([])
    expect(foreignPreflightProblems(preflight({ 'access-control-allow-origin': SMOKE_TARGETS.panelOrigin }), SMOKE_TARGETS)).toEqual([])
    expect(foreignPreflightProblems(preflight({ 'access-control-allow-origin': SMOKE_TARGETS.foreignOrigin }), SMOKE_TARGETS)).toHaveLength(1)
    expect(foreignPreflightProblems(preflight({ 'access-control-allow-origin': '*' }), SMOKE_TARGETS)).toHaveLength(1)
  })

  test('the live fetch follows no redirect and gives up after a while', async () => {
    const seen: (RequestInit | undefined)[] = []
    const realFetch = globalThis.fetch
    globalThis.fetch = (async (_request: Request, init?: RequestInit) => {
      seen.push(init)
      return signedOut({ location: SMOKE_SAMPLE_SIGN_IN })
    }) as never
    try {
      const response = await smokeFetch(new Request(SMOKE_SAMPLE_REQUEST))
      expect(response.status).toBe(SMOKE_SAMPLE_SIGN_IN_STATUS)
    } finally {
      globalThis.fetch = realFetch
    }
    expect(seen).toHaveLength(1)
    expect(seen[0]?.redirect).toBe(SMOKE_SAMPLE_REDIRECT_MODE)
    expect(seen[0]?.signal).toBeInstanceOf(AbortSignal)
  })
})

describe('the entry, run as a process', () => {
  const run = async (args: string[]): Promise<SmokeEntryRun> => {
    const child = Bun.spawn([process.execPath, join(import.meta.dir, SMOKE_TEST_ENTRY), ...args], {
      stdin: 'ignore',
      stdout: 'pipe',
      stderr: 'pipe',
    })
    const [stdout, stderr, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ])
    return { code, text: `${stdout}${stderr}` }
  }

  test('prints how it is run and what it checks, and exits 0, on --help', async () => {
    const help = await run([SMOKE_TEST_HELP_FLAG])
    expect(help).toEqual({ code: 0, text: `${SMOKE_HELP}${SMOKE_LINE_BREAK}` })
  })

  test('exits 1 and prints how it is run on an argument it does not know', async () => {
    const unknown = await run([SMOKE_TEST_UNKNOWN_FLAG])
    expect(unknown.code).toBe(1)
    expect(unknown.text).toContain(SMOKE_HELP)
  })

  test('runs as a script of the root package.json', () => {
    const manifest = JSON.parse(readFileSync(resolve(import.meta.dir, '..', '..', SMOKE_TEST_MANIFEST), SMOKE_TEST_ENCODING))
    expect(manifest.scripts?.[SMOKE_TEST_SCRIPT_NAME]).toBe(SMOKE_TEST_SCRIPT)
  })
})
