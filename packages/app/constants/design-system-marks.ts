import type {
  DesignSystemMarksCheckState,
  DesignSystemMarksStep,
  DesignSystemMarksTerminalSize,
} from '@/types/interfaces/design-system-marks'

export const DESIGN_SYSTEM_MARKS_CHECK_STATES: DesignSystemMarksCheckState[] = [
  { id: 'off', label: 'Unchecked', checked: false },
  { id: 'on', label: 'Checked', checked: true },
  { id: 'mixed', label: 'Indeterminate', checked: 'indeterminate' },
]

export const DESIGN_SYSTEM_MARKS_STEPS: DesignSystemMarksStep[] = [
  { id: 'domain', label: 'Add a sending domain', detail: 'mail.example.com', done: true },
  { id: 'records', label: 'Verify the DNS records', detail: '4 of 4', done: true },
  { id: 'key', label: 'Create an API key', detail: 'key_live', done: false },
  { id: 'send', label: 'Send the first email', detail: 'POST /emails', done: false },
]

export const DESIGN_SYSTEM_MARKS_FILES: string[] = [
  'invoice-november.pdf',
  'logo.png',
  'contract.docx',
  'welcome-email.fig',
  'recipients.csv',
]

export const DESIGN_SYSTEM_MARKS_TERMINAL_SIZES: DesignSystemMarksTerminalSize[] = [
  { id: 'small', label: '16', className: 'size-4' },
  { id: 'medium', label: '24', className: 'size-6' },
  { id: 'large', label: '32', className: 'size-8' },
]
