import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_ONE_API } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { docsList, docsNote, docsTable, docsText } from '@/constants/docs'
import type { BlogPost } from '@/types/interfaces/blog'
import { MegaphoneSimple, Receipt } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_POST_TWO_KINDS: BlogPost = {
  slug: BLOG_SLUGS.TWO_KINDS,
  title: () => 'Transactional vs marketing email, and one API for both',
  searchTitle: () => 'Transactional vs marketing email: the difference',
  description: () =>
    'How transactional and marketing email differ, what the law and the mailbox providers expect of each, and how one API handles both.',
  published: '2026-12-05',
  updated: '2026-12-13',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS],
  tags: [BLOG_TAG_IDS.DELIVERABILITY, BLOG_TAG_IDS.EMAIL_API],
  cover: {
    tone: FEATURE_TONES.GREEN,
    scene: BLOG_COVER_SCENES.LANES,
    icons: [Receipt, MegaphoneSimple],
    words: [() => m['blog.covers.transactional'](), () => m['blog.covers.marketing']()],
    stickers: [BLOG_COVER_STICKER_ONE_API],
  },
  links: BLOG_LINKS,
  tldr: () => [
    'A transactional email answers something a person just did. A marketing email is one you chose to send.',
    'The difference matters to the law and to mailbox providers: marketing needs a way to unsubscribe, a receipt does not.',
    `In ${PRODUCT_NAME} the first is an email you send, and the second is a broadcast to an audience. Both are one API.`,
    'A broadcast gets its unsubscribe link and its one-click header by itself.',
    'A plan counts the two apart, and both are part of every plan.',
  ],
  sections: () => [
    {
      id: 'the-difference',
      title: 'The difference in one table',
      blocks: [
        docsTable(
          'Transactional and marketing email',
          ['What', 'Transactional', 'Marketing'],
          [
            ['Who starts it', 'The person, by doing something', 'You, when you decide'],
            ['Who gets it', 'That one person', 'Everyone subscribed in an audience'],
            [
              'Examples',
              'A sign-in code, a receipt, a password reset, a shipping notice',
              'A newsletter, a product update, an offer',
            ],
            ['Expected', 'Yes, within seconds', 'Only by people who asked for it'],
            ['Unsubscribe', 'Not expected', 'Required'],
          ],
        ),
        docsText(
          'The test is whether the person would be surprised to get it, whatever template or tool sent it. A receipt with a coupon glued under it is a marketing email wearing a receipt.',
        ),
      ],
    },
    {
      id: 'why-it-matters',
      title: 'Why the difference matters',
      blocks: [
        docsList(
          '<b>The law.</b> In the United States, the CAN-SPAM Act exempts a "transactional or relationship" message from most of its rules, and holds a commercial one to all of them. Other countries draw the line in other places.',
          '<b>The mailbox providers.</b> Google asks bulk senders to give marketing and subscribed messages a one-click way to unsubscribe. The header that carries it is defined in RFC 8058.',
          '<b>Your reputation.</b> People mark marketing they did not want as spam. Enough of that, and your sign-in codes start landing in spam beside it.',
        ),
        docsNote(
          'This is a summary, not legal advice. The sources are at the end, and the rules of the countries you send to are yours to check.',
        ),
      ],
    },
    {
      id: 'one-api',
      title: 'How one API handles both',
      blocks: [
        docsText(
          `Many teams run two tools for this, one for each kind, with two lists of contacts and two sets of logs. In ${PRODUCT_NAME} the two are two calls of one API.`,
        ),
        docsTable(
          'The two calls',
          ['What', 'An email', 'A broadcast'],
          [
            ['What it is', '<emailApi>One email or a batch</emailApi>', '<broadcasts>One message to an audience</broadcasts>'],
            ['Who gets it', 'The addresses you name', 'Every subscribed contact of the audience'],
            ['Each copy', 'What you wrote', 'Filled in for each contact, with their name'],
            ['Unsubscribe', 'None, unless it is sent on a topic to one contact: then the one-click header', 'A link and a one-click header on every copy'],
            ['Counted as', 'Emails sent a month', 'Marketing emails a month'],
          ],
        ),
        docsText(
          'Both end up in the same logs, with the same statuses and the same events, and both tell the same webhooks. <automations>An automation</automations> respects unsubscribes unless you switch that off, so an email it writes to a contact counts as marketing and carries the unsubscribe link. Switch it off for mail that has to arrive, such as a receipt, and it counts with the emails you send.',
        ),
      ],
    },
    {
      id: 'unsubscribing',
      title: 'Unsubscribing, topics and suppressions',
      blocks: [
        docsList(
          'A broadcast gets an unsubscribe link at the end when you leave it out, and every copy carries the headers a mail app needs to unsubscribe a reader with one click.',
          'Send a broadcast on a topic and its link takes a reader out of that topic, not out of everything.',
          'An email can carry a topic too, and a contact who left that topic is left out of it.',
          'Someone who unsubscribed is left out of every broadcast, in every audience they are in.',
          'A suppressed address is something else: one that bounced for good, whose owner marked your mail as spam, or that you put on <suppressions>the list</suppressions> yourself. It gets no mail from the workspace at all, transactional included.',
        ),
      ],
    },
    {
      id: 'keep-them-apart',
      title: 'Should the two be kept apart?',
      blocks: [
        docsText(
          'On the wire, yes. The usual advice is to send marketing from a subdomain of its own, such as `news.example.com`, and transactional mail from another. Then a bad week for the newsletter does not weigh on the receipts. A workspace takes several <domains>domains</domains>, so this is a choice of sender and nothing more.',
        ),
        docsText(
          'In your tools, no. One list of contacts, one set of logs and one suppression list mean that someone who complained about a newsletter is never written to by a broadcast again, wherever they are listed.',
        ),
      ],
    },
    {
      id: 'the-bill',
      title: 'What it means for the bill',
      blocks: [
        docsText(
          'Some services price the two apart: email by the number you send, and marketing by the number of contacts you hold. <postPricing>How that adds up at Resend</postPricing> is worked out in another post.',
        ),
        docsText(
          'Here a plan has a number for each kind, and both are in every plan. The <pricing>pricing page</pricing> has them.',
        ),
      ],
    },
  ],
  references: [
    {
      title: 'CAN-SPAM Act: A Compliance Guide for Business',
      url: 'https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business',
      publisher: 'Federal Trade Commission',
    },
    {
      title: 'Email sender guidelines',
      url: 'https://support.google.com/mail/answer/81126',
      publisher: 'Google',
    },
    {
      title: 'RFC 8058: Signaling One-Click Functionality for List Email Headers',
      url: 'https://www.rfc-editor.org/rfc/rfc8058.html',
      publisher: 'IETF',
    },
  ],
}
