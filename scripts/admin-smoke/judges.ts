import { ADMIN_SMOKE_PATHS } from '@/admin-smoke/admin-smoke-paths'
import {
  SMOKE_ANY_ORIGIN,
  SMOKE_CREDENTIALS_ALLOWED,
  SMOKE_HEADERS,
  SMOKE_JSON_TYPE,
  SMOKE_KID_PARAM,
  SMOKE_LIST_SEPARATOR,
  SMOKE_MESSAGES,
  SMOKE_PREFLIGHT_NEEDS,
  SMOKE_STATUSES,
  SMOKE_WORKER_HEADER,
  smokeGrantedProblem,
  smokeHeaderProblem,
  smokeKidProblem,
  smokeLocationProblem,
  smokeMissingProblem,
  smokeNotWorkerProblem,
  smokeStatusProblem,
} from '@/admin-smoke/constants'
import type { SmokeTargets } from '@/admin-smoke/types'
import { ADMIN_ACCESS } from '@api/constants/admin-contract'

const workerAnswer = (response: Response): string | null => {
  const worker = response.headers.get(SMOKE_WORKER_HEADER)
  if (worker !== null) return `${SMOKE_WORKER_HEADER}: ${worker}`
  const mark = response.headers.get(ADMIN_ACCESS.MARK_HEADER)
  return mark === null ? null : `${ADMIN_ACCESS.MARK_HEADER}: ${mark}`
}

const listHolds = (value: string | null, name: string): boolean =>
  (value ?? '')
    .split(SMOKE_LIST_SEPARATOR)
    .map((entry) => entry.trim().toLowerCase())
    .includes(name.toLowerCase())

const readsAsJson = (text: string): boolean => {
  if (text.trim() === '') return false
  try {
    JSON.parse(text)
    return true
  } catch {
    return false
  }
}

const corsProblems = (response: Response, targets: SmokeTargets): string[] => {
  const problems: string[] = []
  const origin = response.headers.get(SMOKE_HEADERS.ALLOW_ORIGIN)
  if (origin !== targets.panelOrigin) {
    problems.push(smokeHeaderProblem(SMOKE_HEADERS.ALLOW_ORIGIN, origin, targets.panelOrigin))
  }
  const credentials = response.headers.get(SMOKE_HEADERS.ALLOW_CREDENTIALS)
  if (credentials !== SMOKE_CREDENTIALS_ALLOWED) {
    problems.push(smokeHeaderProblem(SMOKE_HEADERS.ALLOW_CREDENTIALS, credentials, SMOKE_CREDENTIALS_ALLOWED))
  }
  return problems
}

export const signInProblems = (response: Response, targets: SmokeTargets): string[] => {
  const problems: string[] = []
  const answered = workerAnswer(response)
  if (answered !== null) problems.push(`${SMOKE_MESSAGES.WORKER_ANSWERED} (${answered})`)
  if (response.status !== SMOKE_STATUSES.SIGN_IN) {
    problems.push(smokeStatusProblem(response.status, SMOKE_STATUSES.SIGN_IN))
  }
  const location = response.headers.get(SMOKE_HEADERS.LOCATION)
  if (location === null) return [...problems, SMOKE_MESSAGES.NO_LOCATION]
  const signIn = `${targets.teamUrl}${ADMIN_SMOKE_PATHS.ACCESS_LOGIN}`
  if (!location.startsWith(signIn)) problems.push(smokeLocationProblem(location, signIn))
  const kid = URL.canParse(location) ? new URL(location).searchParams.get(SMOKE_KID_PARAM) : null
  if (kid !== targets.audience) problems.push(smokeKidProblem(kid, targets.audience))
  return problems
}

export const refusalProblems = async (response: Response, targets: SmokeTargets): Promise<string[]> => {
  const problems: string[] = []
  const answered = workerAnswer(response)
  if (answered !== null) problems.push(`${SMOKE_MESSAGES.WORKER_ANSWERED} (${answered})`)
  if (response.status !== SMOKE_STATUSES.REFUSED) {
    problems.push(smokeStatusProblem(response.status, SMOKE_STATUSES.REFUSED))
  }
  problems.push(...corsProblems(response, targets))
  const type = response.headers.get(SMOKE_HEADERS.CONTENT_TYPE) ?? ''
  if (SMOKE_JSON_TYPE.test(type) || readsAsJson(await response.text())) {
    problems.push(SMOKE_MESSAGES.REFUSAL_JSON)
  }
  return problems
}

export const preflightProblems = (response: Response, targets: SmokeTargets): string[] => {
  const problems: string[] = []
  const worker = response.headers.get(SMOKE_WORKER_HEADER)
  if (worker !== targets.worker) problems.push(smokeNotWorkerProblem(SMOKE_WORKER_HEADER, worker, targets.worker))
  if (response.status !== SMOKE_STATUSES.PREFLIGHT) {
    problems.push(smokeStatusProblem(response.status, SMOKE_STATUSES.PREFLIGHT))
  }
  problems.push(...corsProblems(response, targets))
  for (const { header, name } of SMOKE_PREFLIGHT_NEEDS) {
    if (!listHolds(response.headers.get(header), name)) problems.push(smokeMissingProblem(header, name))
  }
  return problems
}

export const foreignPreflightProblems = (response: Response, targets: SmokeTargets): string[] => {
  const origin = response.headers.get(SMOKE_HEADERS.ALLOW_ORIGIN)
  return origin === targets.foreignOrigin || origin === SMOKE_ANY_ORIGIN ? [smokeGrantedProblem(origin)] : []
}
