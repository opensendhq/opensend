import {
  AMAZON_SES_AUTO_HEADERS,
  AMAZON_SES_CHARSET,
  AMAZON_SES_CODES,
  AMAZON_SES_CONTENT_ID_MAX,
  AMAZON_SES_FILE_ATTACHED,
  AMAZON_SES_FILE_CODES,
  AMAZON_SES_FILE_ENCODING,
  AMAZON_SES_FILE_EXTENSION,
  AMAZON_SES_FILE_INLINE,
  AMAZON_SES_FILE_NAME_MAX,
  AMAZON_SES_FILE_TYPE_MAX,
  AMAZON_SES_FILES_MAX_BYTES,
  AMAZON_SES_IDENTITY_BREAK,
  AMAZON_SES_LINK_STARTS,
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_LOST,
  AMAZON_SES_LOST_CODES,
  AMAZON_SES_PAUSED,
  AMAZON_SES_NO_TRACK,
  AMAZON_SES_OFF,
  AMAZON_SES_ON,
  AMAZON_SES_QUOTA_HOLD_MS,
  AMAZON_SES_QUOTA_SPENT,
  AMAZON_SES_RATE_WAITS_MS,
  AMAZON_SES_SANDBOX,
  AMAZON_SES_SEND_CHARS_PER_MS,
  AMAZON_SES_SEND_REASONS,
  AMAZON_SES_SEND_TIMEOUT_MS,
  AMAZON_SES_SENDER_UNVERIFIED,
  AMAZON_SES_STANDING_CODES,
  AMAZON_SES_UNVERIFIED,
} from '#api/constants/amazon-ses'
import { AWS_CODE_JOIN, AWS_METHODS } from '#api/constants/aws'
import { DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_UNSUBSCRIBE_HEADER } from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_FILE_TYPES, DASHBOARD_RAW_EXTENSION } from '#api/constants/dashboard-raw'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
} from '#api/constants/dashboard-sets'
import { AMAZON_SES_API_PATHS } from '#api/constants/vendor-paths'
import { amazonSesReasonOf } from '#api/lib/dashboard/amazon-ses-failures'
import { amazonSesHeadersOf } from '#api/lib/dashboard/amazon-ses-headers'
import { amazonSesPlaceOf, amazonSesTenantOf } from '#api/lib/dashboard/amazon-ses-place'
import { amazonSesPauseFound } from '#api/lib/dashboard/amazon-ses-tenant'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsRest } from '#api/lib/dashboard/aws-protocols'
import { lenientContentIds } from '#api/lib/dashboard/content-ids'
import { inLanes } from '#api/lib/dashboard/lanes'
import { letterFilesRead } from '#api/lib/dashboard/letter-files'
import { oneLine } from '#api/lib/dashboard/mail-text'
import { mailboxOf } from '#api/lib/dashboard/raw-letter'
import { senderDomainName } from '#api/lib/dashboard/sender'
import { serviceText } from '#api/lib/dashboard/service-address'
import {
  doubtfulWith,
  letterCanWait,
  refusedWith,
  standingWith,
  takenWith,
  unreachedWith,
  waitingWith,
} from '#api/lib/dashboard/transport-result'
import { createLog } from '#api/lib/log'
import type {
  AmazonSesHanded,
  AmazonSesHanding,
  AmazonSesLetter,
  AmazonSesShownFiles,
  AmazonSesWireFile,
  AmazonSesWireHeader,
  AmazonSesWireText,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type { AwsFailureFacts } from '#api/types/interfaces/aws'
import type {
  DashboardEnv,
  DashboardOutgoing,
  DashboardPorts,
  DashboardSendTracking,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardLetterFile } from '#api/types/interfaces/dashboard-letters'
import type { DashboardFileFetch } from '#api/types/types/dashboard-inbound'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const textOf = (written: string): AmazonSesWireText => ({
  Data: written,
  Charset: AMAZON_SES_CHARSET,
})

const fileNameOf = ({ filename, contentType }: DashboardLetterFile): string => {
  const name = oneLine(filename)
  if (DASHBOARD_RAW_EXTENSION.test(name)) return name
  const [extension = AMAZON_SES_FILE_EXTENSION] =
    Object.entries(DASHBOARD_FILE_TYPES).find(([, type]) => type === contentType) ?? []
  const ending = `.${extension}`
  return `${name.slice(0, AMAZON_SES_FILE_NAME_MAX - ending.length)}${ending}`
}

const fileOf = (file: DashboardLetterFile): AmazonSesWireFile => {
  const { contentId, contentType, content } = file
  return {
    FileName: fileNameOf(file),
    RawContent: content,
    ContentTransferEncoding: AMAZON_SES_FILE_ENCODING,
    ContentDisposition: contentId ? AMAZON_SES_FILE_INLINE : AMAZON_SES_FILE_ATTACHED,
    ...(contentType && contentType.length <= AMAZON_SES_FILE_TYPE_MAX
      ? { ContentType: contentType }
      : {}),
    ...(contentId ? { ContentId: contentId } : {}),
  }
}

const shownFilesOf = (
  { html }: Pick<DashboardOutgoing['email'], 'html'>,
  files: DashboardLetterFile[],
): AmazonSesShownFiles => {
  const given = files.map(({ contentId }) => contentId ?? undefined)
  const shown = lenientContentIds(html ?? undefined, given, AMAZON_SES_CONTENT_ID_MAX)
  return {
    html: shown.html ?? null,
    files: files.map((file, index) => ({ ...file, contentId: shown.ids[index] ?? null })),
  }
}

const withOwnLinkKept = (html: string, headers: Record<string, string>): string => {
  const link = (headers[DASHBOARD_UNSUBSCRIBE_HEADER] ?? '').slice(1, -1)
  if (!link) return html
  return AMAZON_SES_LINK_STARTS.reduce((written, start) => {
    const own = `${start}${link}`
    return written.replaceAll(own, () => `${AMAZON_SES_NO_TRACK} ${own}`)
  }, html)
}

const switchOf = (on: boolean): string => (on ? AMAZON_SES_ON : AMAZON_SES_OFF)

const wireOf = async (
  link: DashboardAmazonSes,
  { email, headers: given }: DashboardOutgoing,
  headers: AmazonSesWireHeader[],
  read: DashboardLetterFile[],
  { opens, clicks }: DashboardSendTracking,
): Promise<AmazonSesLetter> => {
  const stem = await link.stem()
  const { html, files } = shownFilesOf(email, read)
  return {
    FromEmailAddress: mailboxOf(email.from),
    Destination: {
      ToAddresses: email.to.map(mailboxOf),
      ...(email.cc.length > 0 ? { CcAddresses: email.cc.map(mailboxOf) } : {}),
      ...(email.bcc.length > 0 ? { BccAddresses: email.bcc.map(mailboxOf) } : {}),
    },
    ...(email.replyTo ? { ReplyToAddresses: [mailboxOf(email.replyTo)] } : {}),
    Content: {
      Simple: {
        Subject: textOf(oneLine(email.subject)),
        Body: {
          ...(email.text || !html ? { Text: textOf(email.text ?? '') } : {}),
          ...(html ? { Html: textOf(clicks ? withOwnLinkKept(html, given) : html) } : {}),
        },
        ...(headers.length > 0 ? { Headers: headers } : {}),
        ...(files.length > 0 ? { Attachments: files.map(fileOf) } : {}),
      },
    },
    EmailTags: [
      { Name: DASHBOARD_PLATFORM_TAG_WORKSPACE, Value: email.workspaceId },
      { Name: DASHBOARD_PLATFORM_TAG_EMAIL, Value: email.id },
    ],
    ConfigurationSetName: stem,
    TenantName: amazonSesTenantOf(stem, email.workspaceId),
    ConfigurationOverrides: {
      Tracking: { OpenTrackingEnabled: switchOf(opens), ClickTrackingEnabled: switchOf(clicks) },
    },
  }
}

const recipientsOf = ({ Destination }: AmazonSesLetter): number =>
  Destination.ToAddresses.length +
  (Destination.CcAddresses?.length ?? 0) +
  (Destination.BccAddresses?.length ?? 0)

const patienceFor = ({ Content: { Simple } }: AmazonSesLetter): number => {
  const { Body, Attachments = [] } = Simple
  const written = (Body.Text?.Data.length ?? 0) + (Body.Html?.Data.length ?? 0)
  const size = Attachments.reduce((sum, file) => sum + file.RawContent.length, written)
  return AMAZON_SES_SEND_TIMEOUT_MS + Math.ceil(size / AMAZON_SES_SEND_CHARS_PER_MS)
}

const isLost = ({ code, message }: AwsFailureFacts): boolean =>
  AMAZON_SES_LOST_CODES.includes(code) && AMAZON_SES_LOST.test(message)

const isStanding = (failure: AwsFailureFacts): boolean => {
  const [kind = ''] = failure.code.split(AWS_CODE_JOIN)
  return isLost(failure) || AMAZON_SES_STANDING_CODES.includes(kind)
}

const refusesSender = (message: string, sender: string): boolean =>
  message
    .toLowerCase()
    .split(AMAZON_SES_IDENTITY_BREAK)
    .some((part) => part === sender || part.endsWith(`@${sender}`))

const refusalOf = async (
  link: DashboardAmazonSes,
  { isBroadcast, sender, waits, workspaceId }: AmazonSesHanding,
  failure: AwsFailureFacts,
): Promise<DashboardTransportResult> => {
  const { pace, doubted } = link
  const { message, unreachable } = failure
  if (unreachable) return unreachedWith(message)
  const standing = (reason: string): DashboardTransportResult => {
    doubted.add(sender)
    return waits ? standingWith(reason) : refusedWith(reason)
  }
  const isUnverified = AMAZON_SES_UNVERIFIED.test(message)
  if (isUnverified && refusesSender(message, sender)) return standing(AMAZON_SES_SENDER_UNVERIFIED)
  if (workspaceId && (await amazonSesPauseFound(link, workspaceId))) {
    return standing(AMAZON_SES_PAUSED)
  }
  if (isStanding(failure)) return standing(message)
  const isBoxed = isUnverified && (await pace.account())?.production === false
  if (!isBoxed) return refusedWith(message)
  return isBroadcast ? standingWith(AMAZON_SES_SANDBOX) : refusedWith(AMAZON_SES_SANDBOX)
}

const handed = async (
  link: DashboardAmazonSes,
  handing: AmazonSesHanding,
  body: AmazonSesLetter,
): Promise<AmazonSesHanded> => {
  const { ask, pace, tools } = link
  const waiting = (code: string): AmazonSesHanded => ({
    result: waitingWith(amazonSesReasonOf(code)),
    lost: false,
  })
  for (const pause of [...AMAZON_SES_RATE_WAITS_MS, 0]) {
    if (pace.heldUntil() > tools.now()) return waiting(AMAZON_SES_CODES.QUOTA)
    if (!(await pace.turn(recipientsOf(body)))) return waiting(AMAZON_SES_CODES.RATE)
    try {
      const told = await awsRest(ask, {
        method: AWS_METHODS.POST,
        path: AMAZON_SES_API_PATHS.SEND,
        needs: 'ses:SendEmail',
        body,
        alone: true,
        once: true,
        timeoutMs: patienceFor(body),
        reasons: AMAZON_SES_SEND_REASONS,
      })
      return { result: takenWith(serviceText(told.MessageId)), lost: false }
    } catch (error) {
      const failure = awsFailureOf(error)
      if (AMAZON_SES_QUOTA_SPENT.test(failure.message)) {
        pace.hold(tools.now() + AMAZON_SES_QUOTA_HOLD_MS)
        return waiting(AMAZON_SES_CODES.QUOTA)
      }
      if (failure.unknown) {
        const { code: refusal, message } = failure
        log.warn('amazon_ses_send_unanswered', { letterId: handing.letterId, refusal })
        return { result: doubtfulWith(message), lost: false }
      }
      if (!failure.throttled) {
        return { result: await refusalOf(link, handing, failure), lost: isLost(failure) }
      }
      await tools.wait(pause)
    }
  }
  return waiting(AMAZON_SES_CODES.RATE)
}

const repairedFor = async (link: DashboardAmazonSes, workspaceId: string): Promise<boolean> => {
  try {
    return await link.repaired(workspaceId)
  } catch (error) {
    log.warn('amazon_ses_not_repaired', { workspaceId, refusal: awsFailureOf(error).message })
    return false
  }
}

const sentOne = async (
  link: DashboardAmazonSes,
  download: DashboardFileFetch,
  letter: DashboardOutgoing,
  tracking: DashboardSendTracking,
): Promise<DashboardTransportResult> => {
  const { email } = letter
  const refusal = (code: string): DashboardTransportResult => refusedWith(amazonSesReasonOf(code))
  if (email.scheduledAt !== null) return refusal(AMAZON_SES_CODES.NOT_HELD)
  const known = link.sends.of(email.id)
  if (known) return known
  const { headers, refused } = amazonSesHeadersOf(letter)
  if (refused) return refusedWith(refused)
  if (!(await link.senderOf(email.workspaceId, email.domain))) {
    return refusal(AMAZON_SES_CODES.NO_SENDER)
  }
  const waits = letterCanWait(letter)
  return link.sends.once(
    { id: email.id, place: link.region, asked: !waits, heard: true, trace: null },
    async () => {
      const { files, problem } = await letterFilesRead(
        letter.files,
        download,
        AMAZON_SES_FILES_MAX_BYTES,
      )
      if (problem) return refusal(AMAZON_SES_FILE_CODES[problem])
      const body = await wireOf(link, letter, headers, files, tracking)
      const handing: AmazonSesHanding = {
        letterId: email.id,
        workspaceId: email.workspaceId,
        sender: email.domain,
        waits,
        isBroadcast: Boolean(email.broadcastId),
      }
      const first = await handed(link, handing, body)
      const again = first.lost && (await repairedFor(link, email.workspaceId))
      return again ? (await handed(link, handing, body)).result : first.result
    },
  )
}

export const amazonSesDeliver =
  (link: DashboardAmazonSes, download: DashboardFileFetch): NonNullable<DashboardPorts['deliver']> =>
  async (letter, tracking) => {
    await link.ready(letter.email.workspaceId)
    return sentOne(link, download, letter, tracking)
  }

export const amazonSesDeliverMany =
  (
    link: DashboardAmazonSes,
    download: DashboardFileFetch,
  ): NonNullable<DashboardPorts['deliverMany']> =>
  async (batch, tracking) => {
    const [first] = batch
    if (!first) return []
    await link.ready(first.email.workspaceId)
    return inLanes(batch, await link.pace.lanes(), (letter) =>
      sentOne(link, download, letter, tracking),
    )
  }

const canSendAs = async (
  { region }: DashboardAmazonSes,
  store: DashboardStore,
  from: string,
): Promise<boolean> => {
  const name = senderDomainName(from)
  if (!name) return false
  const held = await store.findMany(DASHBOARD_COLLECTIONS.DOMAINS, DASHBOARD_DOMAIN_NAME_FIELD, name)
  return held.some(
    ({ platformDomainId, status }) =>
      status === DASHBOARD_DOMAIN_STATUSES.VERIFIED &&
      amazonSesPlaceOf(platformDomainId)?.region === region,
  )
}

export const amazonSesMail =
  (link: DashboardAmazonSes, env: DashboardEnv, store: DashboardStore) =>
  async (mail: DashboardSystemMail): Promise<DashboardTransportResult> => {
    const from = env.MAIL_FROM ?? ''
    if (!(await canSendAs(link, store, from))) {
      return refusedWith(amazonSesReasonOf(AMAZON_SES_CODES.NO_SENDER))
    }
    const replyTo = mail.replyTo ?? env.SUPPORT_EMAIL?.trim()
    const handing: AmazonSesHanding = {
      letterId: null,
      workspaceId: null,
      sender: senderDomainName(from),
      waits: false,
      isBroadcast: false,
    }
    const { result } = await handed(link, handing, {
      FromEmailAddress: mailboxOf(from),
      Destination: { ToAddresses: [mail.to] },
      ...(replyTo ? { ReplyToAddresses: [mailboxOf(replyTo)] } : {}),
      Content: {
        Simple: {
          Subject: textOf(oneLine(mail.subject)),
          Body: {
            Text: textOf(mail.text),
            ...(mail.html ? { Html: textOf(mail.html) } : {}),
          },
          Headers: Object.entries(AMAZON_SES_AUTO_HEADERS).map(([Name, Value]) => ({
            Name,
            Value,
          })),
        },
      },
    })
    return result
  }
