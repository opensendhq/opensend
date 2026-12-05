import type { MailboxBounceOutcomes } from '@/data/constants/Webhooks'

export type MailboxBounceOutcome = MailboxBounceOutcomes[keyof MailboxBounceOutcomes]