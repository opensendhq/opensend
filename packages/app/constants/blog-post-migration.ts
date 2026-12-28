import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_IMPORT } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import {
  DOCS_BASH,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import { DOCS_RESEND_ENV } from '@/constants/docs-snippets'
import type { BlogPost } from '@/types/interfaces/blog'
import { DownloadSimple, SignOut } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_POST_MIGRATION: BlogPost = {
  slug: BLOG_SLUGS.MIGRATION,
  title: () => 'How to migrate from Resend, step by step',
  description: () =>
    `Move from Resend to ${PRODUCT_NAME} without a rewrite: look first, import the account, enroll your keys, change one address and move each domain when you are ready.`,
  published: '2026-12-05',
  updated: '2026-12-17',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.GUIDES, BLOG_TOPIC_IDS.RESEND],
  tags: [BLOG_TAG_IDS.EMAIL_API, BLOG_TAG_IDS.DNS],
  cover: {
    tone: FEATURE_TONES.GREEN,
    scene: BLOG_COVER_SCENES.SWAP,
    icons: [SignOut, DownloadSimple],
    words: [],
    stickers: [BLOG_COVER_STICKER_IMPORT],
  },
  links: BLOG_LINKS,
  tldr: () => [
    'Nothing has to happen at once. A program moves when you change the address it calls, and a domain when its records are verified.',
    'The code stays: the official Resend SDKs take another address.',
    'Keys are enrolled, not copied, because Resend shows a key once.',
    'One request imports domains, suppressions, contacts, segments, topics, templates, inboxes, webhooks and event definitions, with broadcasts and automations as drafts.',
    'Opens, clicks and the history of mail sent before the move stay at Resend.',
  ],
  sections: () => [
    {
      id: 'before-you-start',
      title: 'Before you start',
      blocks: [
        docsText(
          `You need a workspace in ${PRODUCT_NAME} and, for the import, a Resend key with full access. You do not need a maintenance window: until you change the address a program calls, its mail goes on leaving from Resend.`,
        ),
        docsText(
          'Read <postOpenSource>what behaves differently</postOpenSource> first. It is a short list.',
        ),
      ],
    },
    {
      id: 'look',
      title: 'Step 1: look at what is there',
      blocks: [
        docsText(
          'Before anything is copied, `imports.inspect` reads the Resend account and counts what is in it. Each kind of thing comes back with a number and a note that says how it will arrive, or why it stays behind.',
        ),
        docsText(
          'In the dashboard this is under Settings, Import. Nothing changes on either side when you look.',
        ),
      ],
    },
    {
      id: 'import',
      title: 'Step 2: bring the account over',
      blocks: [
        docsText(
          'One request starts the import, and it runs in the background. Name what to bring, or leave that out to bring everything.',
        ),
        docsTable(
          'What an import brings',
          ['At Resend', `In ${PRODUCT_NAME}`],
          [
            ['Domains', 'The same domains, waiting for their DNS records'],
            ['Suppression list', 'The same addresses on the list here'],
            ['Segments', 'Audiences with the same names'],
            ['Contacts', 'The same people, once each, subscribed or not'],
            ['Contact properties', 'The same properties, with their types and fallbacks'],
            ['Topics', 'The same topics, and what each contact chose'],
            ['Templates', 'The same templates, under the same alias'],
            ['Broadcasts', 'The drafts. Sent ones stay at Resend'],
            ['Webhooks', 'The same endpoints, with the signing secret they already check'],
            ['API keys', 'Their names, so you know which to enroll'],
            ['Event definitions', 'The same events, with the types of their data'],
            ['Automations', 'Drafts with the same steps, to check and publish'],
          ],
        ),
        docsList(
          'Nothing arrives in a state that sends. Broadcasts and automations come as drafts, and no contact starts an automation.',
          'The key you gave is sealed while the import runs and wiped when it ends.',
          'It reads politely: a few requests a second, and it waits when Resend asks it to.',
          'You can run it again. What is already here is left alone, what is new is added, and someone who unsubscribed at Resend since is unsubscribed here.',
        ),
        docsNote(
          'What each contact holds and what they chose for a topic take one request for each contact. For a large account those two parts take hours. Leave them out to finish sooner, and run the import again later for them.',
        ),
      ],
    },
    {
      id: 'keys',
      title: 'Step 3: enroll your keys',
      blocks: [
        docsText(
          'Resend shows a key once, so the import brings only the names of your keys. Enroll each key your programs hold: it is checked with Resend, kept here as a hash, and works from then on.',
        ),
        docsList(
          'A key that only sends at Resend only sends here. A key with full access can be narrowed.',
          'An enrolled key still works at Resend until you delete it there.',
          'In the dashboard: API keys, the three dots, Enroll a Resend key.',
        ),
      ],
    },
    {
      id: 'address',
      title: 'Step 4: point your code here',
      blocks: [
        docsText(
          'This is the whole change in most programs. The official SDKs for Node.js, Python, Go, PHP, Ruby and Rust read the address from the environment, so the code is not touched. The Java and .NET SDKs take it as one option:',
        ),
        docsCode(DOCS_BASH, DOCS_RESEND_ENV),
        docsTable(
          'Where each SDK reads the address',
          ['SDK', 'Setting', 'Ends in a slash'],
          [
            ['Node.js', '`RESEND_BASE_URL`, or `baseUrl`', 'No'],
            ['Python', '`RESEND_API_URL`, or `resend.api_url`', 'No'],
            ['Go, PHP, Ruby', '`RESEND_BASE_URL`', 'Yes'],
          ],
        ),
        docsText(
          'Change one program first and watch its mail in <logs>the logs</logs>. The ids things had at Resend keep working in these calls: a template, a segment, a domain, a contact, a topic.',
        ),
      ],
    },
    {
      id: 'domains',
      title: 'Step 5: move each domain',
      blocks: [
        docsText(
          'A domain is verified by records in its DNS, and those are different here. With Cloudflare connected under Domains, the dashboard publishes them for you. With any other DNS provider this is the one step nobody can take for you.',
        ),
        docsSteps(
          'Open the domain here and publish its records beside the ones you have. Mail goes on leaving from Resend meanwhile.',
          'Verify the domain. It shows `pending` until it is checked, and turns `verified` when the records are found.',
          'Switch the address your programs use. From then on mail from that domain leaves from here.',
          'Take the old records out when you are sure.',
        ),
        docsText('<domains>The domains page</domains> explains every record.'),
      ],
    },
    {
      id: 'webhooks',
      title: 'Step 6: check your webhooks',
      blocks: [
        docsText(
          'An endpoint that came over is in the format it already verifies: the same headers, the same body and the same secret. It is only told about mail sent from here, so nothing arrives twice while both services send.',
        ),
        docsText(
          'Send a test email to an address that bounces in <sandboxDocs>the sandbox</sandboxDocs> and watch your endpoint receive the event.',
        ),
      ],
    },
    {
      id: 'what-stays-behind',
      title: 'What stays behind',
      blocks: [
        docsText(
          'The events you sent, the runs of your automations, sent broadcasts, and the opens, clicks and history of mail sent before the move stay at Resend. An automation that would work differently here is left out, and the report names the step.',
        ),
        docsText(
          'The <migrate>migration page</migrate> and <resendDocs>the docs</resendDocs> have the same steps with every request written out.',
        ),
      ],
    },
  ],
  references: [
    { title: 'Resend documentation', url: 'https://resend.com/docs', publisher: 'Resend' },
  ],
}
