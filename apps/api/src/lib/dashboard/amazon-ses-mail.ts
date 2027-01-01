import {
  AMAZON_SES_HOME_MARKS,
  AMAZON_SES_INBOUND_ID_PREFIX,
  AMAZON_SES_KEY_JOIN,
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_MAIL_MAX_BYTES,
  AMAZON_SES_MAIL_TIMEOUT_MS,
  AMAZON_SES_NAME_JOIN,
  AMAZON_SES_STORED,
  AMAZON_SES_UNPROVED_LOOK_MS,
  AMAZON_SES_VERDICTS,
} from '#api/constants/amazon-ses'
import { AWS_METHODS, AWS_SERVICES } from '#api/constants/aws'
import {
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_VERDICTS,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import { amazonSesPlaceOf } from '#api/lib/dashboard/amazon-ses-place'
import { amazonSesObjectGone, amazonSesObjectPath } from '#api/lib/dashboard/amazon-ses-receiving'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { dashboardHostOf } from '#api/lib/dashboard/host'
import { isLately } from '#api/lib/dashboard/lately'
import { letterAddressOf } from '#api/lib/dashboard/letter-files'
import {
  mailFieldsOf,
  mailHasOneAuthor,
  mailHomeOf,
  mailRoutedOf,
} from '#api/lib/dashboard/mail-routed'
import { platformEventHandled } from '#api/lib/dashboard/platform-events'
import { createLog } from '#api/lib/log'
import type {
  AmazonSesHomes,
  AmazonSesStored,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type { DashboardDomainRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardPlatformDeps,
  DashboardPlatformRoutedData,
  DashboardPlatformVerdicts,
} from '#api/types/interfaces/dashboard-platform'
import type { AmazonSesArrived } from '#api/types/types/amazon-ses'
import type { DashboardBytes } from '#api/types/types/dashboard-images'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'
import type { WebhookPayload } from '@repo/sdk'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const { ACCEPTED, IGNORED, TOO_LARGE, UNAVAILABLE } = DASHBOARD_PLATFORM_OUTCOMES

const rawOf = async (
  { ask }: DashboardAmazonSes,
  bucket: string,
  key: string,
  signal: AbortSignal,
): Promise<DashboardBytes | null> => {
  try {
    const { bytes } = await ask({
      service: AWS_SERVICES.S3,
      method: AWS_METHODS.GET,
      bucket,
      path: amazonSesObjectPath(key),
      needs: 's3:GetObject',
      room: AMAZON_SES_MAIL_MAX_BYTES,
      timeoutMs: AMAZON_SES_MAIL_TIMEOUT_MS,
      signal,
    })
    return bytes
  } catch (error) {
    if (awsFailureOf(error).missing) return null
    throw error
  }
}

const storedOf = async (
  link: DashboardAmazonSes,
  bucket: string,
  keys: readonly string[],
  signal: AbortSignal,
): Promise<AmazonSesStored | null> => {
  for (const key of new Set(keys)) {
    const bytes = await rawOf(link, bucket, key, signal)
    if (bytes) return { key, bytes }
  }
  return null
}

const proofAwaited = (
  { doubted, looked, tools }: DashboardAmazonSes,
  { id, name, updatedAt }: DashboardDomainRow,
): void => {
  log.warn('amazon_ses_mail_waits', { domain: name })
  const last = Math.max(updatedAt, looked.get(id) ?? 0)
  if (!isLately(last, tools.now(), AMAZON_SES_UNPROVED_LOOK_MS)) doubted.add(name)
}

const homesOf = async (
  link: DashboardAmazonSes,
  { store }: DashboardPlatformDeps,
  recipients: readonly string[],
): Promise<AmazonSesHomes> => {
  const found: AmazonSesHomes = { homes: [], isAwaited: false }
  const addresses = recipients.map((address) => letterAddressOf(address).email.toLowerCase())
  for (const to of new Set(addresses)) {
    const home = await mailHomeOf(
      store,
      to,
      (domainId) => amazonSesPlaceOf(domainId)?.region === link.region,
    )
    if (!home) continue
    if (AMAZON_SES_HOME_MARKS.includes(home.platformRouteId ?? '')) {
      found.homes.push({ to, workspaceId: home.workspaceId, domain: home.name })
    } else {
      proofAwaited(link, home)
      found.isAwaited = true
    }
  }
  return found
}

const verdictsOf = (
  { spamVerdict, virusVerdict, spfVerdict, dkimVerdict, dmarcVerdict }: AmazonSesArrived['receipt'],
  oneAuthor: boolean,
): DashboardPlatformVerdicts => {
  const said = (verdict: string): string | null => AMAZON_SES_VERDICTS[verdict] ?? null
  return {
    spam: said(spamVerdict),
    virus: said(virusVerdict),
    ...(oneAuthor
      ? { spf: said(spfVerdict), dkim: said(dkimVerdict), dmarc: said(dmarcVerdict) }
      : {}),
  }
}

export const amazonSesMailTaken = async (
  deps: DashboardPlatformDeps,
  link: DashboardAmazonSes,
  { mail: { messageId, source }, receipt }: AmazonSesArrived,
  signal: AbortSignal,
): Promise<DashboardPlatformOutcome> => {
  const { type, bucketName, objectKey } = receipt.action
  const stem = `${await link.stem()}${AMAZON_SES_NAME_JOIN}`
  if (type !== AMAZON_SES_STORED || !objectKey || !bucketName.startsWith(stem)) return IGNORED
  const { homes, isAwaited } = await homesOf(link, deps, receipt.recipients)
  if (homes.length === 0) {
    if (isAwaited) return UNAVAILABLE
    log.warn('amazon_ses_mail_homeless', { key: objectKey })
    return IGNORED
  }
  const { readsMail } = dashboardHostOf(deps.store)
  if (!readsMail) return UNAVAILABLE
  const keys = [
    objectKey,
    ...homes.map(({ domain }) => [domain, messageId].join(AMAZON_SES_KEY_JOIN)),
  ]
  const outcome = await link.mailTurn(async (): Promise<DashboardPlatformOutcome> => {
    const stored = await storedOf(link, bucketName, keys, signal)
    if (!stored) {
      log.warn('amazon_ses_mail_gone', { key: objectKey })
      return IGNORED
    }
    const { key, bytes } = stored
    const mail = await readsMail(bytes)
    if (!mail) {
      log.warn('amazon_ses_mail_unreadable', { key: objectKey, bytes: bytes.byteLength })
      return TOO_LARGE
    }
    const first = mailFieldsOf(mail.fields)
    const verdicts = verdictsOf(receipt, mailHasOneAuthor(mail))
    for (const { to, workspaceId } of homes) {
      const id = await link.tools.hash(JSON.stringify([messageId, to]))
      const payload: WebhookPayload<DashboardPlatformRoutedData> = {
        id: `${AMAZON_SES_INBOUND_ID_PREFIX}${id}`,
        type: DASHBOARD_PLATFORM_EVENTS.EMAIL_ROUTED,
        createdAt: new Date(deps.ports.now()).toISOString(),
        data: {
          ...mailRoutedOf(mail, first, {
            from: letterAddressOf(source).email,
            to,
            size: bytes.byteLength,
            spam: verdicts.spam === DASHBOARD_PLATFORM_VERDICTS.FAIL,
            verdicts,
          }),
          routedMessageId: id,
        },
      }
      if ((await platformEventHandled(workspaceId, payload, deps)) === UNAVAILABLE) {
        return UNAVAILABLE
      }
    }
    if (isAwaited) return UNAVAILABLE
    await amazonSesObjectGone(link.ask, bucketName, key)
    return ACCEPTED
  })
  return outcome ?? UNAVAILABLE
}
