import {
  DOCS_TEXT,
  DOCS_TS,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import { BLOG_COVER_STICKER_DUPLICATES } from '@/constants/blog-cover-stickers'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import type { BlogPost } from '@/types/interfaces/blog'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_LINKS } from '@/constants/blog-links'

export const BLOG_DUPLICATE_TIMELINE: string = `10:00:00  your server   POST /emails
10:00:01  the service   accepts the email and sends it
10:00:01  the network   loses the answer
10:00:11  your server   sees a timeout and tries again
10:00:12  the service   accepts the email and sends it`

const receipt = (): string => m['blog.covers.receipt']()

export const BLOG_POST_DUPLICATES: BlogPost = {
  slug: BLOG_SLUGS.DUPLICATES,
  title: () => 'Why the same email arrives twice',
  description: () =>
    'A timeout does not mean that the email failed. The five places where a second copy is made, and how one key for each email makes every retry safe.',
  published: '2026-12-22',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS, BLOG_TOPIC_IDS.GUIDES],
  tags: [BLOG_TAG_IDS.EMAIL_API, BLOG_TAG_IDS.TESTING],
  cover: {
    tone: FEATURE_TONES.BLUE,
    scene: BLOG_COVER_SCENES.STACK,
    icons: [EnvelopeSimple, EnvelopeSimple, EnvelopeSimple],
    words: [receipt, receipt, receipt],
    stickers: [BLOG_COVER_STICKER_DUPLICATES],
  },
  links: BLOG_LINKS,
  tldr: () => [
    'A request that timed out may have worked. Only the answer got lost, so trying again sends a second email.',
    'Second copies also come from queues, webhooks, two workers and double clicks, which all repeat themselves on purpose or by accident.',
    'Asking "did I send this already?" before each send does not help. Two workers can ask at the same moment and both hear no.',
    'Give each email one key, named after the thing it is about, and send that key with every try. The service sends it once.',
    'You can prove it in a minute with a test key.',
  ],
  sections: () => [
    {
      id: 'timeout',
      title: 'A timeout is not a failure',
      blocks: [
        docsText(
          'A customer writes that they were charged twice. They were not. They got two receipts.',
        ),
        docsCode(DOCS_TEXT, BLOG_DUPLICATE_TIMELINE),
        docsText(
          'Both sides did what they should. Your server asked, heard nothing and asked again. The service got two requests and sent two emails. From where your server stands, an email that was never sent and one whose answer was lost look the same.',
        ),
      ],
    },
    {
      id: 'places',
      title: 'Five places that make a second copy',
      blocks: [
        docsList(
          '<b>The retry.</b> Your code, or a library you never looked into, tries again after a timeout.',
          '<b>The queue.</b> Many queues promise to deliver a job at least once. Amazon says so about SQS, and asks you to write a job so that running it twice does no harm.',
          '<b>The webhook.</b> A payment service that gets no answer from you in time sends its event again, and your code sends the receipt again.',
          '<b>Two workers.</b> A deploy or a slow job can leave two of them holding the same work for a moment.',
          '<b>The person.</b> Nothing seems to happen, so they press the button once more.',
        ),
        docsText(
          'Mail itself has a sixth, and it is older than all of them. In February 1988, RFC 1047 described how a mail server accepts a message, the line drops before it can say so, and the sender delivers it again. Its author thought this might be the second largest source of duplicates on the internet, after mail that goes in circles.',
        ),
      ],
    },
    {
      id: 'looking-first',
      title: 'Looking first does not help',
      blocks: [
        docsText(
          'The obvious fix is a column `receipt_sent_at`: read it, send if it is empty, then fill it in. It covers the slow cases and misses the fast one. Two workers read the empty column in the same instant, and both send.',
        ),
        docsText(
          'Filling the column before the send turns the problem around. If your program stops between the two, the receipt is marked as sent and never leaves. You have to choose which mistake you prefer, unless the service on the other end helps.',
        ),
      ],
    },
    {
      id: 'key',
      title: 'One key for each email',
      blocks: [
        docsText(
          'The help is an idempotency key: a text of your own that names this one email and goes with every try. The service remembers it. When the same key comes back, it answers with the first result and sends nothing.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkIdempotent),
        docsText(
          `Both calls return the same email. ${PRODUCT_NAME} keeps a key for 24 hours, and so does Resend. Stripe has worked this way for payments for years, and removes a key once it is at least 24 hours old.`,
        ),
      ],
    },
    {
      id: 'name',
      title: 'Name it after the thing',
      blocks: [
        docsText(
          'A key is only as good as its name. It has to come out the same on every try, and different for every email you do want to send.',
        ),
        docsTable(
          'Names for a key',
          ['Key', 'Good?', 'Why'],
          [
            ['`receipt:order-1042`', 'Yes', 'One order, one receipt, whoever tries'],
            ['`reminder:invoice-77:2026-12`', 'Yes', 'One a month, and next month is a new one'],
            ['`welcome:user-318`', 'Yes', 'A person is welcomed once'],
            ['A random id made before each try', 'No', 'Every try is new, so nothing is caught'],
            ['The time of the request', 'No', 'The same mistake with a clock'],
            ['`user-318` alone', 'No', 'It also stops the second email you meant to send'],
          ],
        ),
        docsText(
          'When a webhook or a queue started the work, its event has an id that stays the same when it is sent again. Use that.',
        ),
      ],
    },
    {
      id: 'edges',
      title: 'What happens at the edges',
      blocks: [
        docsList(
          '<b>The same key with other content</b> is refused with `idempotency_mismatch`. Something in your naming is wrong, and it is better to hear it.',
          '<b>The same key while the first request is still running</b> is refused with `idempotency_busy`. Wait a moment and try again.',
          '<b>A request that was refused</b> frees its key, so you can fix the address and send under the same name.',
          '<b>After 24 hours</b> the key is forgotten. A job that may run days later needs the column as well.',
        ),
      ],
    },
    {
      id: 'prove',
      title: 'Prove it before a customer does',
      blocks: [
        docsSteps(
          'Make a <sandboxDocs>test key</sandboxDocs>, which reaches nobody.',
          'Send your receipt twice with it, the way your code would after a timeout.',
          'Compare the two ids. One id means one email.',
        ),
        docsNote(
          'Then stop the program by force between the send and the line that saves the result, and start it again. That is the case everybody forgets.',
        ),
        docsText('<sendingDocs>The guide to sending</sendingDocs> has the exact rules for a key.'),
      ],
    },
  ],
  references: [
    {
      title: 'RFC 1047: Duplicate Messages and SMTP, February 1988',
      url: 'https://www.rfc-editor.org/rfc/rfc1047.html',
      publisher: 'IETF',
    },
    {
      title: 'Amazon SQS at-least-once delivery',
      url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html',
      publisher: 'Amazon Web Services',
    },
    {
      title: 'Idempotent requests',
      url: 'https://docs.stripe.com/api/idempotent_requests',
      publisher: 'Stripe',
    },
    {
      title: 'Idempotency keys',
      url: 'https://resend.com/docs/dashboard/emails/idempotency-keys',
      publisher: 'Resend',
    },
  ],
}
