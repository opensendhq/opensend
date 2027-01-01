import {
  DASHBOARD_EMAIL_SENT_DETAIL,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_SENDER_LOOK_MS,
} from '#api/constants/dashboard'
import {
  DASHBOARD_EMAIL_DUE_DETAIL,
  DASHBOARD_EMAIL_FILES_GONE,
  DASHBOARD_EMAIL_HANDED_DETAIL,
  DASHBOARD_EMAIL_SENDER_GONE,
  DASHBOARD_EMAIL_TOPIC_GONE,
  DASHBOARD_EMAIL_UNREACHED,
  DASHBOARD_HELD_FILE_TYPE,
  DASHBOARD_HELD_FILES_JOIN,
  DASHBOARD_HELD_FILES_ROOT,
  DASHBOARD_HELD_GIVE_UP_MS,
  DASHBOARD_HELD_LANES,
  DASHBOARD_HELD_LEASE_MS,
  DASHBOARD_HELD_ORPHAN_MS,
  DASHBOARD_HELD_PER_TICK,
  DASHBOARD_HELD_RETRY_MS,
  DASHBOARD_HELD_ROUNDS_MAX,
  DASHBOARD_HELD_TICK_MS,
} from '#api/constants/dashboard-email-holds'
import { DASHBOARD_EMAIL_STATUS_RANK } from '#api/constants/dashboard-platform'
import { DASHBOARD_REFUSAL_DETAILS } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MODES,
  DASHBOARD_REFUSALS,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { heldNoted } from '#api/lib/dashboard/automation-cap'
import { countedOf, emailEventOf, recipientsOf } from '#api/lib/dashboard/email-shape'
import { topicApplied } from '#api/lib/dashboard/email-topic'
import { handOver } from '#api/lib/dashboard/hand-over'
import { sentJoined } from '#api/lib/dashboard/inbox-join'
import { countMetric } from '#api/lib/dashboard/metrics'
import { lateCounted, uncountEmail } from '#api/lib/dashboard/plan-usage'
import { listedOutcomes } from '#api/lib/dashboard/recipient-outcomes'
import { movedOnAt } from '#api/lib/dashboard/row-text'
import { sandboxDrawn, settleSandboxEmails } from '#api/lib/dashboard/sandbox'
import { senderAwaited, senderVerified } from '#api/lib/dashboard/sender'
import { tellerFrom } from '#api/lib/dashboard/teller'
import { waitReasonOf } from '#api/lib/dashboard/transport-result'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import { emitWebhookEvent } from '#api/lib/dashboard/webhook-delivery'
import { createLog } from '#api/lib/log'
import type {
  DashboardContext,
  DashboardEmailDraft,
  DashboardEmailFile,
  DashboardEmailRow,
  DashboardOutgoing,
  DashboardPorts,
  DashboardStore,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardHeldEmailRow,
  DashboardHeldFile,
  DashboardHeldHandOver,
  DashboardHeldHeaders,
  DashboardHeldLook,
  DashboardHeldSender,
} from '#api/types/interfaces/dashboard-email-holds'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const holdsFiles = (ports: DashboardPorts, files: DashboardEmailFile[]): boolean =>
  ports.files !== null || files.every((file) => !file.content)

export const heldFilesPrefixOf = (workspaceId: string): string =>
  [DASHBOARD_HELD_FILES_ROOT, workspaceId, ''].join(DASHBOARD_HELD_FILES_JOIN)

const heldKeyOf = (email: DashboardEmailRow, index: number): string =>
  `${heldFilesPrefixOf(email.workspaceId)}${[email.id, String(index)].join(DASHBOARD_HELD_FILES_JOIN)}`

const heldFilesKept = async (
  ports: DashboardPorts,
  email: DashboardEmailRow,
  files: DashboardEmailFile[],
): Promise<DashboardHeldFile[]> => {
  const storage = ports.files
  const encoder = new TextEncoder()
  const kept: DashboardHeldFile[] = []
  for (const [index, file] of files.entries()) {
    const key = storage && file.content ? heldKeyOf(email, index) : null
    if (storage && key && file.content) {
      await storage.put(key, encoder.encode(file.content), DASHBOARD_HELD_FILE_TYPE)
    }
    kept.push({
      filename: file.filename,
      contentType: file.contentType ?? null,
      path: file.path ?? null,
      contentId: file.contentId ?? null,
      key,
    })
  }
  return kept
}

const heldFilesRead = async (
  ports: DashboardPorts,
  files: DashboardHeldFile[],
): Promise<DashboardEmailFile[] | null> => {
  const read: DashboardEmailFile[] = []
  for (const file of files) {
    const named = {
      filename: file.filename,
      ...(file.contentType ? { contentType: file.contentType } : {}),
      ...(file.contentId ? { contentId: file.contentId } : {}),
    }
    if (file.path) {
      read.push({ ...named, path: file.path })
      continue
    }
    const stored = file.key ? await ports.files?.get(file.key) : null
    if (!stored) return null
    read.push({ ...named, content: await new Response(stored.body).text() })
  }
  return read
}

const holdRemoved = async (
  store: DashboardStore,
  ports: DashboardPorts,
  hold: DashboardHeldEmailRow,
): Promise<void> => {
  await store.remove(DASHBOARD_COLLECTIONS.HELD_EMAILS, hold.workspaceId, hold.id)
  const keys = hold.files.flatMap((file) => (file.key ? [file.key] : []))
  if (keys.length === 0) return
  try {
    await ports.files?.remove(keys)
  } catch (error) {
    log.error('held_files_not_removed', {
      emailId: hold.id,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

const holdLater = (
  store: DashboardStore,
  hold: Pick<DashboardHeldEmailRow, 'id' | 'workspaceId'>,
  now: number,
  dueAt: number,
): Promise<boolean> =>
  store.adjust(DASHBOARD_COLLECTIONS.HELD_EMAILS, hold.workspaceId, hold.id, {
    at: now,
    set: { dueAt },
  })

const heldAgain = async (
  store: DashboardStore,
  ports: DashboardPorts,
  hold: DashboardHeldEmailRow,
  now: number,
): Promise<null> => {
  const email = await store.get(DASHBOARD_COLLECTIONS.EMAILS, hold.workspaceId, hold.id)
  if (email?.status !== DASHBOARD_EMAIL_STATUSES.SCHEDULED) {
    await holdRemoved(store, ports, hold)
    return null
  }
  await store.adjust(DASHBOARD_COLLECTIONS.HELD_EMAILS, hold.workspaceId, hold.id, {
    at: now,
    set: { letter: null, dueAt: email.scheduledAt ?? now },
  })
  return null
}

const waitsForService = (ports: DashboardPorts, email: DashboardEmailRow): boolean =>
  email.mode !== DASHBOARD_MODES.TEST && !ports.deliver

export const emailHeld = async (
  context: DashboardContext,
  draft: DashboardEmailDraft,
): Promise<void> => {
  const { email, files, dedupe } = draft.letter
  const now = context.ports.now()
  const counted = recipientsOf(email)
  await context.store.put(DASHBOARD_COLLECTIONS.HELD_EMAILS, {
    id: email.id,
    workspaceId: email.workspaceId,
    createdAt: now,
    updatedAt: now,
    dueAt: email.scheduledAt,
    topicId: email.topicId,
    html: draft.written.html,
    text: draft.written.text,
    files: await heldFilesKept(context.ports, email, files),
    dedupe: dedupe ?? null,
    counted,
    letter: null,
  })
  if (email.mode === DASHBOARD_MODES.TEST) {
    await sandboxDrawn(context.store, context.ports, email.workspaceId, counted)
  }
}

export const heldEmailMoved = (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
): Promise<boolean> => {
  const now = ports.now()
  return holdLater(store, email, now, email.scheduledAt ?? now)
}

export const heldEmailDropped = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
): Promise<void> => {
  const hold = await store.get(DASHBOARD_COLLECTIONS.HELD_EMAILS, email.workspaceId, email.id)
  if (hold) await holdRemoved(store, ports, hold)
}

export const removeHeldFilesOf = async (
  ports: DashboardPorts,
  workspaceId: string,
): Promise<number> => (await ports.files?.removeUnder(heldFilesPrefixOf(workspaceId))) ?? 0

const heldFailed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardEmailRow,
  hold: DashboardHeldEmailRow,
  detail: string,
  listed: Pick<DashboardEmailRow, 'outcomes'> = {},
): Promise<DashboardHeldHandOver | null> => {
  const now = ports.now()
  const email = await store.amend(DASHBOARD_COLLECTIONS.EMAILS, row.workspaceId, row.id, {
    at: now,
    when: { status: row.status, scheduledAt: row.scheduledAt },
    set: {
      ...listed,
      status: DASHBOARD_EMAIL_STATUSES.FAILED,
      events: [...row.events, { type: DASHBOARD_EMAIL_STATUSES.FAILED, at: now, detail }],
    },
  })
  if (!email) return heldAgain(store, ports, hold, now)
  await holdRemoved(store, ports, hold)
  await uncountEmail(store, ports, email, hold.counted)
  await emitWebhookEvent(
    store,
    ports,
    email.workspaceId,
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED,
    ports.id(DASHBOARD_ID_PREFIXES.EVENT),
    emailEventOf(email, detail),
  )
  return { email, sent: false }
}

const heldSettled = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
  hold: DashboardHeldEmailRow,
  now: number,
): Promise<DashboardHeldHandOver> => {
  const sent = countedOf(email)
  await holdRemoved(store, ports, hold)
  await uncountEmail(store, ports, email, hold.counted - sent)
  if (email.countsLater && sent > 0) await lateCounted(store, ports, email, sent)
  if (email.mode === DASHBOARD_MODES.TEST) {
    await settleSandboxEmails(store, ports, [email])
  } else {
    await countMetric(store, now, email.workspaceId, email.domain, { sent })
    await heldNoted(store, email, Math.min(email.updatedAt, now), now)
  }
  return { email, sent: true }
}

const heldDeparted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
  hold: DashboardHeldEmailRow,
  now: number,
): Promise<DashboardHeldHandOver> => {
  await afterwards(undefined, 'held_joined', () => sentJoined(tellerFrom(store, ports), email))
  return heldSettled(store, ports, email, hold, now)
}

const wentOut = ({ providerId, status }: DashboardEmailRow): boolean => {
  const { CANCELED, FAILED, QUEUED } = DASHBOARD_EMAIL_STATUSES
  if (status === FAILED || status === CANCELED) return false
  const [rank, queued] = [DASHBOARD_EMAIL_STATUS_RANK[status], DASHBOARD_EMAIL_STATUS_RANK[QUEUED]]
  return rank > queued || (rank === queued && providerId !== null)
}

const heldLook = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardEmailRow,
  hold: DashboardHeldEmailRow,
): Promise<DashboardHeldLook> => {
  if (!row.topicId) {
    return {
      letter: {
        to: row.to,
        cc: row.cc,
        bcc: row.bcc,
        html: hold.html,
        text: hold.text,
        headers: row.headers,
        note: '',
      },
      unsent: null,
    }
  }
  const topic = await store.get(DASHBOARD_COLLECTIONS.TOPICS, row.workspaceId, row.topicId)
  if (!topic) return { letter: null, unsent: DASHBOARD_EMAIL_TOPIC_GONE }
  const topical = await topicApplied(store, ports, topic, {
    topicId: topic.id,
    to: row.to,
    cc: row.cc,
    bcc: row.bcc,
    html: hold.html,
    text: hold.text,
    headers: row.headers,
  })
  if (topical.unsent !== null) return { letter: null, unsent: topical.unsent }
  return {
    letter: {
      to: topical.to,
      cc: topical.cc,
      bcc: topical.bcc,
      html: topical.html,
      text: topical.text,
      headers: topical.headers,
      note: topical.note,
    },
    unsent: null,
  }
}

const heldKept = async (
  store: DashboardStore,
  row: DashboardEmailRow,
  html: string | null,
  handed: DashboardTransportResult | undefined,
  now: number,
): Promise<DashboardEmailRow | null> => {
  const status = handed?.status ?? DASHBOARD_EMAIL_STATUSES.QUEUED
  const set = { ...(html === row.html ? {} : { html }), ...(handed?.providerId ? { providerId: handed.providerId } : {}) }
  const kept = await store.amend(DASHBOARD_COLLECTIONS.EMAILS, row.workspaceId, row.id, {
    at: now,
    when: { status: row.status },
    set: {
      ...set,
      status,
      events:
        status === row.status
          ? row.events
          : [
              ...row.events,
              { type: status, at: now, detail: handed?.detail || DASHBOARD_EMAIL_SENT_DETAIL },
            ],
    },
  })
  return (
    kept ??
    store.amend(DASHBOARD_COLLECTIONS.EMAILS, row.workspaceId, row.id, { at: now, set })
  )
}

const heldSender = async (
  store: DashboardStore,
  row: DashboardEmailRow,
  now: number,
): Promise<DashboardHeldSender> => {
  const domain = await senderVerified(store, row.workspaceId, row.from)
  if (domain || row.mode === DASHBOARD_MODES.TEST) return { domain, waits: false }
  const waited = now - (row.scheduledAt ?? now)
  return { domain, waits: await senderAwaited(store, row.workspaceId, row.from, waited) }
}

const heldWaits = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardEmailRow,
  hold: DashboardHeldEmailRow,
  { waits }: DashboardHeldSender,
  now: number,
): Promise<boolean> => {
  const forService = waitsForService(ports, row)
  if (!forService && !waits) return false
  const pause = forService ? DASHBOARD_HELD_RETRY_MS : DASHBOARD_SENDER_LOOK_MS
  await holdLater(store, hold, now, now + pause)
  return true
}

const heldSent = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardEmailRow,
  hold: DashboardHeldEmailRow,
  letter: DashboardHeldHeaders,
  { domain }: DashboardHeldSender,
  now: number,
): Promise<DashboardHeldHandOver | null> => {
  if (!domain && row.mode !== DASHBOARD_MODES.TEST) {
    return heldFailed(store, ports, row, hold, DASHBOARD_EMAIL_SENDER_GONE)
  }
  const files = await heldFilesRead(ports, hold.files)
  if (!files) return heldFailed(store, ports, row, hold, DASHBOARD_EMAIL_FILES_GONE)
  const outgoing: DashboardOutgoing = {
    email: { ...row, scheduledAt: null },
    headers: letter.headers,
    files,
    drawn: true,
    ...(hold.dedupe ? { dedupe: hold.dedupe } : {}),
  }
  const { letter: sent, handed } = await handOver(store, ports, outgoing, {
    opens: domain?.openTracking ?? false,
    clicks: domain?.clickTracking ?? false,
  })
  if (handed?.unreachable) {
    if (now - (row.scheduledAt ?? now) < DASHBOARD_HELD_GIVE_UP_MS) {
      await holdLater(store, hold, now, now + DASHBOARD_HELD_RETRY_MS)
      return null
    }
    return heldFailed(store, ports, row, hold, waitReasonOf(handed) ?? DASHBOARD_EMAIL_UNREACHED)
  }
  if (handed && !handed.accepted) {
    const refusal = DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.SEND_REFUSED].message
    const listed = handed.listed ? listedOutcomes(ports, row) : {}
    return heldFailed(store, ports, row, hold, handed.detail || refusal, listed)
  }
  const email = await heldKept(store, row, sent.email.html, handed, now)
  if (!email) {
    await holdRemoved(store, ports, hold)
    return null
  }
  return heldDeparted(store, ports, email, hold, now)
}

const heldFirstLook = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardEmailRow,
  hold: DashboardHeldEmailRow,
  now: number,
): Promise<DashboardHeldHandOver | null> => {
  if (row.status !== DASHBOARD_EMAIL_STATUSES.SCHEDULED) {
    await holdRemoved(store, ports, hold)
    return null
  }
  if (row.scheduledAt !== null && row.scheduledAt > now) {
    await holdLater(store, hold, now, row.scheduledAt)
    return null
  }
  const sender = await heldSender(store, row, now)
  if (await heldWaits(store, ports, row, hold, sender, now)) return null
  const look = await heldLook(store, ports, row, hold)
  if (!look.letter) {
    return heldFailed(store, ports, row, hold, look.unsent ?? DASHBOARD_EMAIL_TOPIC_GONE)
  }
  const { letter } = look
  const held = await store.replace(DASHBOARD_COLLECTIONS.HELD_EMAILS, {
    ...hold,
    updatedAt: now,
    letter: { headers: letter.headers },
  })
  if (!held) return null
  const checked = await store.replace(
    DASHBOARD_COLLECTIONS.EMAILS,
    {
      ...row,
      updatedAt: movedOnAt(now, row.updatedAt),
      to: letter.to,
      cc: letter.cc,
      bcc: letter.bcc,
      html: letter.html,
      text: letter.text,
      status: DASHBOARD_EMAIL_STATUSES.QUEUED,
      events: [
        ...row.events,
        {
          type: DASHBOARD_EMAIL_STATUSES.QUEUED,
          at: now,
          detail: [
            row.topicId ? DASHBOARD_EMAIL_HANDED_DETAIL : DASHBOARD_EMAIL_DUE_DETAIL,
            letter.note,
          ]
            .filter(Boolean)
            .join(' '),
        },
      ],
    },
    { status: DASHBOARD_EMAIL_STATUSES.SCHEDULED, scheduledAt: row.scheduledAt },
  )
  if (!checked) return heldAgain(store, ports, held, now)
  return heldSent(store, ports, checked, held, letter, sender, now)
}

export const heldEmailHandedOver = async (
  store: DashboardStore,
  ports: DashboardPorts,
  hold: DashboardHeldEmailRow,
): Promise<DashboardHeldHandOver | null> => {
  const now = ports.now()
  const row = await store.get(DASHBOARD_COLLECTIONS.EMAILS, hold.workspaceId, hold.id)
  if (!row) {
    if (now - hold.createdAt < DASHBOARD_HELD_ORPHAN_MS) {
      await holdLater(store, hold, now, now + DASHBOARD_HELD_RETRY_MS)
    } else {
      await holdRemoved(store, ports, hold)
    }
    return null
  }
  if (hold.letter === null || row.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED) {
    return heldFirstLook(store, ports, row, hold, now)
  }
  if (row.providerId === null && row.status === DASHBOARD_EMAIL_STATUSES.QUEUED) {
    const sender = await heldSender(store, row, now)
    if (await heldWaits(store, ports, row, hold, sender, now)) return null
    return heldSent(store, ports, row, hold, hold.letter, sender, now)
  }
  if (wentOut(row)) return heldDeparted(store, ports, row, hold, now)
  await holdRemoved(store, ports, hold)
  return null
}

export const handOverHeldEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const until = ports.now() + DASHBOARD_HELD_TICK_MS
  const turns = {
    lanes: ports.heldSchedule ? DASHBOARD_HELD_LANES : 1,
    until,
    now: ports.now,
  }
  const rounds = ports.heldSchedule ? DASHBOARD_HELD_ROUNDS_MAX : 1
  let handled = 0
  for (let round = 0; round < rounds && ports.now() < until; round += 1) {
    const now = ports.now()
    const due = await store.claimDue(
      DASHBOARD_COLLECTIONS.HELD_EMAILS,
      now,
      now + DASHBOARD_HELD_LEASE_MS,
      DASHBOARD_HELD_PER_TICK,
    )
    const left = await takeTurns(due, turns, (hold) => heldEmailHandedOver(store, ports, hold))
    await handBack(store, DASHBOARD_COLLECTIONS.HELD_EMAILS, left, ports.now)
    handled += due.length - left.length
    if (due.length < DASHBOARD_HELD_PER_TICK) break
  }
  return handled
}
