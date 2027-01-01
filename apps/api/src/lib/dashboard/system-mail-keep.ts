import { DASHBOARD_AUTH_ON, DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_FAILURE_MAX,
  DASHBOARD_PLATFORM_TAG_LETTER,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_SYSTEM_MAIL_OUTCOMES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SYSTEM_MAIL_LOG_SCOPE,
  DASHBOARD_SYSTEM_MAIL_TRACKING,
  DASHBOARD_SYSTEM_MAIL_UNKEPT,
} from '#api/constants/dashboard-system-mail-log'
import { withSecretsHidden } from '#api/lib/dashboard/system-mail'
import { createLog } from '#api/lib/log'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardSystemMailKeeper,
  DashboardSystemMailRow,
} from '#api/types/interfaces/dashboard-system-mail'

const log = createLog(DASHBOARD_SYSTEM_MAIL_LOG_SCOPE)

const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

const attempted = async (what: string, run: () => Promise<unknown>): Promise<boolean> => {
  try {
    await run()
    return true
  } catch (error) {
    log.error(what, { error: errorText(error) })
    return false
  }
}

const refusalLogged = (
  { letter = '' }: DashboardSystemMail,
  result: DashboardTransportResult,
): DashboardTransportResult => {
  if (!result.accepted) {
    log.error('system_mail_refused', { letter, detail: withSecretsHidden(result.detail) })
  }
  return result
}

const keptRowOf = (id: string, mail: DashboardSystemMail, at: number): DashboardSystemMailRow => ({
  id,
  workspaceId: DASHBOARD_GLOBAL_SCOPE,
  createdAt: at,
  updatedAt: at,
  letter: mail.letter ?? '',
  aboutWorkspaceId: mail.aboutWorkspaceId ?? null,
  to: mail.to.trim().toLowerCase(),
  replyTo: mail.replyTo ?? null,
  subject: mail.kept?.subject ?? '',
  text: mail.kept?.text ?? '',
  html: mail.kept?.html ?? '',
  outcome: DASHBOARD_SYSTEM_MAIL_OUTCOMES.SENDING,
  failure: null,
  providerId: null,
  sent: 0,
  delivered: 0,
  delayed: 0,
  bounced: 0,
  complained: 0,
  failed: 0,
  suppressed: 0,
  opens: 0,
  clicks: 0,
  lastEventAt: null,
})

const isKept = (mail: DashboardSystemMail, env: DashboardEnv): boolean =>
  Boolean(mail.letter) &&
  Boolean(mail.kept) &&
  env.SELF_HOSTED !== DASHBOARD_AUTH_ON &&
  !DASHBOARD_SYSTEM_MAIL_UNKEPT.includes(mail.letter ?? '')

export const mailKeptBy =
  (
    send: NonNullable<DashboardPorts['mail']>,
    keeper: DashboardSystemMailKeeper,
    env: DashboardEnv,
    clock: Pick<DashboardPorts, 'now' | 'id'>,
  ) =>
  async (mail: DashboardSystemMail): Promise<DashboardTransportResult> => {
    if (!isKept(mail, env)) return refusalLogged(mail, await send(mail))
    const id = clock.id(DASHBOARD_ID_PREFIXES.SYSTEM_MAIL)
    const row = keptRowOf(id, mail, clock.now())
    const kept = await attempted('system_mail_not_kept', () => keeper.keep(row))
    if (!kept) return refusalLogged(mail, await send(mail))
    const result = await send({
      ...mail,
      tags: {
        [DASHBOARD_PLATFORM_TAG_LETTER]: id,
        [DASHBOARD_PLATFORM_TAG_WORKSPACE]: DASHBOARD_GLOBAL_SCOPE,
      },
      tracking: DASHBOARD_SYSTEM_MAIL_TRACKING,
    })
    await attempted('system_mail_not_settled', () =>
      keeper.settle(id, clock.now(), {
        outcome: result.accepted
          ? DASHBOARD_SYSTEM_MAIL_OUTCOMES.SENT
          : DASHBOARD_SYSTEM_MAIL_OUTCOMES.REFUSED,
        failure: result.accepted
          ? null
          : withSecretsHidden(result.detail).slice(0, DASHBOARD_PLATFORM_FAILURE_MAX),
        providerId: result.providerId ?? null,
      }),
    )
    return result
  }
