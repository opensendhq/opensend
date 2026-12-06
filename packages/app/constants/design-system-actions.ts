import type { DesignSystemActionsNotice } from '@/types/interfaces/design-system-actions'

export const DESIGN_SYSTEM_ACTIONS_NOTICES: DesignSystemActionsNotice[] = [
  { id: 'verified', title: 'mail.example.com is verified', when: '2 minutes ago' },
  { id: 'bounces', title: 'Bounces passed 2% on example.org', when: '1 hour ago' },
  { id: 'joined', title: 'Grace Hopper joined the workspace', when: 'Yesterday' },
]
