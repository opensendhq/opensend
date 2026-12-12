import { DASHBOARD_BROADCAST_STARTER_HEADING } from '@/constants/dashboard-design-studio'
import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import {
  DASHBOARD_STARTER_ALL_CATEGORIES,
  DASHBOARD_STARTER_BLANKS,
  DASHBOARD_STARTER_CATEGORY_LABELS,
  DASHBOARD_STARTER_ID_UNSAFE,
  DASHBOARD_STARTER_OPTION_SELECTOR,
  DASHBOARD_TEMPLATE_HTML_START,
} from '@/constants/dashboard-starters'
import { designStarter } from '@/lib/dashboard-design-studio'
import type {
  DashboardStarterChoice,
  DashboardStarterEntry,
  DashboardStarterStep,
} from '@/types/interfaces/dashboard-starters'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { DashboardApiStarter } from '@/types/types/dashboard-starters'
import { DASHBOARD_STARTER_CATEGORY_ORDER } from '@repo/api/constants/dashboard-starter-kit'
import { matchesText, textMatchModeFor } from '@repo/api/text-match'
import type { DashboardInputs } from '@repo/api/types/types/dashboard-trpc'

const starterTexts = (starter: DashboardApiStarter): string[] => [
  starter.name,
  starter.description,
  starter.subject,
  DASHBOARD_STARTER_CATEGORY_LABELS[starter.category]?.(),
  starter.id,
]

const entryOf = (starter: DashboardApiStarter): DashboardStarterEntry => ({
  id: starter.id,
  name: starter.name,
  description: starter.description,
  icon: null,
  starter,
})

export const starterEntries = (
  starters: DashboardApiStarter[],
  query: string,
  category: string,
): DashboardStarterEntry[] => {
  const needle = query.trim()
  const kept = starters.filter(
    (starter) => category === DASHBOARD_FILTER_ALL || starter.category === category,
  )
  const mode = textMatchModeFor(kept.map(starterTexts), needle)
  return kept.filter((starter) => matchesText(starterTexts(starter), needle, mode)).map(entryOf)
}

export const starterCategoryOptions = (): DesignSystemOption[] => [
  { value: DASHBOARD_FILTER_ALL, label: DASHBOARD_STARTER_ALL_CATEGORIES(), description: '' },
  ...DASHBOARD_STARTER_CATEGORY_ORDER.map((category) => ({
    value: category,
    label: DASHBOARD_STARTER_CATEGORY_LABELS[category]?.(),
    description: '',
  })),
]

export const starterOptionId = (base: string, id: string): string =>
  `${base}-${id.replace(DASHBOARD_STARTER_ID_UNSAFE, '-')}`

export const starterColumns = (list: HTMLElement | null): number => {
  const row = list?.querySelector(DASHBOARD_STARTER_OPTION_SELECTOR)?.parentElement
  if (!row) return 1
  return Math.max(1, getComputedStyle(row).gridTemplateColumns.split(' ').filter(Boolean).length)
}

export const starterMoved = (
  ids: string[],
  current: string,
  step: DashboardStarterStep,
  perRow: number,
): string => {
  const last = ids.length - 1
  const at = Math.max(0, ids.indexOf(current))
  const aside = Math.min(last, Math.max(0, at + step.cards))
  const below = aside + step.rows * perRow
  if (below < 0) return ids[aside] ?? current
  const sameRow = Math.floor(aside / perRow) === Math.floor(last / perRow)
  if (below > last) return ids[sameRow ? aside : last] ?? current
  return ids[below] ?? current
}

export const templateFromChoice = (
  choice: DashboardStarterChoice,
): DashboardInputs['templates']['create'] => {
  if (choice.starter) {
    return {
      name: choice.name,
      starter: choice.starter,
      ...(choice.style ? { style: choice.style } : {}),
    }
  }
  return choice.blank === DASHBOARD_STARTER_BLANKS.BLANK_HTML
    ? { name: choice.name, html: DASHBOARD_TEMPLATE_HTML_START }
    : { name: choice.name, design: designStarter() }
}

export const broadcastFromChoice = (
  choice: DashboardStarterChoice,
  audienceId: string,
): DashboardInputs['broadcasts']['create'] => {
  const draft = { name: choice.name, audienceId }
  if (choice.starter) {
    return { ...draft, starter: choice.starter, ...(choice.style ? { style: choice.style } : {}) }
  }
  return choice.blank === DASHBOARD_STARTER_BLANKS.BLANK_HTML
    ? draft
    : { ...draft, design: designStarter(DASHBOARD_BROADCAST_STARTER_HEADING()) }
}
