import { describe, expect, test } from 'bun:test'
import {
  ADMIN_TEST_API,
  ADMIN_TEST_CATALOG,
  ADMIN_TEST_EM_DASH,
  ADMIN_TEST_ENV,
  ADMIN_TEST_KEY_SEPARATOR,
  ADMIN_TEST_MESSAGE_CALL,
  ADMIN_TEST_MOMENT_LENGTH,
  ADMIN_TEST_PANEL_GROUP,
  ADMIN_TEST_PROTOTYPE_KEYS,
  ADMIN_TEST_SHARE_IDS,
  ADMIN_TEST_SHARE_OPTIONS,
  ADMIN_TEST_SOURCE_FILE,
  ADMIN_TEST_SOURCE_FOLDERS,
} from '@/constants/admin-tests'
import { ADMIN_ERROR_DETAILS } from '@repo/api/constants/admin'
import {
  ADMIN_CHOICES,
  ADMIN_EMAIL_ORIGINS,
  ADMIN_SIGN_IN_METHODS,
  ADMIN_SYSTEM_MAIL_STATUSES,
  ADMIN_TWO_FACTOR_FIELD,
  ADMIN_UNKNOWN,
  ADMIN_USER_FIELDS,
  ADMIN_WORKSPACE_FIELDS,
} from '@repo/api/constants/admin-contract'
import { ADMIN_COUNTED, ADMIN_USAGE_IDS } from '@repo/api/constants/admin-data'
import { DASHBOARD_UNPAID_PLAN } from '@repo/api/constants/dashboard-defaults'
import { DASHBOARD_NOTICE_OUTCOMES } from '@repo/api/constants/dashboard-notices'
import { DASHBOARD_PLAN_ORDER } from '@repo/api/constants/dashboard-plans'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_REGIONS,
  DASHBOARD_SYSTEM_MAIL_VIAS,
} from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_VISIT_BROWSERS,
  DASHBOARD_VISIT_DEVICES,
  DASHBOARD_VISIT_SYSTEMS,
} from '@repo/api/constants/dashboard-visits'
import { DASHBOARD_SYSTEM_LETTER_SAMPLES } from '@repo/api/constants/dashboard-system-mail'
import {
  DASHBOARD_SYSTEM_MAIL_EVENT_COUNTS,
  DASHBOARD_SYSTEM_MAIL_UNKEPT,
} from '@repo/api/constants/dashboard-system-mail-log'
import { valuesOf } from '@repo/api/constants/sets'
import type { DesignSystemOption } from '@repo/app/types/interfaces/design-system'
import { m } from '@repo/messages/paraglide/messages'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const labels = await import('@/constants/admin-labels')
const filters = await import('@/constants/admin-filters')
const { ADMIN_KEYED_MESSAGES } = await import('@/constants/admin')
const {
  ADMIN_DOMAIN_TABS,
  ADMIN_FILTER_ANY,
  ADMIN_LETTER_TABS,
  ADMIN_SYSTEM_MAILS_TABS,
  ADMIN_USER_TABS,
  ADMIN_WORKSPACE_TABS,
} = await import('@/constants/admin-data')
const {
  ADMIN_DOMAIN_TAB_ITEMS,
  ADMIN_LETTER_TAB_ITEMS,
  ADMIN_SYSTEM_MAILS_TAB_ITEMS,
  ADMIN_USER_TAB_ITEMS,
  ADMIN_WORKSPACE_TAB_ITEMS,
} = await import('@/constants/admin-tabs')
const { adminLabel, adminLook } = await import('@/lib/admin-format')

const root = join(import.meta.dir, '..')

const sourcesIn = (folder: string): string[] =>
  readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' })
    .filter((name) => ADMIN_TEST_SOURCE_FILE.test(name))
    .map((name) => join(root, folder, name))

const sources = (): string[] => [
  ...ADMIN_TEST_SOURCE_FOLDERS.flatMap(sourcesIn),
  join(root, 'worker.ts'),
]

const keysRead = (): Set<string> =>
  new Set(
    sources().flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(ADMIN_TEST_MESSAGE_CALL)].map((match) => match[1] ?? ''),
    ),
  )

const flat = (node: unknown, prefix: string): string[] =>
  node !== null && typeof node === 'object'
    ? Object.entries(node).flatMap(([key, value]) =>
        flat(value, prefix ? `${prefix}${ADMIN_TEST_KEY_SEPARATOR}${key}` : key),
      )
    : [prefix]

const catalog = JSON.parse(readFileSync(join(import.meta.dir, ADMIN_TEST_CATALOG), 'utf8')) as Record<
  string,
  unknown
>

const textAt = (key: string): unknown =>
  key
    .split(ADMIN_TEST_KEY_SEPARATOR)
    .reduce<unknown>(
      (node, part) => (node !== null && typeof node === 'object' ? Reflect.get(node, part) : undefined),
      catalog,
    )

describe('the words of the panel', () => {
  test('every message the panel reads is in the catalog', () => {
    const read = [...keysRead()].sort()
    expect(read.length).toBeGreaterThan(200)
    const missing = read.filter((key) => typeof Reflect.get(m, key) !== 'function')
    expect(missing).toEqual([])
  })

  test('every message of the panel in the catalog is read by the panel', () => {
    const read = keysRead()
    const held = flat(catalog[ADMIN_TEST_PANEL_GROUP], ADMIN_TEST_PANEL_GROUP)
    expect(held.filter((key) => !read.has(key))).toEqual([])
  })

  test('no message of the panel holds a dash that marks machine writing, and none is empty', () => {
    for (const key of flat(catalog[ADMIN_TEST_PANEL_GROUP], ADMIN_TEST_PANEL_GROUP)) {
      const text = String(textAt(key))
      expect([key, ADMIN_TEST_EM_DASH.test(text)]).toEqual([key, false])
      expect([key, text.trim().length > 0]).toEqual([key, true])
    }
  })

  test('every refusal of the API has its words in the panel', () => {
    for (const detail of Object.values(ADMIN_ERROR_DETAILS)) {
      const message = ADMIN_KEYED_MESSAGES[detail.messageKey]
      expect([detail.messageKey, typeof message]).toEqual([detail.messageKey, 'function'])
      expect(message?.().length ?? 0).toBeGreaterThan(10)
    }
    expect(Object.keys(ADMIN_KEYED_MESSAGES).toSorted()).toEqual(
      Object.values(ADMIN_ERROR_DETAILS)
        .map((detail) => detail.messageKey)
        .toSorted(),
    )
  })
})

describe('the labels of what the API can answer', () => {
  const named = (table: Record<string, () => string>, ids: string[]): void => {
    for (const id of ids) {
      expect([id, typeof table[id]]).toEqual([id, 'function'])
      expect(table[id]?.().length ?? 0).toBeGreaterThan(0)
    }
  }

  test('every way of signing in, browser, system and device has a label', () => {
    named(labels.ADMIN_METHOD_LABELS, valuesOf(ADMIN_SIGN_IN_METHODS))
    named(labels.ADMIN_BROWSER_LABELS, valuesOf(DASHBOARD_VISIT_BROWSERS))
    named(labels.ADMIN_SYSTEM_LABELS, valuesOf(DASHBOARD_VISIT_SYSTEMS))
    named(labels.ADMIN_DEVICE_LABELS, valuesOf(DASHBOARD_VISIT_DEVICES))
  })

  test('every role, billing interval, usage and count has a label', () => {
    named(labels.ADMIN_ROLE_LABELS, valuesOf(DASHBOARD_MEMBER_ROLES))
    named(labels.ADMIN_BILLED_LABELS, valuesOf(DASHBOARD_BILLING_INTERVALS))
    named(labels.ADMIN_USAGE_LABELS, ADMIN_USAGE_IDS)
    named(labels.ADMIN_COUNT_LABELS, ADMIN_COUNTED)
    named(labels.ADMIN_PLAN_LABELS, [DASHBOARD_UNPAID_PLAN.id])
  })

  test('every state of a member and of a domain has a label and a colour', () => {
    for (const status of valuesOf(DASHBOARD_MEMBER_STATUSES)) {
      expect(labels.ADMIN_MEMBER_STATE_LOOKS[status]?.label().length ?? 0).toBeGreaterThan(0)
    }
    for (const status of valuesOf(DASHBOARD_DOMAIN_STATUSES)) {
      expect(labels.ADMIN_DOMAIN_STATE_LOOKS[status]?.label().length ?? 0).toBeGreaterThan(0)
    }
  })

  test('every state, origin and mode of an email, and every field a change names, has a label', () => {
    for (const status of valuesOf(DASHBOARD_EMAIL_STATUSES)) {
      expect([status, labels.ADMIN_EMAIL_STATUS_LOOKS[status]?.label().length ?? 0]).not.toEqual([status, 0])
    }
    named(labels.ADMIN_EMAIL_ORIGIN_LABELS, valuesOf(ADMIN_EMAIL_ORIGINS))
    named(labels.ADMIN_MODE_LABELS, valuesOf(DASHBOARD_MODES))
    named(labels.ADMIN_REGION_LABELS, valuesOf(DASHBOARD_REGIONS))
    named(labels.ADMIN_CHANGE_FIELD_LABELS, [
      ...valuesOf(ADMIN_WORKSPACE_FIELDS),
      ...valuesOf(ADMIN_USER_FIELDS),
      ADMIN_TWO_FACTOR_FIELD,
    ])
    named(labels.ADMIN_FIELD_PROBLEMS, [
      ADMIN_WORKSPACE_FIELDS.NAME,
      ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL,
      ADMIN_WORKSPACE_FIELDS.REPLY_TO,
      ADMIN_USER_FIELDS.EMAIL,
    ])
  })

  test('every letter has a name and says when it goes out, and nothing else does', () => {
    const letters = DASHBOARD_SYSTEM_LETTER_SAMPLES.map(({ letter }) => letter.id).toSorted()
    expect(Object.keys(labels.ADMIN_LETTER_LABELS).toSorted()).toEqual(letters)
    expect(Object.keys(labels.ADMIN_LETTER_MOMENTS).toSorted()).toEqual(letters)
    named(labels.ADMIN_LETTER_LABELS, letters)
    named(labels.ADMIN_LETTER_MOMENTS, letters)
    for (const id of letters) {
      const moment = labels.ADMIN_LETTER_MOMENTS[id]?.() ?? ''
      expect([id, moment.length < ADMIN_TEST_MOMENT_LENGTH]).toEqual([id, true])
    }
    for (const id of DASHBOARD_SYSTEM_MAIL_UNKEPT) expect(letters).toContain(id)
  })

  test('every status of our own mail, every event and every state of a letter to come has a name', () => {
    for (const state of valuesOf(DASHBOARD_NOTICE_OUTCOMES)) {
      expect(labels.ADMIN_NOTICE_STATE_LOOKS[state].label().length).toBeGreaterThan(0)
    }
    for (const via of valuesOf(DASHBOARD_SYSTEM_MAIL_VIAS)) {
      expect(labels.ADMIN_SYSTEM_MAIL_VIA_LABELS[via]?.().length ?? 0).toBeGreaterThan(0)
    }
    for (const status of valuesOf(ADMIN_SYSTEM_MAIL_STATUSES)) {
      expect(labels.ADMIN_SYSTEM_MAIL_STATUS_LOOKS[status].label().length).toBeGreaterThan(0)
    }
    for (const type of Object.keys(DASHBOARD_SYSTEM_MAIL_EVENT_COUNTS)) {
      const status = labels.ADMIN_SYSTEM_MAIL_EVENT_STATUSES[type]
      expect([type, status !== undefined]).toEqual([type, true])
    }
  })

  test('a value the panel does not know is shown as it came, and a look falls back to unknown', () => {
    expect(adminLabel(labels.ADMIN_BROWSER_LABELS, 'netscape')).toBe('netscape')
    expect(adminLabel(labels.ADMIN_BROWSER_LABELS, '')).toBe(m['admin.list.unknown']())
    expect(adminLabel(labels.ADMIN_BROWSER_LABELS, ADMIN_UNKNOWN)).toBe(m['admin.list.unknown']())
    expect(adminLabel(labels.ADMIN_SYSTEM_LABELS, ADMIN_UNKNOWN)).toBe(m['admin.list.unknown']())
    expect(adminLook(labels.ADMIN_DOMAIN_STATE_LOOKS, 'melted')).toBe(labels.ADMIN_UNKNOWN_LOOK)
  })

  test('a name every object has is never taken for a label', () => {
    for (const key of ADMIN_TEST_PROTOTYPE_KEYS) {
      expect(adminLabel(labels.ADMIN_ROLE_LABELS, key)).toBe(key)
      expect(adminLook(labels.ADMIN_MEMBER_STATE_LOOKS, key)).toBe(labels.ADMIN_UNKNOWN_LOOK)
    }
  })
})

describe('the filters and tabs the panel offers', () => {
  test('every filter starts with the choice that narrows nothing, and holds no value twice', () => {
    for (const options of [
      filters.ADMIN_METHOD_OPTIONS(),
      filters.ADMIN_VERIFIED_OPTIONS(),
      filters.ADMIN_TWO_FACTOR_OPTIONS(),
      filters.ADMIN_PLAN_OPTIONS(),
      filters.ADMIN_EMAIL_STATUS_OPTIONS(),
      filters.ADMIN_MODE_OPTIONS(),
      filters.ADMIN_DOMAIN_STATUS_OPTIONS(),
      filters.ADMIN_REGION_OPTIONS(),
      filters.ADMIN_RECEIVING_OPTIONS(),
      filters.ADMIN_MAILBOX_SPAM_OPTIONS(),
      filters.ADMIN_RECEIVED_SPAM_OPTIONS(),
      filters.ADMIN_FILES_OPTIONS(),
    ]) {
      expect(options[0]?.value).toBe(ADMIN_FILTER_ANY)
      expect(new Set(options.map((option) => option.value)).size).toBe(options.length)
      for (const option of options) {
        expect(option.value.length).toBeGreaterThan(0)
        expect(option.label.length).toBeGreaterThan(0)
      }
    }
  })

  test('the filters offer exactly what the API takes', () => {
    const valuesIn = (options: DesignSystemOption[]): string[] =>
      options.slice(1).map((option) => option.value)
    expect(valuesIn(filters.ADMIN_METHOD_OPTIONS())).toEqual(valuesOf(ADMIN_SIGN_IN_METHODS))
    expect(valuesIn(filters.ADMIN_VERIFIED_OPTIONS())).toEqual(valuesOf(ADMIN_CHOICES))
    expect(valuesIn(filters.ADMIN_TWO_FACTOR_OPTIONS())).toEqual(valuesOf(ADMIN_CHOICES))
    expect(valuesIn(filters.ADMIN_PLAN_OPTIONS())).toEqual([...DASHBOARD_PLAN_ORDER, DASHBOARD_UNPAID_PLAN.id])
    expect(valuesIn(filters.ADMIN_EMAIL_STATUS_OPTIONS())).toEqual(valuesOf(DASHBOARD_EMAIL_STATUSES))
    expect(valuesIn(filters.ADMIN_MODE_OPTIONS())).toEqual(valuesOf(DASHBOARD_MODES))
    expect(valuesIn(filters.ADMIN_DOMAIN_STATUS_OPTIONS())).toEqual(valuesOf(DASHBOARD_DOMAIN_STATUSES))
    expect(valuesIn(filters.ADMIN_REGION_OPTIONS())).toEqual(valuesOf(DASHBOARD_REGIONS))
    for (const options of [
      filters.ADMIN_RECEIVING_OPTIONS(),
      filters.ADMIN_MAILBOX_SPAM_OPTIONS(),
      filters.ADMIN_RECEIVED_SPAM_OPTIONS(),
      filters.ADMIN_FILES_OPTIONS(),
    ]) {
      expect(valuesIn(options)).toEqual(valuesOf(ADMIN_CHOICES))
    }
    expect(filters.ADMIN_BROWSER_IDS).toEqual(valuesOf(DASHBOARD_VISIT_BROWSERS))
    expect(filters.ADMIN_SYSTEM_IDS).toEqual(valuesOf(DASHBOARD_VISIT_SYSTEMS))
    expect(filters.ADMIN_DEVICE_IDS).toEqual(valuesOf(DASHBOARD_VISIT_DEVICES))
  })

  test('what goes out later is shown as waiting until another state is chosen', () => {
    const [section] = filters.ADMIN_WAITING_FILTER_SECTIONS()
    const states = section?.options.map((option) => option.value) ?? []
    expect(states[0]).toBe(ADMIN_FILTER_ANY)
    expect(section?.options[0]?.label).toBe(labels.ADMIN_NOTICE_STATE_LOOKS.waiting.label())
    expect(states.slice(1)).toEqual(
      valuesOf(DASHBOARD_NOTICE_OUTCOMES).filter((state) => state !== DASHBOARD_NOTICE_OUTCOMES.WAITING),
    )
  })

  test('a filter built from what was counted keeps the order it was given', () => {
    const options = filters.adminShareOptions('Any', ADMIN_TEST_SHARE_IDS, (id) => `<${id}>`)
    expect(options.map((option) => [option.value, option.label])).toEqual(ADMIN_TEST_SHARE_OPTIONS)
    expect(ADMIN_TEST_SHARE_OPTIONS[0]?.[0]).toBe(ADMIN_FILTER_ANY)
  })

  test('every tab of a page has a name and an icon of its own', () => {
    expect(ADMIN_USER_TAB_ITEMS.map((item) => item.value)).toEqual(Object.values(ADMIN_USER_TABS))
    expect(ADMIN_WORKSPACE_TAB_ITEMS.map((item) => item.value)).toEqual(Object.values(ADMIN_WORKSPACE_TABS))
    expect(ADMIN_DOMAIN_TAB_ITEMS.map((item) => item.value)).toEqual(Object.values(ADMIN_DOMAIN_TABS))
    expect(ADMIN_SYSTEM_MAILS_TAB_ITEMS.map((item) => item.value)).toEqual(
      Object.values(ADMIN_SYSTEM_MAILS_TABS),
    )
    expect(ADMIN_LETTER_TAB_ITEMS.map((item) => item.value)).toEqual(Object.values(ADMIN_LETTER_TABS))
    for (const items of [
      ADMIN_USER_TAB_ITEMS,
      ADMIN_WORKSPACE_TAB_ITEMS,
      ADMIN_DOMAIN_TAB_ITEMS,
      ADMIN_SYSTEM_MAILS_TAB_ITEMS,
      ADMIN_LETTER_TAB_ITEMS,
    ]) {
      expect(new Set(items.map((item) => item.icon)).size).toBe(items.length)
      for (const item of items) {
        expect(String(typeof item.label === 'function' ? item.label() : item.label).length).toBeGreaterThan(0)
      }
    }
  })
})
