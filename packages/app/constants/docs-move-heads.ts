import { DOCS_HEADS } from '@/constants/docs-heads'
import type { DocsGuideHead, DocsMoveHeads } from '@/types/interfaces/docs'

export const DOCS_MOVE_HEADS: DocsMoveHeads = {
  SENDGRID: {
    slug: 'sendgrid',
    label: 'SendGrid',
    mark: 'sendgrid',
    title: 'Coming from SendGrid',
    lede: 'Change one call, let three scripts bring suppressions, unsubscribe groups and templates over, and switch each domain when you are ready.',
    meta: {
      description:
        'Move from SendGrid with scripts that were run: suppressions, unsubscribe groups and templates come over, and one table maps mail/send field by field.',
    },
  },
  MAILGUN: {
    slug: 'mailgun',
    label: 'Mailgun',
    mark: 'mailgun',
    title: 'Coming from Mailgun',
    lede: 'Trade a form post for JSON, let three scripts bring suppressions, mailing lists and templates over, and switch when you are ready.',
    meta: {
      description:
        'Move from Mailgun with scripts that were run: bounces, unsubscribes, mailing lists and templates come over, and one table maps every o: and h: field.',
    },
  },
  POSTMARK: {
    slug: 'postmark',
    label: 'Postmark',
    mark: 'postmark',
    title: 'Coming from Postmark',
    lede: 'Map the fields of one call, turn message streams into topics, and let two scripts bring the suppressions and the templates over.',
    meta: {
      description:
        'Move from Postmark with scripts that were run: the suppressions of every message stream and the templates with their layouts, and a table of each field.',
    },
  },
  MAILCHIMP: {
    slug: 'mailchimp',
    label: 'Mailchimp',
    mark: 'mailchimp',
    title: 'Coming from Mailchimp',
    lede: 'Two products in one guide: an audience with its tags and unsubscribes, and the calls, denylist and templates of Mailchimp Transactional.',
    meta: {
      description:
        'Move from Mailchimp and Mailchimp Transactional (Mandrill) with scripts that were run: an audience with its tags, the denylist, templates and each call.',
    },
  },
  CUSTOMER_IO: {
    slug: 'customer-io',
    label: 'Customer.io',
    mark: 'customer-io',
    title: 'Coming from Customer.io',
    lede: 'Swap identify, track and transactional sends for three calls, let three scripts bring the data over, and build your workflows again.',
    meta: {
      description:
        'Move from Customer.io with scripts that were run: people with their topic choices, suppressions and transactional messages, and each call beside its match.',
    },
  },
}

export const DOCS_MOVE_GUIDES: DocsGuideHead[] = [
  DOCS_HEADS.RESEND,
  DOCS_MOVE_HEADS.SENDGRID,
  DOCS_MOVE_HEADS.MAILGUN,
  DOCS_MOVE_HEADS.POSTMARK,
  DOCS_MOVE_HEADS.MAILCHIMP,
  DOCS_MOVE_HEADS.CUSTOMER_IO,
]
