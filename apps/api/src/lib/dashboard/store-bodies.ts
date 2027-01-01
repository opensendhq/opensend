import {
  DASHBOARD_BODY_APART_FROM,
  DASHBOARD_BODY_COLLECTIONS,
  DASHBOARD_BODY_KEY_JOIN,
  DASHBOARD_BODY_LANES,
  DASHBOARD_BODY_LATE,
  DASHBOARD_BODY_LOST,
  DASHBOARD_BODY_PATIENCE_MS,
  DASHBOARD_BODY_TYPE,
} from '#api/constants/dashboard-bodies'
import { DASHBOARD_BODY_FIELDS, DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_TEXT_UNCOUNTED } from '#api/constants/dashboard-text'
import { inLanes } from '#api/lib/dashboard/lanes'
import { charactersOf } from '#api/lib/dashboard/letter-size'
import { bodiesPrefixOf, bodyRead } from '#api/lib/dashboard/mail-body'
import { retried } from '#api/lib/dashboard/retried'
import { hashOfBytes } from '#api/lib/dashboard/seal'
import { createLog } from '#api/lib/log'
import type {
  DashboardAmendment,
  DashboardLetterParts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardFilesPort } from '#api/types/interfaces/dashboard-images'
import type { DashboardMailRow, DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_LOG_SCOPE)

const slept = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

const inTime = async <Answer>(work: Promise<Answer>): Promise<Answer> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(DASHBOARD_BODY_LATE)), DASHBOARD_BODY_PATIENCE_MS)
  })
  try {
    return await Promise.race([work, late])
  } finally {
    clearTimeout(timer)
  }
}

const hasBodies = (collection: DashboardCollection): boolean =>
  DASHBOARD_BODY_COLLECTIONS.includes(collection)

const mailPrefixOf = (collection: DashboardCollection, workspaceId: string, id: string): string =>
  [`${bodiesPrefixOf(workspaceId)}${collection}`, id, ''].join(DASHBOARD_BODY_KEY_JOIN)

const isWithout = (without: readonly string[] = []): boolean =>
  DASHBOARD_BODY_FIELDS.every((field) => without.includes(field))

const namesBody = ({ set = {} }: DashboardAmendment): boolean =>
  DASHBOARD_BODY_FIELDS.some((field) => field in set)

const inline = <Row extends DashboardMailRow>(row: Row): Row =>
  row.bodyKey ? { ...row, bodyKey: null } : row

export const storeWithBodies = (
  store: DashboardStore,
  files: DashboardFilesPort,
  apartFrom: number = DASHBOARD_BODY_APART_FROM,
): DashboardStore => {
  const mailApart = async <Row extends DashboardMailRow>(
    collection: DashboardCollection,
    row: Row,
    isNew: boolean,
  ): Promise<Row> => {
    const { html = null, text = null, workspaceId, id } = row
    if (html === null && text === null) return row
    if (charactersOf(row) < apartFrom) return inline(row)
    const bytes = new TextEncoder().encode(JSON.stringify({ html, text }))
    try {
      const key = `${mailPrefixOf(collection, workspaceId, id)}${await hashOfBytes(bytes)}`
      if (isNew || row.bodyKey !== key) {
        await inTime(files.put(key, bytes, DASHBOARD_BODY_TYPE))
        if (!DASHBOARD_TEXT_UNCOUNTED.includes(collection)) {
          store.growth.add(workspaceId, bytes.byteLength)
        }
      }
      return { ...row, html: null, text: null, bodyKey: key }
    } catch (cause) {
      log.error('body_kept_inline', { workspaceId, emailId: id, cause })
      return inline(row)
    }
  }

  const mailWhole = async (
    collection: DashboardCollection,
    row: DashboardMailRow,
  ): Promise<DashboardMailRow | null> => {
    const { bodyKey, workspaceId, id } = row
    if (!bodyKey) return row
    const parts = await retried({ sleep: slept }, () => inTime(bodyRead(files, bodyKey)))
    if (parts) return { ...row, html: row.html ?? parts.html, text: row.text ?? parts.text }
    const again = (await store.get(collection, workspaceId, id)) as DashboardMailRow | null
    if (!again) return null
    if (again.bodyKey !== bodyKey) return mailWhole(collection, again)
    log.error('body_lost', { workspaceId, emailId: id })
    throw new Error(DASHBOARD_BODY_LOST)
  }

  const apart = async <Name extends DashboardCollection>(
    collection: Name,
    row: DashboardRows[Name],
    isNew: boolean,
  ): Promise<DashboardRows[Name]> =>
    hasBodies(collection)
      ? ((await mailApart(collection, row as DashboardMailRow, isNew)) as DashboardRows[Name])
      : row

  const manyApart = async <Name extends DashboardCollection>(
    collection: Name,
    rows: DashboardRows[Name][],
    isNew: boolean,
  ): Promise<DashboardRows[Name][]> =>
    hasBodies(collection)
      ? inLanes(rows, DASHBOARD_BODY_LANES, (row) => apart(collection, row, isNew))
      : rows

  const whole = async <Name extends DashboardCollection>(
    collection: Name,
    row: DashboardRows[Name] | null,
  ): Promise<DashboardRows[Name] | null> =>
    row && hasBodies(collection)
      ? ((await mailWhole(collection, row as DashboardMailRow)) as DashboardRows[Name] | null)
      : row

  const manyWhole = async <Name extends DashboardCollection>(
    collection: Name,
    rows: DashboardRows[Name][],
  ): Promise<DashboardRows[Name][]> => {
    if (!hasBodies(collection)) return rows
    const found = await inLanes(rows, DASHBOARD_BODY_LANES, (row) => whole(collection, row))
    return found.flatMap((row) => row ?? [])
  }

  const withBodyOf = <Row>(kept: Row, given: Row): Row => {
    const { html, text } = given as DashboardLetterParts
    return { ...kept, html, text }
  }

  const bodyAmended = async <Name extends DashboardCollection>(
    collection: Name,
    workspaceId: string,
    id: string,
    change: DashboardAmendment,
  ): Promise<DashboardRows[Name] | null> => {
    const held = await whole(collection, await store.get(collection, workspaceId, id))
    if (!held) return null
    const next = { ...(held as DashboardMailRow), ...change.set } as DashboardMailRow
    const { html, text, bodyKey = null } = await mailApart(collection, next, false)
    const kept = await store.amend(collection, workspaceId, id, {
      ...change,
      set: { ...change.set, html, text, bodyKey },
    })
    return kept && withBodyOf(kept, next as DashboardRows[Name])
  }

  return {
    ...store,
    list: async (collection, query) => {
      const page = await store.list(collection, query)
      return isWithout(query.without)
        ? page
        : { ...page, rows: await manyWhole(collection, page.rows) }
    },
    rows: async (collection, query) => {
      const rows = await store.rows(collection, query)
      return isWithout(query.without) ? rows : manyWhole(collection, rows)
    },
    get: async (collection, workspaceId, id) =>
      whole(collection, await store.get(collection, workspaceId, id)),
    recent: async (collection, workspaceId, id) =>
      whole(collection, await store.recent(collection, workspaceId, id)),
    getMany: async (collection, workspaceId, ids, without) => {
      const rows = await store.getMany(collection, workspaceId, ids, without)
      return isWithout(without) ? rows : manyWhole(collection, rows)
    },
    find: async (collection, field, value) =>
      whole(collection, await store.find(collection, field, value)),
    findMany: async (collection, field, value) =>
      manyWhole(collection, await store.findMany(collection, field, value)),
    walk: async (collection, walk) => manyWhole(collection, await store.walk(collection, walk)),
    claimDue: async (collection, before, until, limit, step) =>
      manyWhole(collection, await store.claimDue(collection, before, until, limit, step)),
    put: async (collection, row) => {
      const kept = await store.put(collection, await apart(collection, row, true))
      return hasBodies(collection) ? withBodyOf(kept, row) : kept
    },
    putMany: async (collection, rows) =>
      store.putMany(collection, await manyApart(collection, rows, true)),
    insert: async (collection, row) => store.insert(collection, await apart(collection, row, true)),
    insertMany: async (collection, rows) =>
      store.insertMany(collection, await manyApart(collection, rows, true)),
    replace: async (collection, row, when) => {
      const kept = await store.replace(collection, await apart(collection, row, false), when)
      return kept && hasBodies(collection) ? withBodyOf(kept, row) : kept
    },
    replaceMany: async (collection, rows) =>
      store.replaceMany(collection, await manyApart(collection, rows, false)),
    amend: async (collection, workspaceId, id, change) =>
      hasBodies(collection) && namesBody(change)
        ? bodyAmended(collection, workspaceId, id, change)
        : whole(collection, await store.amend(collection, workspaceId, id, change)),
    remove: async (collection, workspaceId, id) => {
      const removed = await store.remove(collection, workspaceId, id)
      if (hasBodies(collection)) {
        await retried({ sleep: slept }, () =>
          files.removeUnder(mailPrefixOf(collection, workspaceId, id)),
        )
      }
      return removed
    },
    removeMany: async (collection, workspaceId, ids) => {
      const removed = await store.removeMany(collection, workspaceId, ids)
      if (hasBodies(collection)) {
        await inLanes(ids, DASHBOARD_BODY_LANES, (id) =>
          retried({ sleep: slept }, () =>
            files.removeUnder(mailPrefixOf(collection, workspaceId, id)),
          ),
        )
      }
      return removed
    },
  }
}
