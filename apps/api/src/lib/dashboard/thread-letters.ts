import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_REFERENCES_HEADER,
  DASHBOARD_REPLY_HEADER,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_EMAIL_DIRECTION_FIELD,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_THREAD_ID_FIELD,
  DASHBOARD_THREAD_REFERENCES_LENGTH,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { emailSent } from '#api/lib/dashboard/emails'
import { notFound, refused } from '#api/lib/dashboard/errors'
import { lenientContentIds } from '#api/lib/dashboard/content-ids'
import { forwardedBody } from '#api/lib/dashboard/forward-body'
import { idempotent } from '#api/lib/dashboard/idempotency'
import { inboundFileMetaOf, inboundFilesOf } from '#api/lib/dashboard/inbound-files'
import { emailFilesOf, filesFreed, filesKept, filesNamed, filesRead } from '#api/lib/dashboard/inbox-files'
import { departureShown, sentJoined } from '#api/lib/dashboard/inbox-join'
import { joiningBy, threadAt } from '#api/lib/dashboard/inbox-rows'
import { threadEmailSummaryOf } from '#api/lib/dashboard/inbox-views'
import type { threadEmailSummary } from '#api/lib/dashboard/inbox-views'
import { refuseSandbox } from '#api/lib/dashboard/inbound'
import {
  inboxOfThread,
  refuseUnlessReading,
  threadNamed,
} from '#api/lib/dashboard/inbox-access'
import { refuseOtherDomain, senderDomainName } from '#api/lib/dashboard/sender'
import { retried } from '#api/lib/dashboard/retried'
import { tellerOf } from '#api/lib/dashboard/teller'
import { inboxSenderOf, withoutRepeats } from '#api/lib/dashboard/thread-people'
import { createLog } from '#api/lib/log'
import type { DashboardContext, DashboardEmailRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardAnsweredEmail,
  DashboardInboxEmailRow,
  DashboardInboxFile,
  DashboardInboxJoined,
  DashboardInboxLetter,
  DashboardInboxRow,
  DashboardInboxThreadRow,
  DashboardLetterBody,
  DashboardLetterCall,
  DashboardLetterDone,
  DashboardLetterFile,
  DashboardLetterReceipt,
  DashboardLetterShown,
} from '#api/types/interfaces/dashboard-inboxes'
import type { z } from 'zod'

const log = createLog(DASHBOARD_LOG_SCOPE)

const answeredFrom = async (
  { store }: DashboardContext,
  emailId: string,
  link: DashboardInboxEmailRow | null,
): Promise<DashboardAnsweredEmail> => {
  const [thread, inbox] = await Promise.all([
    link?.threadId ? threadAt(store, link.workspaceId, link.threadId) : null,
    link ? store.get(DASHBOARD_COLLECTIONS.INBOXES, link.workspaceId, link.inboxId) : null,
  ])
  if (!link || !thread || !inbox) throw notFound(DASHBOARD_OBJECTS.THREAD_EMAIL, emailId)
  return { inbox, thread, link }
}

const emailAt = (
  { store, actor }: DashboardContext,
  emailId: string,
): Promise<DashboardInboxEmailRow | null> =>
  store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, actor.workspaceId, emailId)

export const answeredEmail = async (
  context: DashboardContext,
  emailId: string,
): Promise<DashboardAnsweredEmail> => {
  refuseSandbox(context)
  return answeredFrom(context, emailId, await emailAt(context, emailId))
}

const newestArrived = async (
  { store }: DashboardContext,
  { workspaceId, id }: DashboardInboxThreadRow,
): Promise<DashboardInboxEmailRow | null> => {
  const [newest] = await store.rows(DASHBOARD_COLLECTIONS.INBOX_EMAILS, {
    workspaceId,
    filters: {
      [DASHBOARD_THREAD_ID_FIELD]: id,
      [DASHBOARD_EMAIL_DIRECTION_FIELD]: DASHBOARD_INBOX_DIRECTIONS.INBOUND,
    },
    limit: 1,
    offset: 0,
  })
  return newest ?? null
}

export const emailInThread = async (
  context: DashboardContext,
  threadId: string,
  emailId: string | undefined,
): Promise<DashboardAnsweredEmail> => {
  const thread = await threadNamed(context, threadId)
  await refuseOtherDomain(context, async () => (await inboxOfThread(context, thread)).domain)
  const arrived =
    emailId === undefined && thread.lastArrivedAt !== null
      ? await newestArrived(context, thread)
      : null
  const wanted = emailId ?? arrived?.id ?? thread.lastEmailId
  const answered = await answeredFrom(
    context,
    wanted,
    arrived ?? (await emailAt(context, wanted)),
  )
  if (answered.thread.id !== thread.id) throw notFound(DASHBOARD_OBJECTS.THREAD_EMAIL, wanted)
  return answered
}

export const threadHeadersOf = (
  inbox: DashboardInboxRow,
  threadId: string,
  link: DashboardInboxEmailRow | null,
): Record<string, string> => {
  const token = `<${threadId}@${inbox.domain}>`
  const known = [...new Set([...(link?.references ?? []), ...(link?.messageId ? [link.messageId] : [])])]
  const kept: string[] = []
  let room = DASHBOARD_THREAD_REFERENCES_LENGTH - token.length
  for (const id of known.filter((id) => id !== token).toReversed()) {
    room -= id.length + 1
    if (room < 0) break
    kept.unshift(id)
  }
  return {
    ...(link ? { [DASHBOARD_REPLY_HEADER]: kept.at(-1) ?? token } : {}),
    [DASHBOARD_REFERENCES_HEADER]: [token, ...kept].join(' '),
  }
}

const filesSettled = async (
  { store, ports }: DashboardContext,
  inbox: DashboardInboxRow,
  files: readonly DashboardLetterFile[],
): Promise<DashboardInboxFile[]> => {
  const fresh = files.flatMap(({ read, kept }) => (kept ? [] : [read]))
  const stored =
    (await filesKept(store, ports, inbox, fresh).catch(() => null)) ?? filesNamed(ports, fresh)
  const waiting = stored.values()
  return files.flatMap(({ kept }) => {
    const file = kept ?? waiting.next().value
    return file ? [file] : []
  })
}

const letterJoined = async (
  context: DashboardContext,
  inbox: DashboardInboxRow,
  letter: DashboardInboxLetter,
  email: DashboardEmailRow,
): Promise<DashboardInboxJoined> => {
  const { store, ports } = context
  const { workspaceId, id: emailId } = email
  const files = await filesSettled(context, inbox, letter.files)
  const joining = { ...joiningBy(context), threadId: letter.threadId, files }
  try {
    const joined = await sentJoined(tellerOf(context), email, joining)
    if (joined) return joined
  } catch (cause) {
    log.error('inbox_letter_unjoined', { workspaceId, emailId, cause })
  }
  await afterwards(undefined, 'inbox_letter_files', async () => {
    const known = new Set(letter.files.map(({ kept }) => kept?.id))
    const link = await retried(ports, () =>
      store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, workspaceId, emailId),
    )
    const fresh = link ? [] : files.filter(({ id }) => !known.has(id))
    await filesFreed(store, ports, inbox, fresh)
  })
  return departureShown(inbox, email, joining, ports.now())
}

export const reachedBy = <Letter extends DashboardLetterShown>(letter: Letter): Letter => {
  const [to = [], cc = [], bcc = []] = withoutRepeats(letter.to, letter.cc, letter.bcc)
  if (to.length === 0) throw refused(DASHBOARD_REFUSALS.REPLY_NO_RECIPIENT)
  return { ...letter, to, cc, bcc }
}

const withSafeIds = (letter: DashboardInboxLetter): DashboardInboxLetter => {
  const given = letter.files.map(({ read }) => read.contentId ?? undefined)
  const { html, ids } = lenientContentIds(letter.html ?? undefined, given)
  return {
    ...letter,
    html: html ?? null,
    files: letter.files.map(({ read, kept }, index) => {
      const contentId = ids[index] ?? null
      return { read: { ...read, contentId }, kept: kept ? { ...kept, contentId } : null }
    }),
  }
}

export const letterSent = async (
  context: DashboardContext,
  inbox: DashboardInboxRow,
  given: DashboardInboxLetter,
): Promise<DashboardInboxJoined> => {
  const letter = withSafeIds(reachedBy(given))
  const { to, cc, bcc } = letter
  const email = await emailSent(
    context,
    {
      from: inboxSenderOf(inbox),
      to,
      ...(cc.length > 0 ? { cc } : {}),
      ...(bcc.length > 0 ? { bcc } : {}),
      replyTo: inbox.address,
      subject: letter.subject,
      ...(letter.html ? { html: letter.html } : {}),
      ...(letter.text ? { text: letter.text } : {}),
      headers: letter.headers,
      ...(letter.files.length > 0
        ? { attachments: emailFilesOf(letter.files.map(({ read }) => read)) }
        : {}),
      ...(letter.key ? { idempotencyKey: letter.key } : {}),
    },
    { joins: false, emailId: letter.emailId },
  )
  return letterJoined(context, inbox, letter, email)
}

export const onceSent = async (
  context: DashboardContext,
  { name, input }: DashboardLetterCall,
  work: (key: string | null) => Promise<DashboardLetterDone>,
): Promise<z.input<typeof threadEmailSummary>> => {
  const guard = await idempotent<DashboardLetterReceipt<z.input<typeof threadEmailSummary>>>(
    context,
    name,
    input,
  )
  if (guard.replayed) {
    const { shown, forwards } = guard.replayed
    if (forwards) refuseUnlessReading(context)
    await refuseOtherDomain(context, () => senderDomainName(shown.from))
    return shown
  }
  const { joined, forwards } = await work(guard.dedupe).catch(async (cause: unknown) => {
    await guard.drop()
    throw cause
  })
  const shown = threadEmailSummaryOf(joined.link, joined.thread)
  await guard.keep({ shown, forwards })
  return shown
}

const originalFiles = async (
  { ports }: DashboardContext,
  files: readonly DashboardInboxFile[],
): Promise<DashboardLetterFile[]> => {
  const read = await filesRead(ports, files)
  if (!read) throw refused(DASHBOARD_REFUSALS.FORWARD_FILE)
  return read.flatMap((bytes, index) => {
    const kept = files[index]
    return kept ? [{ read: bytes, kept }] : []
  })
}

export const forwardParts = async (
  context: DashboardContext,
  link: DashboardInboxEmailRow,
  note: DashboardLetterBody,
  withFiles: boolean,
): Promise<DashboardLetterBody & Pick<DashboardInboxLetter, 'files'>> => {
  const { store } = context
  const { workspaceId, id } = link
  const arrived = link.direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND
  const [inbound, email] = await Promise.all([
    arrived ? store.get(DASHBOARD_COLLECTIONS.INBOUND, workspaceId, id) : null,
    arrived ? null : store.get(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, id),
  ])
  const original = inbound ?? email
  if (!original || (inbound?.bodyCause && !inbound.text && !inbound.html)) {
    throw refused(DASHBOARD_REFUSALS.FORWARD_BODY)
  }
  const files = inbound
    ? inboundFilesOf(inbound).map((file) => {
        const { id: fileId, filename, mimeType, size, contentId } = inboundFileMetaOf(file)
        return {
          id: fileId,
          filename,
          contentType: mimeType || null,
          size,
          contentId,
          key: file.key ?? null,
        }
      })
    : link.files
  const { html, text } = original
  return {
    ...(await forwardedBody(link, note, { html, text }, withFiles)),
    files: withFiles ? await originalFiles(context, files) : [],
  }
}
