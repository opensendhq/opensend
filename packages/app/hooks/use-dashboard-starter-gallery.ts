import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import {
  DASHBOARD_STARTER_BLANK_ENTRIES,
  DASHBOARD_STARTER_BLANKS,
  DASHBOARD_STARTER_LOADING_ENTRIES,
} from '@/constants/dashboard-starters'
import { useDashboardStarters } from '@/hooks/use-dashboard-starters'
import { createFieldFilled, createFieldValue } from '@/lib/dashboard-create'
import { starterEntries } from '@/lib/dashboard-starters'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type {
  DashboardStarterEntry,
  DashboardStarterGalleryOptions,
  DashboardStarterGalleryState,
} from '@/types/interfaces/dashboard-starters'
import type { DashboardCreateValues } from '@/types/types/dashboard-lists'
import type { DashboardApiStarter } from '@/types/types/dashboard-starters'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardStarterStyle } from '@repo/api/types/types/dashboard-starters'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useMemo, useState } from 'react'

export function useDashboardStarterGallery({
  open,
  onOpenChange,
  onCreate,
  named = true,
  fields = [],
}: DashboardStarterGalleryOptions): DashboardStarterGalleryState {
  const [name, setName] = useState('')
  const [values, setValues] = useState<DashboardCreateValues>({})
  const [suggested, setSuggested] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(DASHBOARD_FILTER_ALL)
  const [pick, setPick] = useState<string>(DASHBOARD_STARTER_BLANKS.BLANK_BLOCKS)
  const [chosen, setChosen] = useState<DashboardStarterStyle | null>(null)
  const [busy, setBusy] = useState(false)
  const [list, setList] = useState<HTMLDivElement | null>(null)

  useResetOnOpen(open, () => {
    setName('')
    setValues({})
    setSuggested('')
    setQuery('')
    setCategory(DASHBOARD_FILTER_ALL)
    setPick(DASHBOARD_STARTER_BLANKS.BLANK_BLOCKS)
    setChosen(null)
  })

  const starters = useDashboardStarters(open)
  const all: DashboardApiStarter[] | undefined = starters.data?.data
  const matches = useMemo(() => starterEntries(all ?? [], query, category), [all, query, category])
  const entries = useMemo<DashboardStarterEntry[]>(
    () => [
      ...DASHBOARD_STARTER_BLANK_ENTRIES(),
      ...(starters.isPending ? DASHBOARD_STARTER_LOADING_ENTRIES : matches),
    ],
    [matches, starters.isPending],
  )
  const [blank] = DASHBOARD_STARTER_BLANK_ENTRIES()
  const picked =
    [...DASHBOARD_STARTER_BLANK_ENTRIES(), ...matches].find((entry) => entry.id === pick) ?? blank
  const starter = picked?.starter ?? null
  const style = starter
    ? (starter.styles.find((each) => each === chosen) ?? starter.defaultStyle)
    : null
  const untouched = name.trim() === '' || name === suggested

  const suggest = (next: string) => {
    if (!untouched) return
    setName(next)
    setSuggested(next)
  }

  const choose = (id: string) => {
    const entry = entries.find((each) => each.id === id)
    if (!entry || (!entry.icon && !entry.starter)) return
    setPick(id)
    setChosen(null)
    suggest(entry.starter?.name ?? '')
  }

  const narrow = (nextQuery: string, nextCategory: string) => {
    setQuery(nextQuery)
    setCategory(nextCategory)
    if (!starter) return
    const shown = starterEntries(all ?? [], nextQuery, nextCategory)
    if (shown.some((entry) => entry.id === starter.id)) return
    setPick(DASHBOARD_STARTER_BLANKS.BLANK_BLOCKS)
    setChosen(null)
    suggest('')
  }

  const enterList = () => {
    list?.focus()
    const [first] = matches
    if (first && !starter && query.trim() !== '') choose(first.id)
  }

  const valueOf = (field: DashboardCreateField) => createFieldValue(field, values)
  const ready = fields.every((field) => !field.required || createFieldFilled(field, values))
  const canCreate = !busy && ready && (!named || name.trim() !== '')

  const create = async () => {
    if (!canCreate || !picked) return
    setBusy(true)
    try {
      await onCreate({
        name: name.trim(),
        blank: valuesOf(DASHBOARD_STARTER_BLANKS).find((each) => each === picked.id) ?? null,
        starter: starter?.id ?? null,
        style,
        values: Object.fromEntries(fields.map((field) => [field.id, valueOf(field).trim()])),
      })
      onOpenChange(false)
    } catch {
      return
    } finally {
      setBusy(false)
    }
  }

  return {
    name,
    rename: setName,
    fields,
    valueOf,
    change: (field, value) => setValues((current) => ({ ...current, [field.id]: value })),
    query,
    search: (next: string) => narrow(next, category),
    category,
    filter: (next: string) => narrow(query, next),
    narrowed: query.trim() !== '' || category !== DASHBOARD_FILTER_ALL,
    entries,
    matched: matches.length,
    picked: picked?.id ?? DASHBOARD_STARTER_BLANKS.BLANK_BLOCKS,
    starter,
    style,
    restyle: setChosen,
    choose,
    enterList,
    list,
    listRef: setList,
    pending: starters.isPending,
    failed: starters.isError,
    retry: () => void starters.refetch(),
    busy,
    canCreate,
    create,
  }
}
