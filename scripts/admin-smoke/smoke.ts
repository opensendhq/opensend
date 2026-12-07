import { resolve4, resolve6 } from 'node:dns/promises'

import {
  SMOKE_DNS_ATTEMPTS,
  SMOKE_DNS_NO_ANSWER_CODES,
  SMOKE_DNS_STATES,
  SMOKE_MESSAGES,
  SMOKE_NOTHING_ATTACHED,
  SMOKE_PROBLEM_INDENT,
  SMOKE_REDIRECT,
  SMOKE_RETRIES,
  SMOKE_RETRY_MS,
  SMOKE_TIMEOUT_MS,
  smokeDnsId,
  smokeFailed,
  smokeHostOf,
  smokePassed,
} from '@/admin-smoke/constants'
import { smokeProbes } from '@/admin-smoke/probes'
import type {
  SmokeAddress,
  SmokeCheck,
  SmokeDeps,
  SmokeErrorWithCode,
  SmokeProbe,
  SmokeRun,
  SmokeTargets,
} from '@/admin-smoke/types'

const errorText = (error: unknown): string => (error instanceof Error ? error.message : String(error))

const codeOf = (error: unknown): string => {
  const code = error !== null && typeof error === 'object' ? (error as SmokeErrorWithCode).code : undefined
  return typeof code === 'string' ? code : ''
}

export const isNoAnswer = (error: unknown): boolean => SMOKE_DNS_NO_ANSWER_CODES.includes(codeOf(error))

export const resolveWith =
  (lookups: ((host: string) => Promise<string[]>)[]) =>
  async (host: string): Promise<string[]> => {
    const records: string[] = []
    for (const lookup of lookups) {
      try {
        records.push(...(await lookup(host)))
      } catch (error) {
        if (!isNoAnswer(error)) throw error
      }
    }
    return records
  }

export const liveResolve: (host: string) => Promise<string[]> = resolveWith([resolve4, resolve6])

export const resolveAddress = async (host: string, deps: SmokeDeps): Promise<SmokeAddress> => {
  const address: SmokeAddress = { host, state: SMOKE_DNS_STATES.FAILED, problem: '', tries: 0 }
  while (address.tries < SMOKE_DNS_ATTEMPTS) {
    if (address.tries > 0) await deps.sleep(SMOKE_RETRY_MS)
    address.tries += 1
    try {
      const records = await deps.resolve(host)
      address.state = records.length > 0 ? SMOKE_DNS_STATES.ANSWERED : SMOKE_DNS_STATES.NONE
      address.problem = ''
      return address
    } catch (error) {
      if (isNoAnswer(error)) {
        address.state = SMOKE_DNS_STATES.NONE
        address.problem = ''
        return address
      }
      address.problem = `${SMOKE_MESSAGES.DNS_FAILED}: ${codeOf(error) || errorText(error)}`
    }
  }
  return address
}

const dnsCheck = (address: SmokeAddress): SmokeCheck => {
  const answered = address.state === SMOKE_DNS_STATES.ANSWERED
  const problem = address.state === SMOKE_DNS_STATES.NONE ? SMOKE_MESSAGES.NO_DNS_ANSWER : address.problem
  return { id: smokeDnsId(address.host), ok: answered, problems: answered ? [] : [problem], tries: address.tries }
}

export const runProbe = async (probe: SmokeProbe, deps: SmokeDeps): Promise<SmokeCheck> => {
  let problems: string[] = []
  let tries = 0
  while (tries < probe.attempts) {
    if (tries > 0) await deps.sleep(SMOKE_RETRY_MS)
    tries += 1
    let response: Response
    try {
      response = await deps.fetch(probe.request())
    } catch (error) {
      problems = [`${SMOKE_MESSAGES.REQUEST_FAILED}: ${errorText(error)}`]
      continue
    }
    try {
      problems = await probe.judge(response)
      if (!response.bodyUsed) await response.body?.cancel()
    } catch (error) {
      problems = [`${SMOKE_MESSAGES.ANSWER_UNREAD}: ${errorText(error)}`]
    }
    if (problems.length === 0 || probe.retry !== SMOKE_RETRIES.ANY_PROBLEM) break
  }
  if (tries === 0) problems = [SMOKE_MESSAGES.NEVER_SENT]
  return { id: probe.id, ok: problems.length === 0, problems, tries }
}

const sayCheck = (check: SmokeCheck, deps: SmokeDeps): void => {
  const mark = check.ok ? SMOKE_MESSAGES.OK : SMOKE_MESSAGES.FAIL
  const tries = check.tries > 1 ? ` (${check.tries} ${SMOKE_MESSAGES.TRIES})` : ''
  deps.say(`  [${mark}] ${check.id}${tries}`)
  for (const problem of check.problems) deps.say(`${SMOKE_PROBLEM_INDENT}${problem}`)
}

export const runSmoke = async (targets: SmokeTargets, deps: SmokeDeps, nowMs: number): Promise<SmokeRun> => {
  const addresses: SmokeAddress[] = []
  for (const origin of [targets.panelOrigin, targets.apiOrigin]) {
    addresses.push(await resolveAddress(smokeHostOf(origin), deps))
  }
  if (addresses.every((address) => address.state === SMOKE_DNS_STATES.NONE)) {
    return { addresses, attached: false, checks: [], ok: true }
  }
  const reachable = new Set(
    addresses.filter((address) => address.state === SMOKE_DNS_STATES.ANSWERED).map((address) => address.host),
  )
  const checks = addresses.map(dnsCheck)
  for (const check of checks) sayCheck(check, deps)
  for (const probe of smokeProbes(targets, nowMs)) {
    const check = reachable.has(probe.host)
      ? await runProbe(probe, deps)
      : { id: probe.id, ok: false, problems: [SMOKE_MESSAGES.NOT_SENT], tries: 0 }
    checks.push(check)
    sayCheck(check, deps)
  }
  return { addresses, attached: true, checks, ok: checks.every((check) => check.ok) }
}

export const smokeFetch = (request: Request): Promise<Response> =>
  fetch(request, { redirect: SMOKE_REDIRECT, signal: AbortSignal.timeout(SMOKE_TIMEOUT_MS) })

export const liveSmokeDeps = (say: SmokeDeps['say']): SmokeDeps => ({
  fetch: smokeFetch,
  resolve: liveResolve,
  sleep: (ms) => Bun.sleep(ms),
  say,
})

export const smokeSummary = (run: SmokeRun): string => {
  if (!run.attached) return SMOKE_NOTHING_ATTACHED
  const failed = run.checks.filter((check) => !check.ok).map((check) => check.id)
  return failed.length === 0 ? smokePassed(run.checks.length) : smokeFailed(failed, run.checks.length)
}
