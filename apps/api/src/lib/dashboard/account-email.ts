import {
  DASHBOARD_ACCOUNT_EMAIL_MAX,
  DASHBOARD_ACCOUNT_LOG_SCOPE,
  DASHBOARD_ACCOUNT_THROTTLES,
  DASHBOARD_EMAIL_CODE_DIGITS,
  DASHBOARD_EMAIL_CODE_FOLD,
  DASHBOARD_EMAIL_CODE_PURPOSE,
  DASHBOARD_EMAIL_CODE_SEED,
  DASHBOARD_EMAIL_CODE_SHAPE,
  DASHBOARD_EMAIL_CODE_SLOT,
  DASHBOARD_EMAIL_CODE_SPACE,
  DASHBOARD_EMAIL_CODE_STEP,
  DASHBOARD_EMAIL_CODE_WINDOW_MS,
  DASHBOARD_EMAIL_CODES_PER_HOUR,
  DASHBOARD_EMAIL_HOUR_MS,
  DASHBOARD_EMAIL_NEW_SLOT,
  DASHBOARD_EMAIL_TRIES_PER_WINDOW,
  DASHBOARD_TWO_FACTOR_CODE_MAX,
} from '#api/constants/dashboard-account'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_EMAIL_CHANGED_LETTER,
  DASHBOARD_EMAIL_CODE_LETTER,
} from '#api/constants/dashboard-system-mail'
import {
  DASHBOARD_FRESH_SIGN_IN_MS,
  DASHBOARD_TWO_FACTOR_CHECKS,
} from '#api/constants/dashboard-two-factor'
import { DASHBOARD_GLOBAL_SCOPE, DASHBOARD_MEMBER_USER_FIELD } from '#api/constants/dashboard'
import { API_PATHS } from '#api/constants/api-paths'
import { accountView, getAccount } from '#api/lib/dashboard/account'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { forbidden, refused } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { createLog } from '#api/lib/log'
import type { DashboardContext, DashboardSystemMail } from '#api/types/interfaces/dashboard'
import { z } from 'zod'

const log = createLog(DASHBOARD_ACCOUNT_LOG_SCOPE)

export const accountTwoFactorCode = z
  .string()
  .trim()
  .max(DASHBOARD_TWO_FACTOR_CODE_MAX)
  .optional()
  .describe(
    'A code from the authenticator app, or a backup code. Needed only while two-factor authentication is on for the account.',
  )

const accountAddress = z.string().trim().toLowerCase().max(DASHBOARD_ACCOUNT_EMAIL_MAX).email()

export const accountEditInput = z.object({
  email: accountAddress.describe('The address to sign in with from now on.'),
  twoFactorCode: accountTwoFactorCode,
})

export const accountVerifyInput = z.object({
  email: accountAddress.describe('The new address, as it was sent to `account.edit`.'),
  code: z
    .string()
    .trim()
    .regex(DASHBOARD_EMAIL_CODE_SHAPE)
    .describe('The six digits of the email sent to the new address.'),
})

export const accountEmailView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.ACCOUNT),
  email: z
    .string()
    .describe('The address the code went to. The account signs in with it once `account.verify` takes the code.'),
  expiresAt: z.string().describe('When the code stops working, as an ISO 8601 time.'),
})

export const secondStepPassed = async (
  context: DashboardContext,
  code: string | undefined,
): Promise<void> => {
  const { actor, people } = context
  if (actor.twoFactor !== true) return
  if (!code || !people || !actor.userId) throw refused(DASHBOARD_REFUSALS.TWO_FACTOR_CODE)
  const person = { id: actor.userId, email: actor.email }
  const check = await people.twoFactorCheck(person, code, context.request)
  if (check !== DASHBOARD_TWO_FACTOR_CHECKS.PASSED) throw refused(DASHBOARD_REFUSALS.TWO_FACTOR_CODE)
}

export const accountMailed = async (
  context: DashboardContext,
  mail: DashboardSystemMail,
): Promise<boolean> => {
  if (!context.ports.mail) return false
  try {
    return (await context.ports.mail(mail)).accepted
  } catch (error) {
    log.error('account_mail_failed', { error: error instanceof Error ? error.message : String(error) })
    return false
  }
}

const windowOf = (at: number): number => Math.floor(at / DASHBOARD_EMAIL_CODE_WINDOW_MS)

export const emailCodeFor = async (
  context: DashboardContext,
  userId: string,
  email: string,
  window: number,
): Promise<string> => {
  const signature = await context.ports.sign(`${DASHBOARD_EMAIL_CODE_PURPOSE}${userId}:${email}:${window}`)
  const folded = [...signature].reduce(
    (sum, letter) => (sum * DASHBOARD_EMAIL_CODE_STEP + letter.charCodeAt(0)) % DASHBOARD_EMAIL_CODE_FOLD,
    DASHBOARD_EMAIL_CODE_SEED,
  )
  return String(folded % DASHBOARD_EMAIL_CODE_SPACE).padStart(DASHBOARD_EMAIL_CODE_DIGITS, '0')
}

const mailedMarkOf = async (
  context: DashboardContext,
  userId: string,
  email: string,
  window: number,
): Promise<string> =>
  `${DASHBOARD_ACCOUNT_THROTTLES.MAILED}:${await context.ports.hash(`${userId}:${email}`)}:${window}`

const mailedMarkBy = async (
  context: DashboardContext,
  userId: string,
  input: z.output<typeof accountVerifyInput>,
): Promise<string | null> => {
  const window = windowOf(context.ports.now())
  for (const held of [window, window - 1]) {
    if ((await emailCodeFor(context, userId, input.email, held)) !== input.code) continue
    const mark = await mailedMarkOf(context, userId, input.email, held)
    if (await context.store.get(DASHBOARD_COLLECTIONS.THROTTLES, DASHBOARD_GLOBAL_SCOPE, mark)) {
      return mark
    }
  }
  return null
}

const freshlySignedIn = ({ actor, ports }: DashboardContext): void => {
  if (actor.twoFactor === true) return
  if (ports.now() - (actor.signedInAt ?? 0) <= DASHBOARD_FRESH_SIGN_IN_MS) return
  throw refused(DASHBOARD_REFUSALS.SIGN_IN_STALE)
}

const sessionOf = (context: DashboardContext): string => {
  const { actor, people } = context
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION || !actor.userId || !people) throw forbidden()
  return actor.userId
}

export const startEmailChange = async (
  context: DashboardContext,
  input: z.output<typeof accountEditInput>,
): Promise<z.input<typeof accountEmailView>> => {
  const userId = sessionOf(context)
  const { actor, store, ports, people } = context
  if (input.email === actor.email.trim().toLowerCase()) throw refused(DASHBOARD_REFUSALS.EMAIL_SAME)
  freshlySignedIn(context)
  await secondStepPassed(context, input.twoFactorCode)
  if (!ports.mail) throw refused(DASHBOARD_REFUSALS.ACCOUNT_MAIL_OFF)
  const sent = await countedWithin(store, ports, DASHBOARD_ACCOUNT_THROTTLES.SENT, userId, DASHBOARD_EMAIL_HOUR_MS)
  const toAddress = await countedWithin(
    store,
    ports,
    DASHBOARD_ACCOUNT_THROTTLES.ADDRESS,
    input.email,
    DASHBOARD_EMAIL_HOUR_MS,
  )
  if (sent > DASHBOARD_EMAIL_CODES_PER_HOUR || toAddress > DASHBOARD_EMAIL_CODES_PER_HOUR) {
    throw refused(DASHBOARD_REFUSALS.EMAIL_CODES)
  }
  if (await people?.emailTaken(input.email)) throw refused(DASHBOARD_REFUSALS.EMAIL_TAKEN)
  const now = ports.now()
  const window = windowOf(now)
  const code = await emailCodeFor(context, userId, input.email, window)
  const letter = await systemLetterBody(DASHBOARD_EMAIL_CODE_LETTER, systemBrandOf(ports), {
    [DASHBOARD_EMAIL_CODE_SLOT]: code,
  })
  if (!(await accountMailed(context, { to: input.email, ...letter }))) {
    throw refused(DASHBOARD_REFUSALS.EMAIL_UNDELIVERED)
  }
  await store.put(DASHBOARD_COLLECTIONS.THROTTLES, {
    id: await mailedMarkOf(context, userId, input.email, window),
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: now,
    updatedAt: now,
    count: 1,
  })
  return {
    object: DASHBOARD_OBJECTS.ACCOUNT,
    email: input.email,
    expiresAt: new Date((window + 2) * DASHBOARD_EMAIL_CODE_WINDOW_MS).toISOString(),
  }
}

export const finishEmailChange = async (
  context: DashboardContext,
  input: z.output<typeof accountVerifyInput>,
) => {
  const userId = sessionOf(context)
  const { actor, store, ports, people } = context
  const tried = await countedWithin(
    store,
    ports,
    DASHBOARD_ACCOUNT_THROTTLES.TRIED,
    userId,
    DASHBOARD_EMAIL_CODE_WINDOW_MS,
  )
  if (tried > DASHBOARD_EMAIL_TRIES_PER_WINDOW) throw refused(DASHBOARD_REFUSALS.EMAIL_CODES)
  const mark = await mailedMarkBy(context, userId, input)
  if (!mark) throw refused(DASHBOARD_REFUSALS.EMAIL_CODE)
  const before = actor.email
  if (input.email === before.trim().toLowerCase()) throw refused(DASHBOARD_REFUSALS.EMAIL_SAME)
  if (!(await store.remove(DASHBOARD_COLLECTIONS.THROTTLES, DASHBOARD_GLOBAL_SCOPE, mark))) {
    throw refused(DASHBOARD_REFUSALS.EMAIL_CODE)
  }
  const user = await people?.changeEmail(userId, input.email, context.request)
  if (!user) throw refused(DASHBOARD_REFUSALS.EMAIL_TAKEN)
  const at = ports.now()
  for (const member of await store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, DASHBOARD_MEMBER_USER_FIELD, userId)) {
    await store.adjust(DASHBOARD_COLLECTIONS.MEMBERS, member.workspaceId, member.id, {
      at,
      set: { email: user.email },
    })
  }
  const notice = await systemLetterBody(DASHBOARD_EMAIL_CHANGED_LETTER, systemBrandOf(ports), {
    [DASHBOARD_EMAIL_NEW_SLOT]: user.email,
  })
  await accountMailed(context, { to: before, ...notice })
  return getAccount({ ...context, actor: { ...actor, email: user.email } })
}

export const accountEdit = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.EDIT,
  title: 'Change sign-in address',
  description:
    'Sends a code to a new address for the signed-in person. The account signs in with that address once the code comes back through `account.verify`. It answers a signed-in person only. While two-factor authentication is on it asks for a two-factor code, and otherwise for a sign-in of the last 15 minutes.',
  ask: 'Sign me in with ada@example.org from now on.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_ACCOUNT_EMAIL },
  input: accountEditInput,
  output: accountEmailView,
  sample: { email: 'ada@example.org', twoFactorCode: '123456' },
  run: startEmailChange,
})

export const accountVerify = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.VERIFY,
  title: 'Confirm sign-in address',
  description:
    'Takes the code sent by `account.edit` and makes the new address the one the account signs in with. The old address is told, and every other browser the person was signed in with is signed out. It answers a signed-in person only.',
  ask: 'The code is 235754.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY },
  input: accountVerifyInput,
  output: accountView,
  sample: { email: 'ada@example.org', code: '235754' },
  run: finishEmailChange,
})
