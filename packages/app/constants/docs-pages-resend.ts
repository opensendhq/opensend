import {
  DOCS_BASH,
  DOCS_TS,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
  docsWalkthrough,
} from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { docsServerHolds, docsServerNext } from '@/constants/docs-server-release'
import { DOCS_RESEND_ENV, DOCS_RESEND_NODE, DOCS_RESEND_VERIFY } from '@/constants/docs-snippets'
import { DOCS_SAMPLE_API_KEYS_ENROLL } from '@/constants/docs-samples/api-keys.generated'
import {
  DOCS_SAMPLE_IMPORTS_CREATE,
  DOCS_SAMPLE_IMPORTS_GET,
  DOCS_SAMPLE_IMPORTS_INSPECT,
} from '@/constants/docs-samples/imports.generated'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
} from '@/constants/site-server-versions'
import type { DocsPage } from '@/types/interfaces/docs'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const DOCS_PAGE_RESEND: DocsPage = {
  ...DOCS_HEADS.RESEND,
  sections: [
    {
      id: 'address',
      title: 'Point your code here',
      blocks: [
        docsText(
          `This API answers the calls of the Resend API under \`${API_PATHS.DASHBOARD_RESEND}\`, with the same paths, the same fields and the same errors. The official Resend SDKs take another address, so the code stays as it is.`,
        ),
        docsCode(DOCS_TS, DOCS_RESEND_NODE),
        docsText('Or leave the code alone and set the address in the environment:'),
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
          'Emails, batches, received emails with their attachments, domains, API keys, templates, broadcasts, segments (and `/audiences`, their older name), contacts with their segments and topics, topics, contact properties, webhooks, suppressions, and inboxes with their agent, labels, threads and drafts are answered. A call that is not answers `404` with `not_found` and says so, and a field that is not supported is refused by name. Two things are taken in part: of several `reply_to` addresses on a template or a broadcast the first is kept, and a fallback inside a slot of a broadcast is left out.',
        ),
      ],
    },
    {
      id: 'keys',
      title: 'Keep your keys',
      blocks: [
        docsText(
          'Resend shows a key once, so no import can copy one. Enroll the keys your programs hold instead: each is checked with Resend, kept here as a hash and works from then on, with the access it has there.',
        ),
        docsExample(DOCS_SAMPLE_API_KEYS_ENROLL),
        docsList(
          'A key that only sends at Resend only sends here. A key with full access can be narrowed with `access`.',
          'An enrolled key still works at Resend until you delete it there. The address your program calls decides who sends.',
        ),
        docsWalkthrough(
          'Enroll a Resend key in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'paste',
            title: 'Paste the key',
            text: 'Open API keys, press the three dots and choose Enroll a Resend key. Name it, and paste the key your program holds.',
            scene: DOCS_SCENES.API_KEY_ENROLL,
            mark: DOCS_SCENE_MARKS.ENROLL_KEY_FIELDS,
          },
          {
            id: 'enroll',
            title: 'Enroll it',
            text: 'Press Enter. The key is checked with Resend and kept here as a hash, and your program keeps working once it calls this address.',
            scene: DOCS_SCENES.API_KEY_ENROLL,
            mark: DOCS_SCENE_MARKS.ENROLL_KEY_SUBMIT,
          },
        ),
      ],
    },
    {
      id: 'import',
      title: 'Bring the account over',
      blocks: [
        docsText(
          'In the dashboard, three steps bring an account over. Choose a step to see its screen.',
        ),
        docsWalkthrough(
          'Bring a Resend account over in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'key',
            title: 'Paste a key',
            text: 'Open Settings, then Import. Paste a Resend API key with full access and press See what is there.',
            scene: DOCS_SCENES.IMPORT_KEY,
            mark: DOCS_SCENE_MARKS.IMPORT_LOOK,
          },
          {
            id: 'pick',
            title: 'Choose what to bring',
            text: 'Each kind of thing shows its count and how it arrives. Switch off what should stay, then press Start import.',
            scene: DOCS_SCENES.IMPORT_PICK,
            mark: DOCS_SCENE_MARKS.IMPORT_START,
          },
          {
            id: 'report',
            title: 'Read the report',
            text: 'The import runs in the background and goes on if you leave. When it ends, its report says what came over and what was left out.',
            scene: DOCS_SCENES.IMPORT_REPORT,
            mark: DOCS_SCENE_MARKS.IMPORT_REPORT,
          },
        ),
        docsText(
          'An import reads a Resend account with a key of full access and makes the same things here. Look first: `imports.inspect` counts what is there and says what comes over.',
        ),
        docsExample(DOCS_SAMPLE_IMPORTS_INSPECT),
        docsText(
          'Each kind of thing comes back with a count and a note that says how it arrives, or why it stays behind. Then start the import. Name what to bring in `resources`, or leave it out to bring everything. It runs in the background, and `imports.get` shows how far it is.',
        ),
        docsExample(DOCS_SAMPLE_IMPORTS_CREATE),
        docsAnswer(DOCS_SAMPLE_IMPORTS_GET),
        docsTable(
          'What an import brings',
          ['At Resend', 'Here'],
          [
            ['Domains', 'The same domains, waiting for their DNS records'],
            [
              'Inboxes',
              'The same addresses with their names, their labels and the settings of their agent. The threads, the drafts and the emails stay at Resend',
            ],
            ['Suppression list', 'The same addresses on the list here'],
            ['Segments', 'Audiences with the same names'],
            ['Contacts', 'The same people, once each, subscribed or not, in the audience of each segment'],
            ['Contact properties', 'The same properties with their types and fallbacks, and what each contact holds'],
            ['Topics', 'The same topics, and what each contact chose'],
            ['Templates', 'The same templates, published when they were, under the same alias'],
            ['Broadcasts', 'The drafts. Sent ones stay at Resend'],
            [
              'Webhooks',
              'The same endpoints with the signing secret they already check, and their email, contact, topic, domain, suppression and inbox events',
            ],
            ['API keys', 'Their names, so you know which to enroll'],
            [
              'Event definitions',
              'The same events with the types of their data. The events that were sent stay at Resend, which cannot list them',
            ],
            [
              'Automations',
              'Drafts with the same steps, to check and publish. One that would work differently here is left out and named',
            ],
          ],
        ),
        docsList(
          'Nothing arrives in a state that sends: broadcasts and automations come as drafts, and no contact starts an automation.',
          'It reads politely. Resend limits a whole team to ten requests a second, so an import takes a few a second and waits when asked to.',
          'The key is sealed while the import runs and wiped when it ends.',
          'Run it again whenever you like. Nothing is made twice and what is new is added. A contact that is already here joins the audiences of its segments again, is unsubscribed when Resend has it unsubscribed, and takes the property values it has there, over what you changed here since. Its topic choices come over too, but a topic somebody left here stays left.',
          'The id something had at Resend keeps working in the calls above: a template, a segment, a domain, a contact, a topic, a contact property, a broadcast, a webhook, an inbox, a label.',
          'An inbox comes over with its domain, and mail reaches it once the MX record of the domain points here. Bring the domain with it: an inbox whose domain is not in this workspace is left out, and the report says so. An inbox that is here already is left as it is.',
          'The agent of an inbox comes over with its instructions, its tone and what it may do, and is on here when it was on there. It sends nothing by itself, here as there.',
          'What a contact holds and what they chose for a topic take one request for each contact: a few a second while the Import page is open, and about forty a minute once you leave it. So those two parts of a large account take hours. Leave them out with `resources` to finish sooner, and run the import again later for them.',
          'When Resend or your sending service takes nothing for a while, the import tries again for about ten minutes. Then it ends as `failed` and says why. Run it again, and it goes on with what is missing.',
          'An import that runs longer than a day stops and wipes its key. Run it again: what came over stays. Contacts past the limit of your plan are left out, and the report says so. `imports.cancel` stops one.',
        ),
        docsNote(
          `On a server of your own that sends through <cloudflareEmail>Cloudflare Email</cloudflareEmail>, a domain comes over when its zone is in your Cloudflare account and the import runs in a workspace that may add domains. It arrives verified, with no DNS records to publish, and only sends until you turn on receiving. The report names every domain that was left out. A broadcast that came over cannot be sent, because Cloudflare takes transactional email only, and an automation can be published once you turn off the setting that respects unsubscribes.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
        ),
        docsNote(
          `On a server of your own that sends through <amazonSes>Amazon SES</amazonSes>, a domain your AWS account holds already comes over only when the import runs in a workspace you own as the owner of the server. The suppression list needs an account that is out of the sandbox. It comes over at about 20 addresses a minute, or 40 while the Import page is open, because Amazon takes one a second. Where Amazon receives no mail in your Region, the inboxes come over and stay empty.${docsServerNext(SITE_SERVER_AMAZON_SES_VERSION)}`,
        ),
        docsNote(
          `On a server of your own that sends through <openemail>OpenEmail</openemail>, a domain that comes over only sends at first, and its inboxes stay empty until you turn receiving on for it and publish its \`MX\` record. ${docsServerHolds(SITE_SERVER_EVEN_WAYS_VERSION)}`,
        ),
        docsText(
          'The steps of an automation keep their connections, and each becomes the same step here:',
        ),
        docsTable(
          'How an automation comes over',
          ['At Resend', 'Here'],
          [
            ['Trigger', 'The trigger, on the same event'],
            ['Condition', 'A condition with the same rules, and the same two ways out'],
            ['Delay', 'A delay of the same length'],
            ['Wait for event', 'A wait for the same event, with its timeout and its filter'],
            [
              'Send email',
              'An email from the template brought over with it, with its variables, sender, subject, reply address and topic',
            ],
            ['Add to segment', 'Add to the audience of that segment'],
            ['Update contact', 'Update contact, with the same names, subscription and properties'],
            ['Delete contact', 'Delete contact, which ends the run'],
            ['A variable, `{ "var": "event.plan" }`', 'The slot of the same name, `{{plan}}`'],
          ],
        ),
        docsNote(
          'One that would work differently here is left out, and the report names the step and why: rules nested three deep, a value no slot holds the same way, or a trigger on an event named like a built-in one here, such as `contact.created`, which a program cannot send. A step whose template, segment or topic did not come over is made all the same, and the report says what to choose before you publish.',
        ),
      ],
    },
    {
      id: 'webhooks',
      title: 'Webhooks that keep verifying',
      blocks: [
        docsText(
          'An endpoint brought over by an import, or made through the calls above, is in the `resend` format: it gets the `svix-id`, `svix-timestamp` and `svix-signature` headers and the body Resend sends, signed with the secret it already has. The code that checks it does not change.',
        ),
        docsCode(DOCS_TS, DOCS_RESEND_VERIFY),
        docsText(
          'It is only told about mail sent from here, so it never hears of one email twice. <webhooks>Webhooks</webhooks> describes the format of this API, which a new endpoint gets unless you ask for `resend`.',
        ),
        docsText(
          "The contact, topic, domain, suppression and inbox events keep their names and come in Resend's shape. An inbox event says what did it as Resend does: `source` is `system` for a thread that began and for an email that arrived or left, whoever wrote it.",
        ),
      ],
    },
    {
      id: 'domains',
      title: 'Move a domain',
      blocks: [
        docsText(
          'A domain is verified by records in its DNS, and those are different here. Add them at your DNS provider, or connect Cloudflare from Domains and publish them from the page of the domain.',
        ),
        docsSteps(
          'Open the domain here and publish its records beside the ones you have. Your programs still call Resend, so mail goes on leaving from there meanwhile.',
          'Verify the domain. It shows `pending` until it is checked, and turns `verified` when the records for sending are found.',
          'Switch the address your programs use. From then on mail from that domain leaves from here.',
          'Take the old records out when you are sure.',
        ),
        docsText('<domains>Domains</domains> has every record explained.'),
      ],
    },
    {
      id: 'differences',
      title: 'What is different',
      blocks: [
        docsList(
          'Mail you send here leaves from here, never through Resend. A domain sends once its records here are verified.',
          'A value you pass for a template variable is escaped in HTML here, so HTML passed in a variable shows as text.',
          'A contact whose address exists already is refused when you create it again. Add that contact to a segment instead.',
          'A file with `content_id` is shown in place where the HTML names it as `cid:` and that id. An id with characters this API does not take is changed for the send, and the HTML with it, and a second file with the same id goes as an ordinary attachment.',
          'More than one `reply_to` on an email, `send` or `scheduled_at` on a new broadcast, `preview_text` on a broadcast, and `custom_return_path`, `tracking_subdomain`, `tls` or `capabilities` on a domain are refused, and the answer says which.',
          'The attachments of a received email carry `content_id` and `content_disposition` when its HTML shows one of its files by `cid:`, read from the message itself. Otherwise both are `null`.',
          '`topic_id` works on an email, in a batch and on a broadcast. An email nobody on its topic gets is kept as `failed` and answers with its id, as at Resend, in a batch too. With `x-batch-validation: permissive` a batch lists such an email in `errors` with its `index` and why, as it lists a refused one, and leaves it out of `data`. <sending>Sending email</sending> says who is left out.',
          'An inbox needs a verified domain of yours, with its MX record or with `forwarding`, which answers a `receiving_address` as Resend does. When there is no domain to put that address on, the request is refused with 422 and says what to add. Here forwarding can be turned on and off later too, with `inboxes.update`: <inboxes>Inboxes</inboxes> says how.',
          'A name beside a recipient of a draft, a reply or a forward is dropped, and the address is kept. An email from an inbox takes 10 files of 10 MB together and a subject of 500 characters, as any email here does. A file of a draft is refused when it has a `content_id`.',
          'A page of the emails of a thread holds 50, and may end earlier when they are very long. `has_more` says whether there is another.',
          'A webhook is never read again with its secret. Make a new one to get a new secret.',
          'Opens, clicks and the history of mail sent before the move stay at Resend, and so do the events you sent and the runs of your automations.',
        ),
      ],
    },
  ],
}
