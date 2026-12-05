import type { DesignSystemPickersSender } from '@/types/interfaces/design-system-pickers'
import type { SearchListSection } from '@repo/ui/types/interfaces/search'
import type { SearchSelectOption } from '@repo/ui/types/interfaces/ui'
import type { SearchHaystacks } from '@repo/ui/types/types/search'
import type { DateTimeFieldsChoice } from '@repo/ui/types/types/ui'

export const DESIGN_SYSTEM_PICKERS_START_DATE: string = '2026-11-26'

export const DESIGN_SYSTEM_PICKERS_LATEST_DATE: string = '2026-12-10'

export const DESIGN_SYSTEM_PICKERS_START_TIME: string = '09:30'

export const DESIGN_SYSTEM_PICKERS_AFTERNOON: string = '14:00'

export const DESIGN_SYSTEM_PICKERS_REPEATS: DateTimeFieldsChoice[] = [
  { value: '', label: 'Does not repeat' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekly', label: 'Every week' },
  { value: 'monthly', label: 'Every month' },
]

export const DESIGN_SYSTEM_PICKERS_INK: string = '#3b9eff'

export const DESIGN_SYSTEM_PICKERS_COUNTRIES: SearchSelectOption[] = [
  { value: 'AT', label: 'Austria', hint: 'AT' },
  { value: 'BR', label: 'Brazil', hint: 'BR' },
  { value: 'CA', label: 'Canada', hint: 'CA' },
  { value: 'FR', label: 'France', hint: 'FR' },
  { value: 'DE', label: 'Germany', hint: 'DE' },
  { value: 'IN', label: 'India', hint: 'IN' },
  { value: 'JP', label: 'Japan', hint: 'JP' },
  { value: 'NL', label: 'Netherlands', hint: 'NL', keywords: 'Holland' },
  { value: 'ES', label: 'Spain', hint: 'ES' },
  { value: 'CH', label: 'Switzerland', hint: 'CH' },
  { value: 'GB', label: 'United Kingdom', hint: 'GB', keywords: 'Britain England' },
  { value: 'US', label: 'United States', hint: 'US', keywords: 'America USA' },
]

export const DESIGN_SYSTEM_PICKERS_COUNTRY: string = 'NL'

export const DESIGN_SYSTEM_PICKERS_EVENTS: SearchSelectOption[] = [
  { value: 'contact.created', label: 'contact.created', description: 'A contact is added' },
  { value: 'email.delivered', label: 'email.delivered', description: 'An email is delivered' },
  { value: 'email.bounced', label: 'email.bounced', description: 'An email bounces' },
]

export const DESIGN_SYSTEM_PICKERS_SENDER: string = 'ada@example.com'

export const DESIGN_SYSTEM_PICKERS_SENDER_SECTIONS: SearchListSection<DesignSystemPickersSender>[] =
  [
    {
      key: 'yours',
      heading: 'Your addresses',
      items: [
        { email: DESIGN_SYSTEM_PICKERS_SENDER, name: 'Ada Lovelace' },
        { email: 'ada@example.org', name: 'Ada Lovelace' },
      ],
    },
    {
      key: 'team',
      heading: 'Team addresses',
      items: [
        { email: 'support@example.com', name: 'Support' },
        { email: 'billing@example.com', name: 'Billing' },
        { email: 'receipts@example.com', name: 'Receipts' },
        {
          email: 'news@example.net',
          name: 'Newsletter',
          blocked: 'Verify example.net before you send from it.',
        },
      ],
    },
  ]

export const designSystemPickersSenderKey = (sender: DesignSystemPickersSender): string =>
  sender.email

export const designSystemPickersSenderHaystacks = (
  sender: DesignSystemPickersSender,
): SearchHaystacks => [sender.name, sender.email]

export const designSystemPickersSenderBlocked = (sender: DesignSystemPickersSender): boolean =>
  Boolean(sender.blocked)
