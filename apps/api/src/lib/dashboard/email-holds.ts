import {
  DASHBOARD_EMAIL_SENT_DETAIL,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_LOG_SCOPE,
} from '#api/constants/dashboard'
import {
  DASHBOARD_EMAIL_DUE_DETAIL,
  DASHBOARD_EMAIL_FILES_GONE,
  DASHBOARD_EMAIL_HANDED_DETAIL,
  DASHBOARD_EMAIL_TOPIC_GONE,
  DASHBOARD_EMAIL_UNREACHED,
  DASHBOARD_HELD_FILE_TYPE,
  DASHBOARD_HELD_FILES_JOIN,
  DASHBOARD_HELD_FILES_ROOT,
  DASHBOARD_HELD_GIVE_UP_MS,
  DASHBOARD_HELD_LEASE_MS,
  DASHBOARD_HELD_ORPHAN_MS,
  DASHBOARD_HELD_PER_TICK,
  DASHBOARD_HELD_RETRY_MS,
} from '#api/constants/dashboard-email-holds'
import { DASHBOARD_EMAIL_STATUS_RANK } from '#api/constants/dashboard-platform'
import { DASHBOARD_REFUSAL_DETAILS } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MODES,
  DASHBOARD_REFUSALS,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { heldNoted } from '#api/lib/dashboard/automation-cap'
import { emailEventOf, recipientsOf } from '#api/lib/dashboard/email-shape'
import { topicApplied } from '#api/lib/dashboard/email-topic'
import { dashboardErrorOf } from '#api/lib/dashboard/errors'
import { handOver } from '#api/lib/dashboard/hand-over'
import { countMetric } from '#api/lib/dashboard/metrics'
import { uncountEmails } from '#api/lib/dashboard/plan-usage'
import { sandboxDrawn, settleSandboxEmails } from '#api/lib/dashboard/sandbox'
import { emitWebhookEvent } from '#api/lib/dashboard/webhook-delivery'
import { createLog } from '#api/lib/log'
import type {
  DashboardContext,
  DashboardEmailDraft,
  DashboardEmailFile,
  DashboardEmailRow,
  DashboardOutgoing,
  DashboardPorts,
  DashboardSendTracking,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardHeldEmailRow,
  DashboardHeldFile,
  DashboardHeldHandOver,
  DashboardHeldLetter,
  DashboardHeldLook,
} from '#api/types/interfaces/dashboard-email-holds'
import type { DashboardHandOver } from '#api/types/interfaces/dashboard-images'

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
  hold: DashboardHeldEmailRow,
  now: number,
  dueAt: number,
): Promise<DashboardHeldEmailRow> =>
  store.put(DASHBOARD_COLLECTIONS.HELD_EMAILS, { ...hold, updatedAt: now, dueAt })

const givenBack = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
  count: number,
): Promise<void> => {
  if (count <= 0) return
  if (email.mode === DASHBOARD_MODES.TEST) {
    await sandboxDrawn(store, ports, email.workspaceId, -count)
    return
  }
  await uncountEmails(store, ports, email.workspaceId, DASHBOARD_LIMIT_IDS.TRANSACTIONAL, {
    id: email.id,
    count,
  })
}

const handOverTried = async (
  store: DashboardStore,
  ports: DashboardPorts,
  letter: DashboardOutgoing,
  tracking: DashboardSendTracking,
): Promise<DashboardHandOver | null> => {
  try {
    return await handOver(store, ports, letter, tracking)
  } catch (cause) {
    if (dashboardErrorOf(cause).kind === DASHBOARD_ERROR_CODES.UNAVAILABLE) return null
    throw cause
  }
}

const waitsForService = (ports: DashboardPorts, email: DashboardEmailRow): boolean =>
  email.mode !== DASHBOARD_MODES.TEST && !ports.deliver

const trackingOf = async (
  store: DashboardStore,
  email: DashboardEmailRow,
): Promise<DashboardSendTracking> => {
  const found = await store.list(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId: email.workspaceId,
    filters: { name: email.domain },
    limit: 1,
    offset: 0,
  })
  const [domain] = found.rows
  return { opens: domain?.openTracking ?? false, clicks: domain?.clickTracking ?? false }
}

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

export const heldEmailMoved = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
): Promise<boolean> => {
  const hold = await store.get(DASHBOARD_COLLECTIONS.HELD_EMAILS, email.workspaceId, email.id)
  if (!hold) return false
  await holdLater(store, hold, ports.now(), email.scheduledAt ?? ports.now())
  return true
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
): Promise<DashboardHeldHandOver> => {
  const now = ports.now()
  const email = await store.put(DASHBOARD_COLLECTIONS.EMAILS, {
    ...row,
    updatedAt: now,
    status: DASHBOARD_EMAIL_STATUSES.FAILED,
    events: [...row.events, { type: DASHBOARD_EMAIL_STATUSES.FAILED, at: now, detail }],
  })
  await holdRemoved(store, ports, hold)
  await givenBack(store, ports, email, hold.counted)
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
  await holdRemoved(store, ports, hold)
  await givenBack(store, ports, email, hold.counted - recipientsOf(email))
  if (email.mode === DASHBOARD_MODES.TEST) {
    await settleSandboxEmails(store, ports, [email])
  } else {
    await countMetric(store, now, email.workspaceId, email.domain, { sent: recipientsOf(email) })
    await heldNoted(store, email, email.updatedAt, now)
  }
  return { email, sent: true }
}

const wentOut = (email: DashboardEmailRow): boolean =>
  email.status !== DASHBOARD_EMAIL_STATUSES.FAILED &&
  email.status !== DASHBOARD_EMAIL_STATUSES.CANCELED &&
  DASHBOARD_EMAIL_STATUS_RANK[email.status] >
    DASHBOARD_EMAIL_STATUS_RANK[DASHBOARD_EMAIL_STATUSES.QUEUED]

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

const heldSent = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardEmailRow,
  hold: DashboardHeldEmailRow,
  letter: DashboardHeldLetter,
  now: number,
): Promise<DashboardHeldHandOver | null> => {
  if (waitsForService(ports, row)) {
    await holdLater(store, hold, now, now + DASHBOARD_HELD_RETRY_MS)
    return null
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
  const attempt = await handOverTried(store, ports, outgoing, await trackingOf(store, row))
  if (!attempt || attempt.handed?.unreachable) {
    if (now - (row.scheduledAt ?? now) < DASHBOARD_HELD_GIVE_UP_MS) {
      await holdLater(store, hold, now, now + DASHBOARD_HELD_RETRY_MS)
      return null
    }
    return heldFailed(store, ports, row, hold, DASHBOARD_EMAIL_UNREACHED)
  }
  const { letter: sent, handed } = attempt
  if (handed && !handed.accepted) {
    const refusal = DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.SEND_REFUSED].message
    return heldFailed(store, ports, row, hold, handed.detail || refusal)
  }
  const status = handed?.status ?? DASHBOARD_EMAIL_STATUSES.QUEUED
  const email = await store.put(DASHBOARD_COLLECTIONS.EMAILS, {
    ...row,
    updatedAt: now,
    html: sent.email.html,
    providerId: handed?.providerId ?? null,
    status,
    events:
      status === row.status
        ? row.events
        : [...row.events, { type: status, at: now, detail: DASHBOARD_EMAIL_SENT_DETAIL }],
  })
  return heldSettled(store, ports, email, hold, now)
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
  if (waitsForService(ports, row)) {
    await holdLater(store, hold, now, now + DASHBOARD_HELD_RETRY_MS)
    return null
  }
  const look = await heldLook(store, ports, row, hold)
  if (!look.letter) {
    return heldFailed(store, ports, row, hold, look.unsent ?? DASHBOARD_EMAIL_TOPIC_GONE)
  }
  const { letter } = look
  const held = await store.put(DASHBOARD_COLLECTIONS.HELD_EMAILS, {
    ...hold,
    updatedAt: now,
    letter,
  })
  const checked = await store.put(DASHBOARD_COLLECTIONS.EMAILS, {
    ...row,
    updatedAt: now,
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
  })
  return heldSent(store, ports, checked, held, letter, now)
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
  if (hold.letter === null) return heldFirstLook(store, ports, row, hold, now)
  if (row.providerId === null && row.status === DASHBOARD_EMAIL_STATUSES.QUEUED) {
    return heldSent(store, ports, row, hold, hold.letter, now)
  }
  if (row.providerId === null && wentOut(row)) return heldSettled(store, ports, row, hold, now)
  await holdRemoved(store, ports, hold)
  return null
}

export const handOverHeldEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.HELD_EMAILS,
    now,
    now + DASHBOARD_HELD_LEASE_MS,
    DASHBOARD_HELD_PER_TICK,
  )
  for (const hold of due) {
    try {
      await heldEmailHandedOver(store, ports, hold)
    } catch (error) {
      log.error('held_email_failed', {
        emailId: hold.id,
        workspaceId: hold.workspaceId,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }
  return due.length
}
