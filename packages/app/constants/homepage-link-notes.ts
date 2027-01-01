import type { HomepageLinkNotes } from '@/types/interfaces/homepage'
import type { HomepageLinkNote } from '@/types/types/homepage'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_LINK_NOTES: HomepageLinkNotes = {
  SOON: 'soon',
  NEW: 'new',
  DEFAULT: 'default',
}

export const HOMEPAGE_LINK_NOTE_LABELS: Record<HomepageLinkNote, () => string> = {
  [HOMEPAGE_LINK_NOTES.SOON]: () => m['homepage.menu.soon'](),
  [HOMEPAGE_LINK_NOTES.NEW]: () => m['homepage.menu.new'](),
  [HOMEPAGE_LINK_NOTES.DEFAULT]: () => m['homepage.menu.default'](),
}
