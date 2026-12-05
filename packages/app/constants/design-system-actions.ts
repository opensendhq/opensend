import type {
  DesignSystemActionsDraft,
  DesignSystemActionsNotice,
} from '@/types/interfaces/design-system-actions'

export const DESIGN_SYSTEM_ACTIONS_DRAFT: DesignSystemActionsDraft = {
  recipients: ['ada@example.com'],
  change: '',
}

export const DESIGN_SYSTEM_ACTIONS_RECIPIENTS: string[] = [
  'ada@example.com',
  'grace@example.com',
  'linus@example.org',
  'margaret@example.net',
  'alan@example.com',
]

export const DESIGN_SYSTEM_ACTIONS_NOTICES: DesignSystemActionsNotice[] = [
  { id: 'verified', title: 'mail.example.com is verified', when: '2 minutes ago' },
  { id: 'bounces', title: 'Bounces passed 2% on example.org', when: '1 hour ago' },
  { id: 'joined', title: 'Grace Hopper joined the workspace', when: 'Yesterday' },
]
