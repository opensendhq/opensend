import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const DESIGN_SYSTEM_SITE_BLEED_CLASS: string =
  'overflow-hidden rounded-b-[calc(var(--surface-radius)-1px)]'

export const DESIGN_SYSTEM_SITE_QUESTIONS: FaqEntry[] = [
  {
    q: 'Do I need my own domain?',
    a: 'Yes. You send from a domain you own, so the mail carries your name and your reputation.',
  },
  {
    q: 'How long does verification take?',
    a: 'Most domains verify within a few minutes of publishing the records.',
  },
  {
    q: 'What happens when a message bounces?',
    a: 'The address joins the suppression list and a webhook tells your app.',
  },
  {
    q: 'Can I receive email too?',
    a: 'Yes. Point an MX record at the service and incoming mail reaches your endpoint as JSON.',
  },
  {
    q: 'Is there a test mode?',
    a: 'Yes. Send with a test key, or to a test address, and the email is simulated. It reaches nobody.',
  },
  {
    q: 'Where do replies go?',
    a: 'To the address in the reply-to header. Leave it out and they return to the sender.',
  },
]
