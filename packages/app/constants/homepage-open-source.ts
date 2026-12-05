import type { HomepageFact } from '@/types/interfaces/homepage'
import { Database, Equals, GitBranch, Key, Minus, Package, Plus } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_SHAPE_STEPS: HomepageFact[] = [
  {
    id: 'add',
    icon: Plus,
    title: () => m['homepage.openSource.addTitle'](),
    line: () => m['homepage.openSource.addLine'](),
  },
  {
    id: 'remove',
    icon: Minus,
    title: () => m['homepage.openSource.removeTitle'](),
    line: () => m['homepage.openSource.removeLine'](),
  },
  {
    id: 'small',
    icon: Package,
    title: () => m['homepage.openSource.smallTitle'](),
    line: () => m['homepage.openSource.smallLine'](),
  },
]

export const HOMEPAGE_TRUST_FACTS: HomepageFact[] = [
  {
    id: 'open',
    icon: GitBranch,
    title: () => m['homepage.openSource.openTitle'](),
    line: () => m['homepage.openSource.openLine'](),
  },
  {
    id: 'privacy',
    icon: Database,
    title: () => m['homepage.openSource.privacyTitle'](),
    line: () => m['homepage.openSource.privacyLine'](),
  },
  {
    id: 'secrets',
    icon: Key,
    title: () => m['homepage.openSource.secretsTitle'](),
    line: () => m['homepage.openSource.secretsLine'](),
  },
  {
    id: 'same',
    icon: Equals,
    title: () => m['homepage.openSource.sameTitle'](),
    line: () => m['homepage.openSource.sameLine'](),
  },
]

export const HOMEPAGE_SHAPE_NUMBER_WIDTH: number = 2

export const HOMEPAGE_SHAPE_NUMBER_PAD: string = '0'
