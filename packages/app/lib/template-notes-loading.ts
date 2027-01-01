import { TEMPLATE_NOTE_LOADERS } from '@/constants/template-note-loaders'
import { siteTemplateOf } from '@/lib/templates'
import type { TemplateNotesBook } from '@/types/types/templates'
import { keptPromise } from '@repo/ui/lib/kept-promise'
import { neverSettled } from '@repo/ui/lib/lazy-chunk'

const loading = new Map<string, Promise<TemplateNotesBook>>()

const loadNotes = async (category: string): Promise<TemplateNotesBook> => {
  const load = TEMPLATE_NOTE_LOADERS[category]
  if (!load) throw new Error(category)
  return load()
}

export const templateNotesLoading = (category: string): Promise<TemplateNotesBook> =>
  keptPromise(loading, category, () =>
    loadNotes(category).catch((error: unknown) => {
      if (typeof window === 'undefined') throw error
      return neverSettled()
    }),
  )

export const warmTemplateNotes = async (id: string): Promise<void> => {
  const template = siteTemplateOf(id)
  if (template) await templateNotesLoading(template.category)
}
