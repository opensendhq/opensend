import { BOUNCE_LATE } from '@/constants/bounce-phrases'
import type { BounceEvent } from '@/types/interfaces/bounce-decoder'
import { DASHBOARD_PLATFORM_EVENTS } from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'

export const BOUNCE_EVENTS: BounceEvent[] = [
  {
    types: [DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED],
    meaning: {
      title: 'The email bounced for a reason we do not know',
      means: 'The event says that the mail server of the recipient refused the email for good. We find no code and no known sentence in it.',
      fix: 'Look at detail in the event, or at bounce.message in the format of Resend: the answer of the other server stands there. A test event has none.',
      lasting: true,
    },
  },
  {
    types: [DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED, DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERY_DELAYED],
    meaning: BOUNCE_LATE,
  },
  {
    types: [DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED],
    meaning: {
      title: 'The email was not sent at all',
      means: 'The event says that the email could not be sent, so the mail server of the recipient has not seen it. We find no known reason in it.',
      fix: 'Look at detail in the event, or at failed.reason in the format of Resend: it says why. A test event has none.',
      lasting: true,
    },
  },
]
