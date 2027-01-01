import { DOCS_JSON, docsCode, docsList, docsText, docsWalkthrough } from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { docsServerNext } from '@/constants/docs-server-release'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
} from '@/constants/site-server-versions'
import type { DocsPage } from '@/types/interfaces/docs'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import {
  DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
  DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
  DASHBOARD_INBOUND_FIRST_MEGABYTES,
} from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_INBOUND_FILES_MAX } from '@repo/api/constants/dashboard-platform'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DOCS_SAMPLE_INBOUND_ATTACHMENT,
  DOCS_SAMPLE_INBOUND_ATTACHMENTS,
  DOCS_SAMPLE_INBOUND_GET,
  DOCS_SAMPLE_INBOUND_LIST,
  DOCS_SAMPLE_INBOUND_REMOVE,
  DOCS_SAMPLE_INBOUND_UPDATE,
} from '@/constants/docs-samples/inbound.generated'

export const DOCS_PAGE_RECEIVING: DocsPage = {
  ...DOCS_HEADS.RECEIVING,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText(
          'Mail that arrives is listed in the dashboard too. Choose a step to see its screen.',
        ),
        docsWalkthrough(
          'Read received mail in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Received',
            text: 'Open Emails in the sidebar. In the filter beside the search, choose Received.',
            scene: DOCS_SCENES.EMAILS,
            mark: DOCS_SCENE_MARKS.EMAIL_KIND,
          },
          {
            id: 'list',
            title: 'Find the message',
            text: 'Mail to any address on your domains is listed here, newest first. Search by sender or subject, then press a row to open it.',
            scene: DOCS_SCENES.RECEIVED,
            mark: DOCS_SCENE_MARKS.RECEIVED_LIST,
          },
          {
            id: 'read',
            title: 'Read it',
            text: 'The page shows who sent it, the address it was sent to and what it says.',
            scene: DOCS_SCENES.RECEIVED_EMAIL,
            mark: DOCS_SCENE_MARKS.RECEIVED_FACTS,
          },
          {
            id: 'files',
            title: 'Download a file',
            text: 'Attachments lists each file with its size and whether it is stored. Press Download beside a stored file.',
            scene: DOCS_SCENES.RECEIVED_EMAIL,
            mark: DOCS_SCENE_MARKS.RECEIVED_FILES,
          },
          {
            id: 'delete',
            title: 'Delete it',
            text: 'Press the bin beside a file to delete that file. To delete the email with its files, choose Delete email behind the three dots at the top of its page or of its row in Received, or press it at the foot of the page. Both ask first.',
            scene: DOCS_SCENES.RECEIVED_EMAIL,
            mark: DOCS_SCENE_MARKS.RECEIVED_DELETE,
          },
        ),
      ],
    },
    {
      id: 'how',
      title: 'How mail arrives',
      blocks: [
        docsText(
          'Once the DNS records of a domain are published, mail to any address on it is taken by the sending platform and handed to the API. The API keeps it as a received email of the workspace that has the domain.',
        ),
        docsList(
          'On a server of your own that sends through OpenEmail, a domain you add only sends until you turn receiving on for it at OpenEmail. <selfHostingOpenEmail>Self-hosting</selfHostingOpenEmail> says how.',
          `On a server of your own that sends through Cloudflare Email, mail arrives once you press Turn on receiving on the page of the domain. On a subdomain it arrives for the addresses of your <inboxes>inboxes</inboxes> alone. Cloudflare marks no email as spam, so \`spam\` is always \`false\`, and it does not search files for viruses. <selfHostingCloudflare>Self-hosting</selfHostingCloudflare> says more.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
          `On a server of your own that sends through Amazon SES, mail arrives in the Regions of AWS that receive it, and in the others a domain only sends. <selfHostingAmazonSes>Self-hosting</selfHostingAmazonSes> says more.${docsServerNext(SITE_SERVER_AMAZON_SES_VERSION)}`,
        ),
        docsText(
          'A received email has the sender, the address it was sent to, the subject, the text and the HTML, whether it was judged to be spam, and its files. A very long text or HTML is cut, and `truncated` says so.',
        ),
        docsText(
          'Anybody can write any address into the From line of an email. `senderCheck` says whether the address in `from` really sent it: `verified`, `failed`, `unknown`, or `null` when nobody checked. <inboxes>Inboxes</inboxes> says what each one means. A sender name that holds an email address is left out, so a name never looks like another address.',
        ),
        docsText(
          'Its text and HTML count toward the storage of your plan, as its files do. Once the storage is full, a new email is still kept with its sender, the address, the subject and the list of its files, but not its text and HTML: both are `null`, and `bodyReason` says why. Mail is never turned away, and nothing already kept is deleted.',
        ),
        docsText(
          `A sign-in code or a password link of ${PRODUCT_NAME} that arrives here is kept without its content, and \`bodyReason\` says so. Only the person it was sent to can read it, signed in to the dashboard with that address, and no key can.`,
        ),
      ],
    },
    {
      id: 'read',
      title: 'Read received mail',
      blocks: [
        docsText('List what arrived, newest first, for every domain or for one.'),
        docsExample(DOCS_SAMPLE_INBOUND_LIST),
        docsText('Then read one in full.'),
        docsExample(DOCS_SAMPLE_INBOUND_GET),
        docsAnswer(DOCS_SAMPLE_INBOUND_GET),
        docsText(
          'Both need the scope `emails:read`, which a `sending` key does not have. A test key is refused. <refInbound>The reference</refInbound> lists every field.',
        ),
      ],
    },
    {
      id: 'files',
      title: 'Download its files',
      blocks: [
        docsText(
          `The files of a received email are kept with it: up to ${DASHBOARD_INBOUND_FILES_MAX} files and ${DASHBOARD_INBOUND_FILE_MAX_MEGABYTES} MB for one message. Each entry of \`files\` has an \`id\`, a \`state\` and, when it is not kept, a \`reason\` in words.`,
        ),
        docsList(
          '`stored`: the file is kept and can be downloaded.',
          `\`pending\`: it is still being copied. A first try is made while the email is taken in, for files of up to ${DASHBOARD_INBOUND_FIRST_MEGABYTES} MB together, so a small file is usually stored by the time your endpoint hears of the email. The rest follows within minutes.`,
          `\`too_large\`: it is over ${DASHBOARD_INBOUND_FILE_MAX_MEGABYTES} MB, or takes the files of its message past that. It is listed with its name and size.`,
          '`not_kept`: a virus was found in the email, it could not be copied in time, the storage of the plan was full, file storage is not connected on this server, or the email arrived before files were kept. When a virus is found, no file of that email is kept.',
          '`removed`: it was deleted. It stays in the list, so the email still says what arrived.',
        ),
        docsText(
          'Settings, Usage shows the storage of your plan.',
        ),
        docsText('Ask for the files of one email. Each stored file comes with a link.'),
        docsExample(DOCS_SAMPLE_INBOUND_ATTACHMENTS),
        docsAnswer(DOCS_SAMPLE_INBOUND_ATTACHMENTS),
        docsList(
          `\`downloadUrl\` answers the file itself and needs no key, so your code can hand it on. It works for ${DASHBOARD_INBOUND_DOWNLOAD_MINUTES} minutes, until \`expiresAt\`. Ask again for a new one.`,
          'A file is answered as a download, whatever its type. A `pending` file has no link yet: ask again a moment later.',
        ),
        docsText('Or ask for one file by its id.'),
        docsExample(DOCS_SAMPLE_INBOUND_ATTACHMENT),
      ],
    },
    {
      id: 'pictures',
      title: 'Pictures inside the message',
      blocks: [
        docsText(
          'The HTML of a message can show one of its own files in place, naming it as `cid:` and the content id of the file. When it does, the content ids are read from the message itself: each file has its `contentId` and its `disposition`, `inline` for a picture to show and `attachment` for a file to download.',
        ),
        docsList(
          '`inlineUrl` answers a stored PNG, JPEG, GIF or WebP file as an image to show, for as long as `downloadUrl` works. Any other file has none.',
          'To draw the message, put the `inlineUrl` of each file in place of `cid:` and its `contentId`.',
          'The page of a received email in the dashboard does that, inside its locked frame, which loads those links and nothing else.',
        ),
      ],
    },
    {
      id: 'delete',
      title: 'Delete a file or the email',
      blocks: [
        docsText(
          'Nothing deletes received mail by itself. Delete files of an email by their ids, and keep the email:',
        ),
        docsExample(DOCS_SAMPLE_INBOUND_UPDATE),
        docsText('Or delete the email with every file it kept:'),
        docsExample(DOCS_SAMPLE_INBOUND_REMOVE),
        docsList(
          'Both need the scope `emails:write`, which a key with full access has. A test key and a sending key cannot.',
          'A deleted file is gone for good, and the storage it took is free again. Its entry stays, with the state `removed`. A deleted email frees the storage of its text and HTML too.',
          'A deleted email still counts toward the received emails of its month.',
        ),
      ],
    },
    {
      id: 'event',
      title: 'Be told when mail arrives',
      blocks: [
        docsText(
          'Add a <webhooks>webhook</webhooks> for the event `email.received`. Its `data.id` is the id of the received email, so one request reads the rest, and `data.attachments` names each file with its id, type and size. To answer in the same thread, send with `emails.send` and give the `messageId` of the received email in `headers`, as `In-Reply-To` and as `References`. An <automations>automation</automations> that starts on `email.received` does that by itself, and so does an answer from one of your <inboxes>inboxes</inboxes>, which groups the emails of an address into threads for you and your team.',
        ),
        docsCode(
          DOCS_JSON,
          DOCS_INDEX.events.find((event) => event.type === 'email.received')?.payload ?? '',
        ),
      ],
    },
  ],
}
