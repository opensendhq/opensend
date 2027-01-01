import { describe, expect, test } from 'bun:test'
import {
  ADMIN_TEST_API,
  ADMIN_TEST_ENV,
  ADMIN_TEST_LETTER,
  ADMIN_TEST_LETTER_FIGURES,
  ADMIN_TEST_LETTER_SEARCHES,
  ADMIN_TEST_MAIL_DAYS,
  ADMIN_TEST_MAIL_EVENT,
  ADMIN_TEST_MAIL_FIGURES,
  ADMIN_TEST_MAIL_LINES,
  ADMIN_TEST_MAIL_NONE,
  ADMIN_TEST_MAIL_PROBLEMS,
  ADMIN_TEST_MAIL_SUMMARY,
  ADMIN_TEST_MAIL_TOTALS,
  ADMIN_TEST_TOP_LETTERS,
  ADMIN_TEST_WAITING,
} from '@/constants/admin-tests'
import type { AdminFigure } from '@/types/interfaces/admin-data'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { DASHBOARD_NOTICE_OUTCOMES } from '@repo/api/constants/dashboard-notices'
import { fillPath } from '@repo/api/constants/paths'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { m } from '@repo/messages/paraglide/messages'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const { adminLetterFigures, adminMailFigures } = await import('@/lib/admin-figures')
const { adminLetterFacts } = await import('@/lib/admin-facts')
const { adminMoment } = await import('@/lib/admin-format')
const { adminLetterItem, adminSystemMailFeedItem, adminWaitingItem, adminWaitingPath } = await import('@/lib/admin-rows')
const mails = await import('@/lib/admin-system-mails')
const { ADMIN_LETTER_LABELS } = await import('@/constants/admin-labels')

const valuesIn = (figures: AdminFigure[]): string[] => figures.map(({ value }) => value)

describe('the figures of our own mail', () => {
  test('a problem is an email that bounced, failed, was held back or was marked as spam', () => {
    expect(mails.adminMailProblemCounts(ADMIN_TEST_MAIL_TOTALS)).toEqual(ADMIN_TEST_MAIL_PROBLEMS)
    expect(mails.adminMailProblems(ADMIN_TEST_MAIL_TOTALS)).toBe(3)
    expect(mails.adminMailProblemCounts(ADMIN_TEST_MAIL_NONE)).toEqual([])
    expect(mails.adminMailProblems(undefined)).toBe(0)
  })

  test('the overview counts what was sent, what became of it and what goes out later', () => {
    const figures = adminMailFigures(ADMIN_TEST_MAIL_SUMMARY)
    expect(valuesIn(figures)).toEqual(ADMIN_TEST_MAIL_FIGURES)
    expect(figures[0]?.detail).toContain('20')
    expect(figures[2]?.detail).toContain('50%')
    expect(figures[2]?.detail).toContain('8')
    expect(figures[5]?.detail).toContain('1')
    expect(valuesIn(adminMailFigures(undefined)).every((value) => value === '')).toBe(true)
  })

  test('a letter says its shares of what was sent, and one never sent divides by nothing', () => {
    const figures = adminLetterFigures(ADMIN_TEST_LETTER)
    expect(valuesIn(figures)).toEqual(ADMIN_TEST_LETTER_FIGURES)
    expect(figures[0]?.detail).toContain('36')
    expect(figures[1]?.detail).toContain('50%')
    expect(figures[2]?.detail).toContain('25%')
    expect(adminLetterFigures(ADMIN_TEST_MAIL_NONE)[1]?.detail).toContain('0%')
  })

  test('the chart has one row for each day, with what was sent, opened and clicked', () => {
    const rows = mails.adminMailRows(ADMIN_TEST_MAIL_SUMMARY)
    expect<unknown>(rows.map(({ emails, opened, clicked }) => [emails, opened, clicked])).toEqual(
      ADMIN_TEST_MAIL_DAYS,
    )
    expect(mails.adminMailSeries(ADMIN_TEST_MAIL_SUMMARY).map(({ total }) => total)).toEqual(
      ADMIN_TEST_MAIL_LINES,
    )
    expect(mails.adminMailRows(undefined)).toEqual([])
  })
})

describe('the letters', () => {
  test('every letter is listed, the most sent first, and one the panel does not know stays in', () => {
    const letters = mails.adminLetters(ADMIN_TEST_MAIL_SUMMARY, '')
    expect(
      letters.slice(0, ADMIN_TEST_TOP_LETTERS.length).map(({ letter, emails }) => ({ id: letter, count: emails })),
    ).toEqual(ADMIN_TEST_TOP_LETTERS)
    expect(letters).toHaveLength(Object.keys(ADMIN_LETTER_LABELS).length + 1)
    expect(mails.adminTopLetters(ADMIN_TEST_MAIL_SUMMARY)).toEqual(ADMIN_TEST_TOP_LETTERS)
  })

  test('a letter is found by its id, its name and when it goes out', () => {
    for (const [search, found] of ADMIN_TEST_LETTER_SEARCHES) {
      const letters = mails.adminLetters(ADMIN_TEST_MAIL_SUMMARY, search).map(({ letter }) => letter)
      expect([search, letters]).toEqual([search, found])
    }
  })

  test('a letter has a page when the panel knows it, and says when no copy of it is kept', () => {
    const rowOf = (letter: string) => adminLetterItem({ ...ADMIN_TEST_LETTER, letter, lastAt: null })
    expect(rowOf('payment-failed')).toMatchObject({
      known: true,
      problems: '3',
      last: m['admin.systemMails.notInTime'](),
    })
    expect(rowOf('letter-of-another-time')).toMatchObject({ known: false, name: 'letter-of-another-time' })
    expect(rowOf('account-deleted').last).toBe(m['admin.systemMails.notKept']())
    const facts = adminLetterFacts(ADMIN_TEST_LETTER) ?? []
    expect(facts[0]).toMatchObject({ value: 'payment-failed', copy: 'payment-failed', field: true })
    expect(facts[1]?.value).toBe(ADMIN_TEST_LETTER.subject)
    expect(adminLetterFacts(undefined)).toBeNull()
  })
})

describe('what goes out later and what happened', () => {
  test('a waiting letter shows when it is due, and a settled one when that was', () => {
    const waiting = adminWaitingItem(ADMIN_TEST_WAITING)
    expect(waiting).toMatchObject({
      letterId: 'renewal-ahead',
      workspace: 'Analytical Engines',
      closed: false,
      to: m['admin.systemMails.toLater'](),
      when: adminMoment(ADMIN_TEST_WAITING.dueAt),
    })
    const settled = adminWaitingItem({
      ...ADMIN_TEST_WAITING,
      state: DASHBOARD_NOTICE_OUTCOMES.GIVEN_UP,
      dueAt: null,
      to: 'ada@example.com',
    })
    expect(settled.when).toBe(adminMoment(ADMIN_TEST_WAITING.updatedAt))
    expect(settled.to).toBe('ada@example.com')
    expect(settled.state).not.toBe(waiting.state)
  })

  test('a letter of a workspace that was closed names its id and leads nowhere', () => {
    expect(
      adminWaitingItem({ ...ADMIN_TEST_WAITING, workspace: { id: 'ws_closed', name: null } }),
    ).toMatchObject({ workspace: 'ws_closed', closed: true })
  })

  test('a waiting letter leads to its workspace, and a given-up one to the emails it was', () => {
    const waiting = adminWaitingItem(ADMIN_TEST_WAITING)
    expect(adminWaitingPath(waiting)).toBe(fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: waiting.workspaceId }))
    expect(adminWaitingPath({ ...waiting, closed: true })).toBeUndefined()
    const given = adminWaitingPath({ ...waiting, closed: true, givenUp: true })
    expect(given).toBe(mails.adminGivenUpPath(waiting.letterId, waiting.workspaceId))
    const asked = new URL(given ?? '', ADMIN_TEST_API).searchParams
    expect(Object.fromEntries(asked)).toEqual({
      tab: 'emails',
      happened: 'failed',
      letter: waiting.letterId,
      workspace: waiting.workspaceId,
    })
  })

  test('the problems of a time lead to the emails behind them, in the same time', () => {
    const path = (time: TimeFilterValues): Record<string, string> =>
      Object.fromEntries(new URL(mails.adminMailProblemsPath(time), ADMIN_TEST_API).searchParams)
    expect(path({ range: TIME_RANGES.WEEK, from: '', to: '' })).toEqual({
      tab: 'emails',
      happened: 'problem',
      range: 'week',
    })
    expect(path({ range: TIME_RANGES.CUSTOM, from: '2026-12-01', to: '2026-12-31' })).toEqual({
      tab: 'emails',
      happened: 'problem',
      range: 'custom',
      from: '2026-12-01',
      to: '2026-12-31',
    })
  })

  test('an event names its email, its letter and the link that was clicked', () => {
    expect(adminSystemMailFeedItem(ADMIN_TEST_MAIL_EVENT)).toMatchObject({
      mailId: 'sml_1',
      to: 'ada@example.com',
      letter: ADMIN_LETTER_LABELS['payment-failed']?.(),
    })
    expect(adminSystemMailFeedItem(ADMIN_TEST_MAIL_EVENT).detail).toContain('app.example.test/billing')
    expect(adminSystemMailFeedItem(ADMIN_TEST_MAIL_EVENT).device).toContain('Apple Mail')
  })
})
