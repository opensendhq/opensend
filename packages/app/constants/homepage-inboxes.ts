import type { HomepageFact } from '@/types/interfaces/homepage'
import { BracketsCurly, ChatsCircle, Note, UserCheck } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_INBOXES_PATH: string = fillPath(APP_PATHS.FEATURE, { feature: 'inboxes' })

export const HOMEPAGE_INBOXES_SLOT_CLASS: string = 'min-h-[25rem] content-start'

export const HOMEPAGE_INBOX_FACTS: HomepageFact[] = [
  {
    id: 'join',
    icon: ChatsCircle,
    title: () => m['site.inboxes.joinTitle'](),
    line: () => m['homepage.inboxes.joinLine'](),
  },
  {
    id: 'take',
    icon: UserCheck,
    title: () => m['homepage.inboxes.takeTitle'](),
    line: () => m['site.inboxes.takeLine'](),
  },
  {
    id: 'notes',
    icon: Note,
    title: () => m['site.inboxes.notesTitle'](),
    line: () => m['site.inboxes.notesLine'](),
  },
  {
    id: 'programs',
    icon: BracketsCurly,
    title: () => m['site.inboxes.codeLabel'](),
    line: () => m['homepage.inboxes.programsLine'](),
  },
]
