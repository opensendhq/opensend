import type { SiteLetter } from '@/types/interfaces/site-letters'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_LETTERS_TEMPLATES_PATH: string = fillPath(APP_PATHS.FEATURE, {
  feature: 'templates',
})

export const SITE_LETTERS_CLASS: string = 'bg-background grid min-w-0 gap-10 pb-14 lg:pb-20'

export const SITE_LETTERS_GRID_CLASS: string =
  'grid min-w-0 grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3'

export const SITE_LETTERS_FEW: number = 6

export const SITE_LETTERS_PRODUCT: SiteLetter[] = [
  {
    id: 'verify-code',
    title: () => m['site.letters.code'](),
    line: () => m['site.letters.codeLine'](),
  },
  {
    id: 'reset-password',
    title: () => m['site.letters.reset'](),
    line: () => m['site.letters.resetLine'](),
  },
  {
    id: 'invite-teammate',
    title: () => m['site.letters.invite'](),
    line: () => m['site.letters.inviteLine'](),
  },
  {
    id: 'receipt',
    title: () => m['site.letters.receipt'](),
    line: () => m['site.letters.receiptLine'](),
  },
  {
    id: 'invoice',
    title: () => m['site.letters.invoice'](),
    line: () => m['site.letters.invoiceLine'](),
  },
  {
    id: 'order-shipped',
    title: () => m['site.letters.shipped'](),
    line: () => m['site.letters.shippedLine'](),
  },
  {
    id: 'trial-ending',
    title: () => m['site.letters.trial'](),
    line: () => m['site.letters.trialLine'](),
  },
  {
    id: 'payment-failed',
    title: () => m['site.letters.failed'](),
    line: () => m['site.letters.failedLine'](),
  },
  {
    id: 'security-alert',
    title: () => m['site.letters.alert'](),
    line: () => m['site.letters.alertLine'](),
  },
]

export const SITE_LETTERS_MARKETING: SiteLetter[] = [
  {
    id: 'product-announcement',
    title: () => m['site.letters.update'](),
    line: () => m['site.letters.updateLine'](),
  },
  {
    id: 'community-digest',
    title: () => m['site.letters.digest'](),
    line: () => m['site.letters.digestLine'](),
  },
  {
    id: 'event-invitation',
    title: () => m['site.letters.event'](),
    line: () => m['site.letters.eventLine'](),
  },
  {
    id: 'welcome',
    title: () => m['site.letters.welcome'](),
    line: () => m['site.letters.welcomeLine'](),
  },
  {
    id: 'waitlist-invite',
    title: () => m['site.letters.waitlist'](),
    line: () => m['site.letters.waitlistLine'](),
  },
  {
    id: 'meetup-announcement',
    title: () => m['site.letters.meetup'](),
    line: () => m['site.letters.meetupLine'](),
  },
  {
    id: 'fundraising-appeal',
    title: () => m['site.letters.fundraising'](),
    line: () => m['site.letters.fundraisingLine'](),
  },
  {
    id: 'feedback-request',
    title: () => m['site.letters.feedback'](),
    line: () => m['site.letters.feedbackLine'](),
  },
  {
    id: 'announcement',
    title: () => m['site.letters.note'](),
    line: () => m['site.letters.noteLine'](),
  },
]

export const SITE_LETTERS_KINDS: SiteLetter[] = [
  {
    id: 'trip-itinerary',
    title: () => m['site.letters.trip'](),
    line: () => m['site.letters.tripLine'](),
  },
  {
    id: 'table-reservation',
    title: () => m['site.letters.table'](),
    line: () => m['site.letters.tableLine'](),
  },
  {
    id: 'enrolment-confirmed',
    title: () => m['site.letters.course'](),
    line: () => m['site.letters.courseLine'](),
  },
  {
    id: 'certificate-earned',
    title: () => m['site.letters.certificate'](),
    line: () => m['site.letters.certificateLine'](),
  },
  {
    id: 'interview-invitation',
    title: () => m['site.letters.interview'](),
    line: () => m['site.letters.interviewLine'](),
  },
  {
    id: 'prescription-ready',
    title: () => m['site.letters.collect'](),
    line: () => m['site.letters.collectLine'](),
  },
]
